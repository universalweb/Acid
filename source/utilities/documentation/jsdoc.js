import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isUndefined } from '../../types/isUndefined.js';
const DEFAULT_PACKAGE = '@universalweb/acid';
const NAMED_TAGS = new Set([
	'param',
	'property',
	'arg',
	'argument',
]);
const PRESERVE_NEWLINES_TAGS = new Set(['example']);
const BLOCK_PATTERN = /\/\*\*\s*([\s\S]*?)\s*\*\//g;
const TAG_PATTERN = /^@(\w+)(?:\s+\{([^}]+)\})?\s*(.*)$/;
const NAMED_TAG_PATTERN = /^([\w.[\]-]+)\s*(?:-\s*)?(.*)$/;
const PARAM_DASH_PATTERN = /^\s*-\s*/;
const STAR_PREFIX_PATTERN = /^\s*\*\s?/;
const QUOTE_CHARACTERS = new Set([
	'\'',
	'"',
	'`',
]);
/*
 * Index of the "]" that closes the "[" at index 0, or -1 when it never closes.
 * Nested brackets count by depth and a quoted string is skipped whole, so a default
 * such as `[]`, `['.js']` or `']'` stays inside the wrapper.
 */
function closingBracketIndex(text) {
	const textLength = text.length;
	let depth = 0;
	let quote = '';
	let escaped = false;
	for (let charIndex = 0; charIndex < textLength; charIndex++) {
		const character = text[charIndex];
		if (quote) {
			if (escaped) {
				escaped = false;
			} else if (character === '\\') {
				escaped = true;
			} else if (character === quote) {
				quote = '';
			}
			continue;
		}
		if (QUOTE_CHARACTERS.has(character)) {
			quote = character;
		} else if (character === '[') {
			depth++;
		} else if (character === ']') {
			depth--;
			if (depth === 0) {
				return charIndex;
			}
		}
	}
	return -1;
}
/*
 * JSDoc optional params are `[name]`, `[name=default]` or `[name = default]`.
 * The default may contain dots (`array.length`), brackets (`[]`) and quoted strings.
 * A leading "- " on the description is the same separator plain params use.
 */
function optionalParamFields(rest) {
	if (!rest.startsWith('[')) {
		return null;
	}
	const closeIndex = closingBracketIndex(rest);
	if (closeIndex === -1) {
		return null;
	}
	const inside = rest.slice(1, closeIndex);
	const equalsIndex = inside.indexOf('=');
	let paramName = inside;
	let defaultValue = null;
	if (equalsIndex !== -1) {
		paramName = inside.slice(0, equalsIndex);
		const defaultText = inside.slice(equalsIndex + 1).trim();
		if (defaultText) {
			defaultValue = defaultText;
		}
	}
	paramName = paramName.trim();
	if (!paramName) {
		return null;
	}
	return {
		name: paramName,
		optional: true,
		defaultValue,
		description: rest.slice(closeIndex + 1).replace(PARAM_DASH_PATTERN, '').trim(),
	};
}
/**
 * Parses every JSDoc block in a source string into structured objects.
 *
 * @function parseJSDoc
 * @category utility
 * @type {Function}
 * @param {String|Buffer} source - The source code to scan.
 * @returns {Array<Object>} - Parsed blocks. Each block is `{description, tags, examples}`.
 * An optional `@param` (`[name]`, `[name=default]`, `[name = default]`) is stored
 * as `name` without brackets, `optional: true`, and `defaultValue` (string or null).
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from '@universalweb/acid';
 * const parser = await import(pathToFileURL(path.resolve('source/utilities/documentation/jsdoc.js')).href);
 * const close = '*' + '/';
 * const source = [
 * 	'/**',
 * 	' * @param {Number} [upTo = array.length] - Index to stop at.',
 * 	' * @param {Number} [amount] - Samples.',
 * 	' * @param {Number} [level=1] - Depth.',
 * 	' * @param {Array} array - Source.',
 * 	' * @param {Array} [results = []] - Collected values.',
 * 	" * @param {String[]} [options.extensions = ['.js']] - File extensions.",
 * 	" * @param {String} [closer = ']'] - Closing mark.",
 * 	' ' + close,
 * ].join('\n');
 * const tags = parser.parseJSDoc(source)[0].tags;
 * assert(tags[0].name, 'upTo');
 * assert(tags[0].optional, true);
 * assert(tags[0].defaultValue, 'array.length');
 * assert(tags[0].description, 'Index to stop at.');
 * assert(tags[1].name, 'amount');
 * assert(tags[1].optional, true);
 * assert(tags[1].defaultValue, null);
 * assert(tags[1].description, 'Samples.');
 * assert(tags[2].name, 'level');
 * assert(tags[2].defaultValue, '1');
 * assert(tags[3].name, 'array');
 * assert(tags[3].optional, undefined);
 * assert(tags[3].description, 'Source.');
 * assert(tags[4].name, 'results');
 * assert(tags[4].defaultValue, '[]');
 * assert(tags[4].description, 'Collected values.');
 * assert(tags[5].name, 'options.extensions');
 * assert(tags[5].defaultValue, "['.js']");
 * assert(tags[5].description, 'File extensions.');
 * assert(tags[6].name, 'closer');
 * assert(tags[6].defaultValue, "']'");
 * assert(tags[6].description, 'Closing mark.');
 */
