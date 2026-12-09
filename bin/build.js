/*
	build.js
	Author: Thomas Marchi
	Date: 2026-12-07
	Acid build. Bundles source/ with Rolldown into build/, copies the bundles and writes
	the docs data into docs/, bundles the docs site when the UWC compiler is present,
	and stages the publish folders: package/ and utilitylib/ receive the artifacts,
	github/ and npm/ mirror package/ whole.
*/
import {
	access,
	copyFile,
	cp,
	mkdir,
	readFile,
	rm,
} from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
import { readDocs, writeDocsJSON } from '#source/utilities/documentation/index.js';
const ROOT = path.resolve(import.meta.dirname, '..');
const NODE_BUILTIN = /^node:/;
const BUNDLE_TARGETS = Object.freeze([
	{
		input: 'source/browser.js',
		platform: 'browser',
		minify: false,
		outputs: [
			{
				file: 'build/browser.bundle.js',
				format: 'umd',
			},
			{
				file: 'build/module/browser/bundle.js',
				format: 'es',
			},
		],
	},
	{
		input: 'source/browser.js',
		platform: 'browser',
		minify: true,
		outputs: [
			{
				file: 'build/browser.js',
				format: 'umd',
			},
			{
				file: 'build/module/browser/index.js',
				format: 'es',
			},
		],
	},
	{
		input: 'source/index.js',
		platform: 'node',
		minify: false,
		outputs: [
			{
				file: 'build/index.bundle.js',
				format: 'umd',
			},
			{
				file: 'build/module/bundle.js',
				format: 'es',
			},
		],
	},
	{
		input: 'source/index.js',
		platform: 'node',
		minify: true,
		outputs: [
			{
				file: 'build/index.js',
				format: 'umd',
			},
			{
				file: 'build/module/index.js',
				format: 'es',
			},
		],
	},
	{
		input: 'source/basic.js',
		platform: 'node',
		minify: true,
		outputs: [
			{
				file: 'build/basic.js',
				format: 'umd',
			},
			{
				file: 'build/module/basic.js',
				format: 'es',
			},
		],
	},
]);
/* Bundle copies served from acidjs.com; published links point at these file names. */
const DOCS_COPIES = Object.freeze([
	['build/browser.bundle.js', 'docs/browser.bundle.js'],
	['build/module/browser/bundle.js', 'docs/browser.bundle.es.js'],
	['build/module/browser/index.js', 'docs/browser.es.js'],
	['build/browser.js', 'docs/browser.js'],
	['build/index.bundle.js', 'docs/index.bundle.js'],
	['build/module/bundle.js', 'docs/index.bundle.es.js'],
	['build/module/basic.js', 'docs/basic.es.js'],
	['build/index.js', 'docs/index.js'],
	['build/basic.js', 'docs/basic.js'],
	['build/basic.js', 'docs/acid.js'],
]);
const PUBLISH_ARTIFACTS = Object.freeze([
	['build/index.js', 'index.js'],
	['build/basic.js', 'basic.js'],
	['build/browser.js', 'browser.js'],
	['build/module/index.js', 'module/index.js'],
	['build/module/basic.js', 'module/basic.js'],
	['build/module/browser/index.js', 'module/browser/index.js'],
	['LICENSE', 'LICENSE'],
	['README.md', 'README.md'],
]);
/* package/ and utilitylib/ keep their own package.json, so they take the artifacts only. */
const ARTIFACT_FOLDERS = Object.freeze(['package', 'utilitylib']);
const MIRROR_FOLDERS = Object.freeze(['github', 'npm']);
const DOCS_DATA_FILE = 'docs/data/docs.json';
function rootPath(relativePath) {
	return path.join(ROOT, relativePath);
}
function logBundleMessage(level, log) {
	console.warn(`[rolldown] ${level}: ${log.message}`);
}
/* The node bundles keep node: imports external; the UMD global branch names them after the id. */
function builtinGlobalName(moduleId) {
	return moduleId.replace(/\W/g, '_');
}
async function bundleTarget(target) {
	const isNode = target.platform === 'node';
	const bundle = await rolldown({
		cwd: ROOT,
		input: target.input,
		platform: target.platform,
		external: isNode ? NODE_BUILTIN : undefined,
		onLog: logBundleMessage,
	});
	const outputs = target.outputs;
	const outputCount = outputs.length;
	for (let outputIndex = 0; outputIndex < outputCount; outputIndex++) {
		const output = outputs[outputIndex];
		await bundle.write({
			file: rootPath(output.file),
			format: output.format,
			name: '$',
			globals: builtinGlobalName,
			sourcemap: true,
			minify: target.minify,
		});
	}
	await bundle.close();
}
/**
 * Bundles every entry point into build/ (UMD and ES, readable and minified).
 *
 * @function buildBundles
 * @returns {Promise<void>}
 */
