import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { walkDir } from '../../filesystem/walk.js';
import { isError } from '../../types/isError.js';
import { parseJSDoc, runExample } from './jsdoc.js';
import { defaultSkip, hasExtension } from './sourceFiles.js';
import { examplesFromBlocks } from './tags.js';
import { appendDocRecords, buildCategoryTree, buildPathTree } from './tree.js';
function serializeError(error) {
	if (!error) {
		return null;
	}
	return {
		name: error.name || 'Error',
		message: error.message || String(error),
		stack: error.stack,
	};
}
function nextTick() {
	return new Promise((accept) => {
		return setImmediate(accept);
	});
}
class RejectionCapture {
	constructor() {
		this.reason = null;
		this.handleRejection = (reason) => {
			this.record(reason);
		};
	}
	record(reason) {
		this.reason = reason;
	}
}
async function runExamplesForFile(filePath, examples, options) {
	const examplesLength = examples.length;
	const results = [];
	let passed = 0;
	const capture = new RejectionCapture();
	process.on('unhandledRejection', capture.handleRejection);
	try {
		for (let exampleIndex = 0; exampleIndex < examplesLength; exampleIndex++) {
			const code = examples[exampleIndex];
			const startMs = Date.now();
			capture.reason = null;
			try {
				await runExample(code, options);
				await nextTick();
				if (capture.reason) {
					throw capture.reason;
				}
				passed++;
				results.push({
					index: exampleIndex,
					ok: true,
					durationMs: Date.now() - startMs,
					code,
				});
			} catch (error) {
				const normalized = isError(error) ? error : new Error(String(error));
				results.push({
					index: exampleIndex,
					ok: false,
					durationMs: Date.now() - startMs,
					code,
					error: serializeError(normalized),
				});
			}
		}
	} finally {
		process.off('unhandledRejection', capture.handleRejection);
	}
	return {
		filePath,
		total: examplesLength,
		passed,
		failed: examplesLength - passed,
		results,
	};
}
// The first result for a code string wins, so identical examples share one outcome.
function indexResultsByCode(results) {
	const resultsByCode = new Map();
	const resultsLength = results.length;
	for (let resultIndex = 0; resultIndex < resultsLength; resultIndex++) {
		const result = results[resultIndex];
		if (!resultsByCode.has(result.code)) {
			resultsByCode.set(result.code, result);
		}
	}
	return resultsByCode;
}
/**
 * Runs every JSDoc example under `rootDir`, captures failures with their errors, and returns a structured report.
 *
 * The report contains a summary, a per-file breakdown, a flat failures list, and the doc trees by path and by category
 * with example results merged into each doc record so consumers can navigate "doc + test status" together.
 *
 * @function runReport
 * @category utility
 * @ignoreTest
 * @async
 * @type {Function}
 * @param {String} rootDir - Directory to crawl.
 * @param {Object} [options] - Forwarded to the example runner. See `remapImports` for `from`/`to`/`baseDir`.
 * @param {Boolean} [options.strict=true] - Wrap `assert(...)` so Error returns throw.
 * @returns {Promise<Object>} - `{summary, files, failures, path, category}`.
 *
 * @example
 * import { runReport } from '@universalweb/acid';
 * const report = await runReport('./source');
 */
export async function runReport(rootDir, options = {}) {
	const {
		extensions = ['.js'],
		skip = defaultSkip,
	} = options;
	const absoluteRoot = path.resolve(rootDir);
	const startMs = Date.now();
	const allFiles = await walkDir(absoluteRoot, {
		skip,
	});
	const filesLength = allFiles.length;
	const files = [];
	const failures = [];
	const docs = [];
	const resultsByFile = new Map();
	let totalExamples = 0;
	let totalPassed = 0;
	for (let fileIndex = 0; fileIndex < filesLength; fileIndex++) {
		const filePath = allFiles[fileIndex];
		if (!hasExtension(filePath, extensions)) {
			continue;
		}
		const blocks = parseJSDoc(await readFile(filePath, 'utf8'));
		const relPath = path.relative(absoluteRoot, filePath);
		appendDocRecords(docs, blocks, filePath, relPath);
		const fileReport = await runExamplesForFile(filePath, examplesFromBlocks(blocks), options);
		if (fileReport.total === 0) {
			continue;
		}
		fileReport.relPath = relPath;
		files.push(fileReport);
		resultsByFile.set(filePath, indexResultsByCode(fileReport.results));
		totalExamples += fileReport.total;
		totalPassed += fileReport.passed;
		const fileResults = fileReport.results;
		const fileResultsLength = fileResults.length;
		for (let resultIndex = 0; resultIndex < fileResultsLength; resultIndex++) {
			const result = fileResults[resultIndex];
			if (!result.ok) {
				failures.push({
					filePath,
					relPath: fileReport.relPath,
					exampleIndex: result.index,
					code: result.code,
					error: result.error,
				});
			}
		}
	}
	const docsLength = docs.length;
	for (let docIndex = 0; docIndex < docsLength; docIndex++) {
		const doc = docs[docIndex];
		const resultsByCode = resultsByFile.get(doc.filePath);
		// Match this doc's examples to file-level results by code identity.
		const docResults = [];
		const docExamplesLength = doc.examples.length;
		for (let exampleIndex = 0; exampleIndex < docExamplesLength; exampleIndex++) {
			const match = resultsByCode?.get(doc.examples[exampleIndex]);
			docResults.push(match ? {
				ok: match.ok,
				error: match.error ?? null,
			} : {
				ok: null,
			});
		}
		doc.examplesResults = docResults;
	}
	const pathTree = buildPathTree(docs, {
		rootDir: absoluteRoot,
	});
	const categoryTree = buildCategoryTree(docs);
	return {
		summary: {
			files: files.length,
			examples: totalExamples,
			passed: totalPassed,
			failed: totalExamples - totalPassed,
			durationMs: Date.now() - startMs,
		},
		files,
		failures,
		path: pathTree,
		category: categoryTree,
	};
}