export function parseJSDoc(source) {
	const content = typeof source === 'string' ? source : source.toString();
	const blocks = [];
	for (const match of content.matchAll(BLOCK_PATTERN)) {
		blocks.push(parseBlock(match[1]));
	}
	return blocks;
}
function parseBlock(rawComment) {
	const lines = rawComment.split('\n');
	const linesLength = lines.length;
	const block = {
		description: '',
		tags: [],
		examples: [],
	};
	let currentTag = null;
	for (let lineIndex = 0; lineIndex < linesLength; lineIndex++) {
		const stripped = lines[lineIndex].replace(STAR_PREFIX_PATTERN, '');
		const trimmed = stripped.trim();
		if (trimmed.startsWith('@')) {
			currentTag = parseTagOpener(trimmed);
			block.tags.push(currentTag);
			continue;
		}
		if (currentTag) {
			const preserveNewlines = PRESERVE_NEWLINES_TAGS.has(currentTag.tag);
			if (preserveNewlines) {
				currentTag.description = currentTag.description ? `${currentTag.description}\n${stripped}` : stripped;
			} else if (trimmed) {
				currentTag.description = currentTag.description ? `${currentTag.description} ${trimmed}` : trimmed;
			}
		} else if (trimmed) {
			block.description = block.description ? `${block.description}\n${trimmed}` : trimmed;
		}
	}
	const tagsLength = block.tags.length;
	for (let tagIndex = 0; tagIndex < tagsLength; tagIndex++) {
		const tag = block.tags[tagIndex];
		if (typeof tag.description === 'string') {
			tag.description = tag.description.replace(/^\n+|\n+$/g, '').trimEnd();
		}
	}
	for (let tagIndex = 0; tagIndex < tagsLength; tagIndex++) {
		const tag = block.tags[tagIndex];
		if (tag.tag === 'example') {
			block.examples.push(tag.description);
		}
	}
	return block;
}
function parseTagOpener(line) {
	const match = TAG_PATTERN.exec(line);
	if (!match) {
		return {
			tag: line.slice(1),
			description: '',
		};
	}
	const tagName = match[1];
	const tagRecord = {
		tag: tagName,
	};
	if (match[2]) {
		tagRecord.type = match[2];
	}
	const rest = match[3] || '';
	if (NAMED_TAGS.has(tagName)) {
		const optionalFields = optionalParamFields(rest);
		if (optionalFields) {
			tagRecord.name = optionalFields.name;
			tagRecord.optional = optionalFields.optional;
			tagRecord.defaultValue = optionalFields.defaultValue;
			tagRecord.description = optionalFields.description;
		} else {
			const nameMatch = NAMED_TAG_PATTERN.exec(rest);
			if (nameMatch) {
				tagRecord.name = nameMatch[1];
				tagRecord.description = nameMatch[2] || '';
			} else {
				tagRecord.description = rest;
			}
		}
	} else {
		tagRecord.description = rest;
	}
	return tagRecord;
}
/**
 * Extracts the code from every `@example` block in a source string.
 *
 * @function extractExamples
 * @category utility
 * @ignoreTest
 * @type {Function}
 * @param {String|Buffer} source - The source code to scan.
 * @returns {String[]} - Example code strings, in document order.
 *
 * @example
 * import { extractExamples } from '@universalweb/acid';
 * const examples = extractExamples(sourceText);
 */
