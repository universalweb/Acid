/*
 * Middleware between a bundled ESLint build and ui-code-block. The host
 * passes the module rollup emits (Linter, stylistic, stylisticRules, globals).
 * This file does not import ESLint.
 */
const GLOBAL_GROUPS = [
	'builtin',
	'browser',
	'node',
	'es2024',
	'commonjs',
	'worker',
];
function languageGlobals(globals) {
	const merged = {};
	if (!globals) {
		return merged;
	}
	for (let groupIndex = 0; groupIndex < GLOBAL_GROUPS.length; groupIndex += 1) {
		const table = globals[GLOBAL_GROUPS[groupIndex]];
		if (!table) {
			continue;
		}
		const keys = Object.keys(table);
		for (let index = 0; index < keys.length; index += 1) {
			merged[keys[index]] = table[keys[index]];
		}
	}
	return merged;
}
function issueFrom(message) {
	const ruleId = message.ruleId || 'lint';
	const slash = ruleId.lastIndexOf('/');
	return {
		line: message.line,
		column: message.column,
		endLine: message.endLine,
		endColumn: message.endColumn,
		kind: message.severity === 2 ? 'error' : 'warning',
		typeName: slash === -1 ? ruleId : ruleId.slice(slash + 1),
		message: message.message,
		squiggle: true,
	};
}
/**
 * One ESLint pass for a code block. Construct once and pass `lintSource`.
 * A new instance per parent render would restart the pipeline.
 */
export class CodeLinter {
	constructor(bundle) {
		this.engine = new bundle.Linter();
		this.config = [
			{
				languageOptions: {
					ecmaVersion: 'latest',
					sourceType: 'module',
					globals: languageGlobals(bundle.globals),
				},
				plugins: {
					'@stylistic': bundle.stylistic,
				},
				rules: bundle.stylisticRules,
			},
		];
		this.lintSource = (source) => {
			return this.read(source);
		};
	}
	read(source) {
		const messages = this.engine.verify(String(source ?? ''), this.config, {
			filename: 'snippet.js',
		});
		const issues = [];
		for (let index = 0; index < messages.length; index += 1) {
			const message = messages[index];
			// A fragment is not a program. A fatal parse has nothing else to paint.
			if (message.fatal === true) {
				continue;
			}
			issues.push(issueFrom(message));
		}
		return {
			issues,
		};
	}
}
let sharedLint = null;
/**
 * The bundled ESLint and stylistic pass, loaded once.
 * @returns {Promise<Function|null>} lintSource, or null when the bundle did not load. The same promise on later calls.
 */
export function sharedJsLint() {
	if (sharedLint == null) {
		sharedLint = loadSharedJsLint();
	}
	return sharedLint;
}
/**
 * A bundle import that rejected.
 * @returns {null} Always null.
 */
function failedLintLoad() {
	return null;
}
/**
 * Load the browser bundle and wrap it in CodeLinter.
 * @returns {Promise<Function|null>} lintSource, or null when the bundle did not load.
 */
async function loadSharedJsLint() {
	const bundle = await import('../../../scripts/code-block/eslint.js').catch(failedLintLoad);
	if (bundle == null || typeof bundle.Linter !== 'function') {
		return null;
	}
	return new CodeLinter(bundle).lintSource;
}
