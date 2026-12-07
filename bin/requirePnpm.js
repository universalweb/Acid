/*
	requirePnpm.js
	Author: Thomas Marchi
	Date: 2026-12-07
	preinstall guard: stops an install that another package manager runs in this repo.
	Every package manager names itself in npm_config_user_agent; an empty agent
	(the script run by hand) is let through.
*/
const userAgent = process.env.npm_config_user_agent;
if (userAgent && !userAgent.startsWith('pnpm/')) {
	console.error('This repo installs with pnpm only: run sfw pnpm install');
	process.exitCode = 1;
}
