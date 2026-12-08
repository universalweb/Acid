/*
	build.js
	Author: Thomas Marchi
	Date: 2026-12-07
	Acid build. Bundles source/ with Rolldown into build/, copies the bundles and writes
	the docs data into docs/, and stages the publish folders: package/ and utilitylib/
	receive the artifacts, github/ and npm/ mirror package/ whole.
*/
import { copyFile, cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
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
/**
 * Runs the whole build: bundles, docs, publish folders.
 *
 * @function build
 * @returns {Promise<void>}
 */
export async function build() {
	const startedAt = performance.now();
	await buildBundles();
	await buildDocs();
	await stagePublishFolders();
	console.log(`Build complete in ${Math.round(performance.now() - startedAt)} ms`);
}
if (import.meta.main) {
	await build();
}