export function extractExamples(source, options = {}) {
	const { skipIgnored = true } = options;
	const blocks = parseJSDoc(source);
	const out = [];
	const blocksLength = blocks.length;
	for (let blockIndex = 0; blockIndex < blocksLength; blockIndex++) {
		const block = blocks[blockIndex];
		if (skipIgnored && block.tags.some((tag) => {
			return tag.tag === 'ignoreTest';
		})) {
			continue;
		}
		const examples = block.examples;
		const examplesLength = examples.length;
		for (let exampleIndex = 0; exampleIndex < examplesLength; exampleIndex++) {
			out.push(examples[exampleIndex]);
		}
	}
	return out;
}
function resolveTargetUrl(to, baseDir) {
	if ((/^[a-z][a-z0-9+.-]*:/i).test(to)) {
		return to;
	}
	return pathToFileURL(path.resolve(baseDir, to)).href;
}
/**
 * Rewrites bare import specifiers in code so examples can run against a local source bundle.
 * The default swap is `@universalweb/acid` → resolved file URL of `./source/index.js`.
 *
 * @function remapImports
 * @category utility
 * @ignoreTest
 * @type {Function}
 * @param {String} code - The code to transform.
 * @param {Object} [options] - Remap options.
 * @param {String} [options.from='@universalweb/acid'] - Specifier to replace.
 * @param {String} [options.to='./source/index.js'] - Replacement path or URL. Relative paths are resolved against `baseDir`.
 * @param {String} [options.baseDir=process.cwd()] - Base directory used to resolve a relative `to`.
 * @returns {String} - Transformed code.
 *
 * @example
 * import { remapImports } from '@universalweb/acid';
 * const out = remapImports("import { add } from '@universalweb/acid'");
 */
export function remapImports(code, options = {}) {
	const {
		from = DEFAULT_PACKAGE,
		to = './source/index.js',
		baseDir = process.cwd(),
	} = options;
	const targetUrl = resolveTargetUrl(to, baseDir);
	const escapedFrom = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const specifierPattern = new RegExp(`(['"])${escapedFrom}\\1`, 'g');
	return code.replace(specifierPattern, `'${targetUrl}'`);
}
const STRICT_ASSERT_GUARD = `
export const __acidPendingAsserts = [];
function __acidAssertSettled(outcome) {
	return outcome;
}
function __acidAssertRejected(reason) {
	return reason instanceof Error ? reason : new Error(String(reason));
}
function __acidStrictAssert(__acidOriginalAssert) {
	return function(...assertArgs) {
		const assertResult = __acidOriginalAssert(...assertArgs);
		if (assertResult instanceof Error) {
			throw assertResult;
		}
		if (assertResult instanceof Promise) {
			__acidPendingAsserts.push(assertResult.then(__acidAssertSettled, __acidAssertRejected));
		}
		return assertResult;
	};
}
`;
function applyStrictAssert(code) {
	const importPattern = /^[ \t]*import\s*\{\s*([^}]+)\}\s*from\s*(['"][^'"]+['"])\s*;?/gm;
	return code.replace(importPattern, (full, namedSection, fromClause) => {
		if (!(/\bassert\b/).test(namedSection)) {
			return full;
		}
		const rewrittenNamed = namedSection.replace(
			/(^|[\s,])assert(\s*(?:,|$))/,
			'$1assert as __acidOriginalAssert$2'
		);
		return `import { ${rewrittenNamed.trim()} } from ${fromClause};\n${STRICT_ASSERT_GUARD}\nconst assert = __acidStrictAssert(__acidOriginalAssert);`;
	});
}
async function throwPendingAssertFailure(pendingAsserts) {
	if (isUndefined(pendingAsserts)) {
		return;
	}
	const outcomes = await Promise.all(pendingAsserts);
	const outcomeCount = outcomes.length;
	for (let outcomeIndex = 0; outcomeIndex < outcomeCount; outcomeIndex++) {
		const outcome = outcomes[outcomeIndex];
		if (outcome instanceof Error) {
			throw outcome;
		}
	}
}
/**
 * Runs a single JSDoc example. Imports are remapped first; in strict mode, calls to `assert(...)`
 * that return an Error (this library's contract) are re-thrown so failures surface.
 * An async assert is awaited after the example body, and its failure is thrown too.
 *
 * @function runExample
 * @category utility
 * @async
 * @type {Function}
 * @param {String} code - Example code to execute.
 * @param {Object} [options] - Path remap options. See {@link remapImports}.
 * @param {Boolean} [options.strict=true] - Wrap `assert(...)` to throw on Error returns.
 * @returns {Promise<Object>} - The imported module namespace.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert, stubFalse, stubTrue } from '@universalweb/acid';
 * const runner = await import(pathToFileURL(path.resolve('source/utilities/documentation/jsdoc.js')).href);
 * const syncPassed = await runner.runExample("import { add, assert } from '@universalweb/acid'; assert(add(1, 2), 3);").then(stubTrue, stubFalse);
 * assert(syncPassed, true);
 * const asyncFailed = await runner.runExample("import { assert } from '@universalweb/acid'; assert(Promise.resolve(1), 2);").then(stubFalse, stubTrue);
 * assert(asyncFailed, true);
 * const asyncPassed = await runner.runExample("import { assert } from '@universalweb/acid'; assert(Promise.resolve(2), 2);").then(stubTrue, stubFalse);
 * assert(asyncPassed, true);
 */
