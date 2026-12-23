/*
	build.js
	Author: Thomas Marchi
	Date: 2026-12-07
	Acid build. Bundles source/ with Rolldown into build/, copies the bundles and writes
	the docs data into docs/, bundles the docs site when the UWC compiler is present,
	and updates three publish folders file by file, each with the README and the
	utilitylib skill rendered from templates/ for its package name. pkg/ is the
	utilitylib child repo and keeps .git. This repo is already universalweb/Acid.
	npm/universalweb-acid and npm/Acid are the committed npm packages.
*/
import {
	access,
	copyFile,
	cp,
	mkdir,
	readdir,
	readFile,
	rm,
	writeFile,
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
	['CHANGELOG.md', 'CHANGELOG.md'],
]);
/* Nested so module/*.js stays ESM while the package root stays the UMD require entry. */
const MODULE_PACKAGE = '{\n\t"type": "module"\n}\n';
/* Zero dependencies. pnpm --frozen-lockfile still requires this file. Written only when missing, so a child-repo lockfile is left alone. */
const EMPTY_PNPM_LOCK = 'lockfileVersion: \'9.0\'\n\nsettings:\n  autoInstallPeers: true\n  excludeLinksFromLockfile: false\n\nimporters:\n\n  .: {}\n';
export const PUBLISH_PACKAGES = Object.freeze([
	Object.freeze({
		directory: 'pkg',
		name: '@universalweb/utilitylib',
		repository: 'git+https://github.com/universalweb/utilitylib.git',
		childRepo: true,
	}),
	Object.freeze({
		directory: 'npm/universalweb-acid',
		name: '@universalweb/acid',
		repository: 'git+https://github.com/universalweb/Acid.git',
		repositoryDirectory: 'npm/universalweb-acid',
	}),
	Object.freeze({
		directory: 'npm/Acid',
		name: 'Acid',
		repository: 'git+https://github.com/universalweb/Acid.git',
		repositoryDirectory: 'npm/Acid',
		rootReadme: true,
	}),
]);
const PUBLISH_FILES = Object.freeze([
	'index.js',
	'basic.js',
	'browser.js',
	'module/index.js',
	'module/basic.js',
	'module/browser/index.js',
	'module/package.json',
	'module/lib',
	'skills',
	'.npmignore',
]);
const publishOutputPaths = [];
const artifactCount = PUBLISH_ARTIFACTS.length;
for (let artifactIndex = 0; artifactIndex < artifactCount; artifactIndex++) {
	publishOutputPaths.push(PUBLISH_ARTIFACTS[artifactIndex][1]);
}
publishOutputPaths.push('README.md', 'module/package.json', 'package.json', 'module/lib', 'skills', '.npmignore');
export const PUBLISH_OUTPUT_PATHS = Object.freeze(publishOutputPaths);
const DOCS_DATA_FILE = 'docs/data/docs.json';
const NPM_IGNORE = '.DS_Store\n.DS_Store?\n';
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
export function gitRepository(url) {
	const repository = {
		url,
	};
	repository.type = 'git';
	return repository;
}
function sourceExports(folders) {
	const exportsMap = {
		'.': {
			node: {
				require: './index.js',
				import: './module/index.js',
			},
			default: './browser.js',
		},
	};
	const folderCount = folders.length;
	for (let folderIndex = 0; folderIndex < folderCount; folderIndex++) {
		const folder = folders[folderIndex];
		exportsMap[`./${folder}`] = `./module/lib/${folder}/index.js`;
		exportsMap[`./${folder}/*`] = `./module/lib/${folder}/*`;
	}
	return exportsMap;
}
function publishManifest(rootRecord, packageRecord, folders) {
	const repository = gitRepository(packageRecord.repository);
	if (packageRecord.repositoryDirectory) {
		repository.directory = packageRecord.repositoryDirectory;
	}
	return {
		name: packageRecord.name,
		version: rootRecord.version,
		description: rootRecord.description,
		keywords: rootRecord.keywords,
		homepage: rootRecord.homepage,
		bugs: rootRecord.bugs,
		repository,
		license: rootRecord.license,
		exports: sourceExports(folders),
		main: './index.js',
		module: './module/index.js',
		browser: './browser.js',
		files: PUBLISH_FILES,
		publishConfig: {
			access: 'public',
		},
	};
}
/**
 * Writes the empty pnpm lockfile when the folder does not already have one.
 *
 * @function ensurePnpmLock
 * @param {String} destination - Absolute package directory.
 * @returns {Promise<void>}
 */
