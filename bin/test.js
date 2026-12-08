/*
	test.js
	Author: Thomas Marchi
	Date: 2026-12-07
	Runs every JSDoc @example under source/ against the source tree and exits
	non-zero when any example fails.
*/
import path from 'node:path';
import { runReport } from '#source/utilities/documentation/index.js';
const ROOT = path.resolve(import.meta.dirname, '..');
const report = await runReport(path.join(ROOT, 'source'), {
	baseDir: ROOT,
});
const {
	summary,
	failures,
} = report;
const failureCount = failures.length;
for (let failureIndex = 0; failureIndex < failureCount; failureIndex++) {
	const failure = failures[failureIndex];
	console.error(`FAIL ${failure.relPath ?? failure.file}: ${failure.error?.message ?? failure.message}`);
}
console.log(`${summary.passed}/${summary.examples} examples passed in ${summary.files} files`);
process.exitCode = failureCount ? 1 : 0;