export async function runExample(code, options = {}) {
	const { strict = true } = options;
	const remapped = remapImports(code, options);
	const final = strict ? applyStrictAssert(remapped) : remapped;
	const dataUrl = `data:text/javascript;base64,${Buffer.from(final).toString('base64')}`;
	const namespace = await import(dataUrl);
	await throwPendingAssertFailure(namespace.__acidPendingAsserts);
	return namespace;
}
/**
 * Runs every JSDoc example found in a source string. Each example runs in its own isolated module.
 *
 * @function runExamples
 * @category utility
 * @ignoreTest
 * @async
 * @type {Function}
 * @param {String|Buffer} source - The source code containing JSDoc.
 * @param {Object} [options] - See {@link runExample}.
 * @returns {Promise<Array<Object>>} - One result per example: `{index, code, ok, error?}`.
 *
 * @example
 * import { runExamples } from '@universalweb/acid';
 * const results = await runExamples(sourceText);
 */
export async function runExamples(source, options = {}) {
	const examples = extractExamples(source);
	const examplesLength = examples.length;
	const results = [];
	for (let exampleIndex = 0; exampleIndex < examplesLength; exampleIndex++) {
		const code = examples[exampleIndex];
		try {
			await runExample(code, options);
			results.push({
				index: exampleIndex,
				code,
				ok: true,
			});
		} catch (error) {
			results.push({
				index: exampleIndex,
				code,
				ok: false,
				error,
			});
		}
	}
	return results;
}
function parseFlags(args) {
	const flags = {};
	const argsLength = args.length;
	for (let argIndex = 0; argIndex < argsLength; argIndex++) {
		const raw = args[argIndex];
		if (!raw.startsWith('--')) {
			continue;
		}
		const equals = raw.indexOf('=');
		const key = equals === -1 ? raw.slice(2) : raw.slice(2, equals);
		const value = equals === -1 ? true : raw.slice(equals + 1);
		flags[key] = value;
	}
	return flags;
}
function pickRunnerOptions(flags) {
	const options = {};
	if (flags.from) {
		options.from = flags.from;
	}
	if (flags.to) {
		options.to = flags.to;
	}
	if (flags['base-dir']) {
		options.baseDir = flags['base-dir'];
	}
	if (flags['no-strict']) {
		options.strict = false;
	}
	return options;
}
async function cliRun(filePath, flags) {
	const {
		readFile,
		writeFile,
		mkdir,
	} = await import('node:fs/promises');
	const pathModule = await import('node:path');
	const text = await readFile(filePath, 'utf8');
	const options = pickRunnerOptions(flags);
	const results = await runExamples(text, options);
	const resultsLength = results.length;
	let failed = 0;
	for (let resultIndex = 0; resultIndex < resultsLength; resultIndex++) {
		const result = results[resultIndex];
		if (result.ok) {
			console.log(`ok   #${result.index}`);
		} else {
			failed++;
			console.error(`fail #${result.index}: ${result.error?.message}`);
			if (process.env.JSDOC_VERBOSE) {
				console.error(result.code);
			}
		}
	}
	console.log(`\n${resultsLength - failed}/${resultsLength} examples passed`);
	if (typeof flags.report === 'string') {
		const failures = results
			.filter((entry) => {
				return !entry.ok;
			})
			.map((entry) => {
				return {
					index: entry.index,
					code: entry.code,
					error: entry.error ? {
						name: entry.error.name,
						message: entry.error.message,
						stack: entry.error.stack,
					} : null,
				};
			});
		const payload = {
			filePath,
			summary: {
				total: resultsLength,
				passed: resultsLength - failed,
				failed,
			},
			failures,
		};
		await mkdir(pathModule.dirname(flags.report), {
			recursive: true,
		});
		await writeFile(flags.report, JSON.stringify(payload, null, 2), 'utf8');
		console.log(`report written to ${flags.report}`);
	}
	process.exitCode = failed ? 1 : 0;
}
async function cliReport(rootDir, flags) {
	const { runReport } = await import('./report.js');
	const {
		writeFile,
		mkdir,
	} = await import('node:fs/promises');
	const pathModule = await import('node:path');
	const options = pickRunnerOptions(flags);
	const report = await runReport(rootDir, options);
	const {
		summary,
		failures,
	} = report;
	console.log(`${summary.passed}/${summary.examples} examples passed across ${summary.files} files (${summary.failed} failed, ${summary.durationMs}ms)`);
	const failuresLength = failures.length;
	if (failuresLength) {
		console.log('--- failures ---');
		for (let failureIndex = 0; failureIndex < failuresLength; failureIndex++) {
			const failure = failures[failureIndex];
			console.log(`${failure.relPath} #${failure.exampleIndex}: ${failure.error?.message}`);
		}
	}
	if (typeof flags.report === 'string') {
		await mkdir(pathModule.dirname(flags.report), {
			recursive: true,
		});
		await writeFile(flags.report, JSON.stringify(report, null, 2), 'utf8');
		console.log(`report written to ${flags.report}`);
	}
	process.exitCode = summary.failed ? 1 : 0;
}
function pickDocsView(docs, viewName) {
	switch (viewName) {
		case 'category': {
			return docs.category;
		}
		case 'flat': {
			return docs.flat;
		}
		default: {
			return docs.path;
		}
	}
}
async function cliBuild(rootDir, flags) {
	const { generateDocs } = await import('./tree.js');
	const {
		writeDocsJSON,
		writeDocsModule,
	} = await import('./export.js');
	const docs = await generateDocs(rootDir, {});
	const outputPath = flags.out;
	if (!outputPath) {
		console.error('--out is required for build');
		process.exitCode = 1;
		return;
	}
	const view = pickDocsView(docs, flags.view);
	if (flags.module || outputPath.endsWith('.js') || outputPath.endsWith('.mjs')) {
		await writeDocsModule(view, outputPath, {
			embedRunners: Boolean(flags['embed-runners']),
			exportName: typeof flags['export-name'] === 'string' ? flags['export-name'] : 'docs',
		});
	} else {
		await writeDocsJSON(view, outputPath);
	}
	console.log(`docs written to ${outputPath}`);
}
function reportCliFailure(error) {
	console.error(error);
	process.exitCode = 1;
}
async function cli(argv) {
	const args = argv.slice(2);
	if (!args.length) {
		console.error([
			'Usage:',
			'  node jsdoc.js <file> [--run] [--report=<path>] [--from=<pkg>] [--to=<path>] [--base-dir=<dir>] [--no-strict]',
			'  node jsdoc.js test <root> [--report=<path>] [--from=<pkg>] [--to=<path>] [--base-dir=<dir>] [--no-strict]',
			'  node jsdoc.js build <root> --out=<path> [--view=path|category|flat] [--module] [--embed-runners] [--export-name=<name>]',
		].join('\n'));
		process.exitCode = 1;
		return;
	}
	const command = args[0];
	if (command === 'test') {
		await cliReport(args[1] || '.', parseFlags(args.slice(2)));
		return;
	}
	if (command === 'build') {
		await cliBuild(args[1] || '.', parseFlags(args.slice(2)));
		return;
	}
	const filePath = command;
	const fileFlags = parseFlags(args.slice(1));
	if (fileFlags.run) {
		await cliRun(filePath, fileFlags);
		return;
	}
	const { readFile } = await import('node:fs/promises');
	const text = await readFile(filePath, 'utf8');
	console.log(JSON.stringify(parseJSDoc(text), null, 2));
}
if (typeof process !== 'undefined' && process.argv?.[1] === fileURLToPath(import.meta.url)) {
	cli(process.argv).catch(reportCliFailure);
}
