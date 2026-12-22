/*
	publish.js
	Author: Thomas Marchi
	Date: 2026-12-09
	Publishes npm/universalweb-acid and npm/Acid, or commits the pkg/
	child repo and pushes it to universalweb/utilitylib. --dry-run prints the
	result and pushes nothing.
*/
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import {
	build,
	PUBLISH_OUTPUT_PATHS,
	PUBLISH_PACKAGES,
} from './build.js';
const execFileAsync = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, '..');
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
	];
	if (manifest.name.startsWith('@')) {
		args.push('--@universalweb:registry=https://registry.npmjs.org');
	} else {
		args.push('--registry', 'https://registry.npmjs.org');
	}
	if (dryRun) {
		args.push('--dry-run');
	}
	console.log(`publishing ${manifest.name}${dryRun ? ' (dry-run)' : ''}`);
	printCommand(await runCommand('npm', args, directory));
}
async function publishNpm(dryRun) {
	await build();
	if (process.exitCode) {
		return;
	}
	const packageCount = PUBLISH_PACKAGES.length;
	for (let packageIndex = 0; packageIndex < packageCount; packageIndex++) {
		const packageRecord = PUBLISH_PACKAGES[packageIndex];
		if (packageRecord.childRepo === true) {
			continue;
		}
		await publishDirectory(path.join(ROOT, packageRecord.directory), dryRun);
	}
}
function githubMessage(packageName, version, sourceCommit) {
	return `${packageName} ${version}\n\nSource-Commit: ${sourceCommit}\n`;
}
function githubCommitPaths() {
	const commitPaths = PUBLISH_OUTPUT_PATHS.slice();
	commitPaths.push('pnpm-lock.yaml', '.gitignore');
	return commitPaths;
}
async function publishChildRepo(packageRecord, dryRun, sourceCommit) {
	const directory = path.join(ROOT, packageRecord.directory);
	const commitPaths = githubCommitPaths();
	const status = await runCommand('git', [
		'status',
		'--porcelain',
		'--',
		...commitPaths,
	], directory);
	if (status.stdout.length === 0) {
		console.log(`${packageRecord.directory} publish files are unchanged`);
		return;
	}
	console.log(status.stdout.trimEnd());
	if (dryRun) {
		console.log(`dry-run: not committing or pushing ${packageRecord.directory}`);
		return;
	}
	const manifest = JSON.parse(await readFile(path.join(directory, 'package.json'), 'utf8'));
	await runCommand('git', [
		'add',
		'--',
		...commitPaths,
	], directory);
	await runCommand('git', [
		'commit',
		'-m',
		githubMessage(manifest.name, manifest.version, sourceCommit),
	], directory);
	printCommand(await runCommand('git', [
		'push',
		'origin',
		'HEAD:main',
	], directory));
}
async function publishGithub(dryRun) {
	const sourceCommit = (await runCommand('git', ['rev-parse', 'HEAD'], ROOT)).stdout.trim();
	const packageCount = PUBLISH_PACKAGES.length;
	for (let packageIndex = 0; packageIndex < packageCount; packageIndex++) {
		const packageRecord = PUBLISH_PACKAGES[packageIndex];
		if (packageRecord.childRepo !== true) {
			continue;
		}
		await publishChildRepo(packageRecord, dryRun, sourceCommit);
	}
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