export async function buildBundles() {
	const targetCount = BUNDLE_TARGETS.length;
	for (let targetIndex = 0; targetIndex < targetCount; targetIndex++) {
		await bundleTarget(BUNDLE_TARGETS[targetIndex]);
	}
}
async function copyPairs(pairs, destinationRoot) {
	const pairCount = pairs.length;
	for (let pairIndex = 0; pairIndex < pairCount; pairIndex++) {
		const [
			from,
			to,
		] = pairs[pairIndex];
		const destination = path.join(destinationRoot, to);
		await mkdir(path.dirname(destination), {
			recursive: true,
		});
		await copyFile(rootPath(from), destination);
	}
}
/* The published record carries the source-relative path only, never the absolute path of the build machine. */
function publicDocRecord(doc) {
	return {
		name: doc.name,
		category: doc.category,
		description: doc.description,
		tags: doc.tags,
		examples: doc.examples,
		path: doc.relPath,
	};
}
/**
 * Copies the bundles into docs/ and writes the documentation records the docs site reads.
 *
 * @function buildDocs
 * @returns {Promise<void>}
 */
export async function buildDocs() {
	await copyPairs(DOCS_COPIES, ROOT);
	const docs = await readDocs(rootPath('source'));
	await writeDocsJSON(docs.map(publicDocRecord), rootPath(DOCS_DATA_FILE));
}
/**
 * Copies the publish artifacts into package/ and utilitylib/, then mirrors package/ into github/ and npm/.
 *
 * @function stagePublishFolders
 * @returns {Promise<void>}
 */
export async function stagePublishFolders() {
	const artifactFolderCount = ARTIFACT_FOLDERS.length;
	for (let folderIndex = 0; folderIndex < artifactFolderCount; folderIndex++) {
		await copyPairs(PUBLISH_ARTIFACTS, rootPath(ARTIFACT_FOLDERS[folderIndex]));
	}
	const mirrorFolderCount = MIRROR_FOLDERS.length;
	for (let folderIndex = 0; folderIndex < mirrorFolderCount; folderIndex++) {
		await cp(rootPath('package'), rootPath(MIRROR_FOLDERS[folderIndex]), {
			recursive: true,
			force: true,
		});
	}
}
async function uwcRoot() {
	if (process.env.UWC_ROOT) {
		return path.resolve(ROOT, process.env.UWC_ROOT);
	}
	const packageText = await readFile(rootPath('package.json'), 'utf8');
	const packageRecord = JSON.parse(packageText);
	const configured = packageRecord.config?.uwcRoot ?? '../installation0/uwc';
	return path.resolve(ROOT, configured);
}
async function compilerReady(compilerFile) {
	try {
		await access(compilerFile);
		return true;
	} catch {
		/* access throws when the compiler is not installed. The site bundle is optional. */
		return false;
	}
}
async function compileSite(compilerFile, frameworkRoot) {
	const assetsDir = rootPath('docs/assets');
	await rm(assetsDir, {
		recursive: true,
		force: true,
	});
	const compiler = await import(pathToFileURL(compilerFile).href);
	const built = await compiler.compileApp({
		entry: rootPath('site/app/index.js'),
		outDir: assetsDir,
		name: 'app',
		variants: ['min'],
		sourcemap: false,
		externals: {
			Acid: rootPath('docs/browser.es.js'),
		},
		documentSheets: [
			path.join(frameworkRoot, 'docs', 'styles', 'index.css'),
			rootPath('site/app/index.css'),
		],
	});
	if (!built.ok) {
		console.error(`[site] ${built.errKind}: ${built.message}`);
		process.exitCode = 1;
		return;
	}
	await copyFile(rootPath('site/index.html'), rootPath('docs/index.html'));
	const minified = built.variants.min;
	console.log(`Site app.min.js ${minified.bytes} bytes, gzip ${minified.gzipBytes}; ${built.modules} modules, ${built.sheets} sheets, ${built.copied.length} copied`);
}
/**
 * Bundles site/app into docs/assets and copies site/index.html onto docs/index.html.
 * Skips when the UWC compiler is not on disk, so build and test never require it.
 *
 * @function buildSite
 * @returns {Promise<void>}
 */
export async function buildSite() {
	const frameworkRoot = await uwcRoot();
	const compilerFile = path.join(frameworkRoot, 'compiler', 'index.js');
	if (await compilerReady(compilerFile) === false) {
		console.log(`UWC compiler missing at ${compilerFile}; site bundle skipped.`);
		return;
	}
	try {
		await compileSite(compilerFile, frameworkRoot);
	} catch (error) {
		console.error(`[site] compile: ${error.message}`);
		process.exitCode = 1;
	}
}
/**
 * Runs the whole build: bundles, docs, the site when UWC is present, publish folders.
 *
 * @function build
 * @returns {Promise<void>}
 */
export async function build() {
	const startedAt = performance.now();
	await buildBundles();
	await buildDocs();
	await buildSite();
	await stagePublishFolders();
	console.log(`Build complete in ${Math.round(performance.now() - startedAt)} ms`);
}
if (import.meta.main) {
	await build();
}
