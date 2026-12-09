/*
	publish.js
	Author: Thomas Marchi
	Date: 2026-12-09
	Publishes pkg/ under three npm names, or fast-forwards that tree onto
	universalweb/utilitylib main. --dry-run prints the result and pushes nothing.
	--github reads the committed pkg/ tree and refuses when that folder is dirty.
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
import { build, gitRepository } from './build.js';
const ROOT = path.resolve(import.meta.dirname, '..');
const PKG = path.join(ROOT, 'pkg');
const UTILITYLIB_REMOTE = 'https://github.com/universalweb/utilitylib.git';
const PUBLISH_COPIES = Object.freeze([
	Object.freeze({
		name: 'Acid',
		repository: 'git+https://github.com/universalweb/Acid.git',
	}),
	Object.freeze({
		name: '@universalweb/acid',
		repository: 'git+https://github.com/universalweb/Acid.git',
	}),
]);
function settleCommand(failure, stdout, stderr, accept, reject) {
	if (failure) {
		failure.stdout = stdout;
		failure.stderr = stderr;
		reject(failure);
		return;
	}
	accept({
		stdout,
		stderr,
	});
}
function runCommand(file, args, cwd) {
	return new Promise((accept, reject) => {
		execFile(file, args, {
			cwd,
			encoding: 'utf8',
			maxBuffer: 32 * 1024 * 1024,
		}, (failure, stdout, stderr) => {
			return settleCommand(failure, stdout, stderr, accept, reject);
		});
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
		await cp(PKG, directory, {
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
	await publishDirectory(PKG, dryRun);
	const copyCount = PUBLISH_COPIES.length;
	for (let index = 0; index < copyCount; index++) {
		await publishNamedCopy(PUBLISH_COPIES[index], dryRun);
	}
}
async function pkgDirty() {
	const result = await runCommand('git', [
		'status',
		'--porcelain',
		'--',
		'pkg',
	], ROOT);
	return result.stdout.length > 0;
}
function githubMessage(version, sourceCommit) {
	return `@universalweb/utilitylib ${version}\n\nSource-Commit: ${sourceCommit}\n`;
}
async function publishGithub(dryRun) {
	if (await pkgDirty()) {
		console.error('pkg/ has uncommitted changes');
		process.exitCode = 1;
		return;
	}
	printCommand(await runCommand('git', [
		'fetch',
		UTILITYLIB_REMOTE,
		'main',
	], ROOT));
	const sourceCommit = (await runCommand('git', ['rev-parse', 'HEAD'], ROOT)).stdout.trim();
	const fetched = (await runCommand('git', ['rev-parse', 'FETCH_HEAD'], ROOT)).stdout.trim();
	const tree = (await runCommand('git', ['rev-parse', `${sourceCommit}:pkg`], ROOT)).stdout.trim();
	const manifest = JSON.parse(await readFile(path.join(PKG, 'package.json'), 'utf8'));
	const created = (await runCommand('git', [
		'commit-tree',
		tree,
		'-p',
		fetched,
		'-m',
		githubMessage(manifest.version, sourceCommit),
	], ROOT)).stdout.trim();
	const commitParent = (await runCommand('git', ['rev-parse', `${created}^`], ROOT)).stdout.trim();
	console.log(`commit ${created}`);
	console.log(`parent ${commitParent}`);
	console.log(`fetched main ${fetched}`);
	console.log(`parent is fetched main: ${commitParent === fetched}`);
	if (dryRun) {
		console.log('dry-run: not pushing');
		return;
	}
	printCommand(await runCommand('git', [
		'push',
		UTILITYLIB_REMOTE,
		`${created}:refs/heads/main`,
	], ROOT));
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