async function ensurePnpmLock(destination) {
	const lockPath = path.join(destination, 'pnpm-lock.yaml');
	try {
		await access(lockPath);
	} catch {
		await writeFile(lockPath, EMPTY_PNPM_LOCK);
	}
}
function skipPublishJunk(sourcePath) {
	return path.basename(sourcePath) !== '.DS_Store';
}
/* Directories under source/ only. basic.js, browser.js and index.js stay the bundles. */
async function listSourceFolders() {
	const entries = await readdir(rootPath('source'), {
		withFileTypes: true,
	});
	const folders = [];
	const entryCount = entries.length;
	for (let entryIndex = 0; entryIndex < entryCount; entryIndex++) {
		const entry = entries[entryIndex];
		if (entry.isDirectory()) {
			folders.push(entry.name);
		}
	}
	folders.sort();
	return folders;
}
const README_TEMPLATE = 'templates/README.md';
/* Under templates/, not a root skills/ folder: an agent that scans this repo must not load a copy with placeholders. */
const SKILL_TEMPLATE = 'templates/skills/utilitylib';
const PACKAGE_NAME_TOKEN = '{{packageName}}';
const SKILL_URL_TOKEN = '{{skillUrl}}';
/* module/lib keeps the copies off module/browser/index.js, the browser bundle. The nested type:module covers them. */
async function copySourceFolders(destination, folders) {
	const libRoot = path.join(destination, 'module', 'lib');
	await rm(libRoot, {
		recursive: true,
		force: true,
	});
	const folderCount = folders.length;
	for (let folderIndex = 0; folderIndex < folderCount; folderIndex++) {
		const folder = folders[folderIndex];
		await cp(rootPath(path.join('source', folder)), path.join(libRoot, folder), {
			recursive: true,
			filter: skipPublishJunk,
		});
	}
}
/* HEAD is the default branch on GitHub: master in Acid, main in utilitylib. */
function skillUrl(packageRecord) {
	const repositoryUrl = packageRecord.repository.replace(/^git\+|\.git$/g, '');
	const skillFile = path.posix.join(packageRecord.repositoryDirectory ?? '', 'skills', path.basename(SKILL_TEMPLATE), 'SKILL.md');
	return `${repositoryUrl}/blob/HEAD/${skillFile}`;
}
/* Each package's text names that package, so an import copied from it resolves where it is installed. */
async function renderTemplate(templateFile, destinationFile, packageRecord) {
	const template = await readFile(templateFile, 'utf8');
	const rendered = template.replaceAll(PACKAGE_NAME_TOKEN, packageRecord.name).replaceAll(SKILL_URL_TOKEN, skillUrl(packageRecord));
	await writeFile(destinationFile, rendered);
}
async function renderSkills(destination, packageRecord) {
	const templateRoot = rootPath(SKILL_TEMPLATE);
	const skillsRoot = path.join(destination, 'skills');
	const skillRoot = path.join(skillsRoot, path.basename(SKILL_TEMPLATE));
	const entries = await readdir(templateRoot);
	const fileNames = entries.filter(skipPublishJunk);
	await rm(skillsRoot, {
		recursive: true,
		force: true,
	});
	await mkdir(skillRoot, {
		recursive: true,
	});
	const fileCount = fileNames.length;
	for (let fileIndex = 0; fileIndex < fileCount; fileIndex++) {
		const fileName = fileNames[fileIndex];
		await renderTemplate(path.join(templateRoot, fileName), path.join(skillRoot, fileName), packageRecord);
	}
}
/**
 * Replaces the publish artifacts and package.json inside one folder.
 * Existing files the stage does not write, including a child .git, stay put.
 *
 * @function stageDirectory
 * @param {Object} packageRecord - Folder name, package name, and repository.
 * @param {Object} rootRecord - Root package.json.
 * @param {Boolean} keepLock - Write pnpm-lock.yaml when it is missing.
 * @param {String[]} folders - Source directories copied for direct import.
 * @returns {Promise<void>}
 */
async function stageDirectory(packageRecord, rootRecord, keepLock, folders) {
	const destination = rootPath(packageRecord.directory);
	await mkdir(destination, {
		recursive: true,
	});
	await copyPairs(PUBLISH_ARTIFACTS, destination);
	await writeFile(path.join(destination, 'module', 'package.json'), MODULE_PACKAGE);
	await copySourceFolders(destination, folders);
	await renderTemplate(rootPath(README_TEMPLATE), path.join(destination, 'README.md'), packageRecord);
	await renderSkills(destination, packageRecord);
	await writeFile(path.join(destination, '.npmignore'), NPM_IGNORE);
	await writeFile(path.join(destination, 'package.json'), `${JSON.stringify(publishManifest(rootRecord, packageRecord, folders), null, '\t')}\n`);
	if (keepLock) {
		await ensurePnpmLock(destination);
	}
}
/**
 * Copies pkg/.gitignore into a child repo that does not have one yet.
 *
 * @function ensureChildGitignore
 * @param {String} destination - Absolute child-repo directory.
 * @returns {Promise<void>}
 */
async function ensureChildGitignore(destination) {
	const ignorePath = path.join(destination, '.gitignore');
	try {
		await access(ignorePath);
	} catch {
		await copyFile(rootPath(path.join('pkg', '.gitignore')), ignorePath);
	}
}
/**
 * Updates every publish folder from the root version. Child repos keep .git.
 *
 * @function stagePublishFolder
 * @returns {Promise<void>}
 */
export async function stagePublishFolder() {
	const rootRecord = JSON.parse(await readFile(rootPath('package.json'), 'utf8'));
	const folders = await listSourceFolders();
	const packageCount = PUBLISH_PACKAGES.length;
	for (let packageIndex = 0; packageIndex < packageCount; packageIndex++) {
		const packageRecord = PUBLISH_PACKAGES[packageIndex];
		await stageDirectory(packageRecord, rootRecord, packageRecord.childRepo === true, folders);
		if (packageRecord.rootReadme === true) {
			await renderTemplate(rootPath(README_TEMPLATE), rootPath('README.md'), packageRecord);
		}
		if (packageRecord.childRepo === true) {
			await ensureChildGitignore(rootPath(packageRecord.directory));
		}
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
 * Runs the whole build: bundles, docs, the site when UWC is present, then the publish folders.
 *
 * @function build
 * @returns {Promise<void>}
 */
export async function build() {
	const startedAt = performance.now();
	await buildBundles();
	await buildDocs();
	await buildSite();
	await stagePublishFolder();
	console.log(`Build complete in ${Math.round(performance.now() - startedAt)} ms`);
}
if (import.meta.main) {
	await build();
}
