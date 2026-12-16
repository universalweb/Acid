/*
	publish.js
	Author: Thomas Marchi
	Date: 2026-12-09
	Publishes npm/ under the npm names, or commits the pkg/ child repo and
	pushes it to universalweb/utilitylib main. --dry-run prints the result and
	pushes nothing. --github uses the child repo at pkg/, not a tree in this repo.
*/
import { execFile } from 'node:child_process';
import {
	cp,
	mkdtemp,
	readFile,
	rm,
	writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import {
	build,
	GITHUB_PACKAGE,
	gitRepository,
	NPM_PACKAGE,
	PUBLISH_OUTPUT_PATHS,
} from './build.js';
const execFileAsync = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, '..');
const PKG = path.join(ROOT, GITHUB_PACKAGE.directory);
const NPM = path.join(ROOT, NPM_PACKAGE.directory);
const PUBLISH_COPIES = Object.freeze([
	Object.freeze({
		name: 'Acid',
		repository: NPM_PACKAGE.repository,
	}),
	Object.freeze({
		name: GITHUB_PACKAGE.name,
		repository: GITHUB_PACKAGE.repository,
	}),
]);
function runCommand(file, args, cwd) {
	return execFileAsync(file, args, {
		cwd,
		encoding: 'utf8',
		maxBuffer: 32 * 1024 * 1024,
	});
}
function printCommand(result) {
	if (result.stdout) {
		console.log(result.stdout.trimEnd());
	}
	if (result.stderr) {
		console.error(result.stderr.trimEnd());
	}
}
function readFlags(argv) {
	const flags = {
		dryRun: false,
		github: false,
		unknown: '',
	};
	const count = argv.length;
	for (let index = 2; index < count; index++) {
		const flag = argv[index];
		if (flag === '--dry-run') {
			flags.dryRun = true;
		} else if (flag === '--github') {
			flags.github = true;
		} else {
			flags.unknown = flag;
		}
	}
	return flags;
}
async function publishDirectory(directory, dryRun) {
	const manifest = JSON.parse(await readFile(path.join(directory, 'package.json'), 'utf8'));
	const args = [
		'publish',
		'--access',
		'public',
		'--no-git-checks',
	];
	if (dryRun) {
		args.push('--dry-run');
	}
	console.log(`publishing ${manifest.name}${dryRun ? ' (dry-run)' : ''}`);
	printCommand(await runCommand('pnpm', args, directory));
}
async function publishNamedCopy(copy, dryRun) {
	const directory = await mkdtemp(path.join(tmpdir(), 'acid-publish-'));
	try {
		await cp(NPM, directory, {
			recursive: true,
		});
		const manifestPath = path.join(directory, 'package.json');
		const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
		manifest.name = copy.name;
		manifest.repository = gitRepository(copy.repository);
		await writeFile(manifestPath, `${JSON.stringify(manifest, null, '\t')}\n`);
		await publishDirectory(directory, dryRun);
	} finally {
		await rm(directory, {
			recursive: true,
			force: true,
		});
	}
}
async function publishNpm(dryRun) {
	await build();
	if (process.exitCode) {
		return;
	}
	await publishDirectory(NPM, dryRun);
	const copyCount = PUBLISH_COPIES.length;
	for (let index = 0; index < copyCount; index++) {
		await publishNamedCopy(PUBLISH_COPIES[index], dryRun);
	}
}
function githubMessage(version, sourceCommit) {
	return `@universalweb/utilitylib ${version}\n\nSource-Commit: ${sourceCommit}\n`;
}
function githubCommitPaths() {
	const commitPaths = PUBLISH_OUTPUT_PATHS.slice();
	commitPaths.push('pnpm-lock.yaml');
	return commitPaths;
}
async function publishGithub(dryRun) {
	const commitPaths = githubCommitPaths();
	const status = await runCommand('git', [
		'status',
		'--porcelain',
		'--',
		...commitPaths,
	], PKG);
	if (status.stdout.length === 0) {
		console.log('pkg child repo publish files are unchanged');
		return;
	}
	console.log(status.stdout.trimEnd());
	if (dryRun) {
		console.log('dry-run: not committing or pushing the pkg child repo');
		return;
	}
	const manifest = JSON.parse(await readFile(path.join(PKG, 'package.json'), 'utf8'));
	const sourceCommit = (await runCommand('git', ['rev-parse', 'HEAD'], ROOT)).stdout.trim();
	await runCommand('git', [
		'add',
		'--',
		...commitPaths,
	], PKG);
	await runCommand('git', [
		'commit',
		'-m',
		githubMessage(manifest.version, sourceCommit),
	], PKG);
	printCommand(await runCommand('git', [
		'push',
		'origin',
		'HEAD:main',
	], PKG));
}
async function main() {
	const flags = readFlags(process.argv);
	if (flags.unknown) {
		console.error(`Unknown argument ${flags.unknown}`);
		process.exitCode = 1;
		return;
	}
	if (flags.github) {
		await publishGithub(flags.dryRun);
		return;
	}
	await publishNpm(flags.dryRun);
}
if (import.meta.main) {
	try {
		await main();
	} catch (failure) {
		console.error(failure.stderr || failure.message);
		process.exitCode = 1;
	}
}
