/*
	Component resolver — scans rendered DOM for undefined custom elements and
	dynamically imports the module that defines them, so callers don't have to
	hand-import every tag they use.
	Tag → path convention: `<root>-<rest>`. The first `-` splits a registered
	root prefix from the rest; `_` in the rest is the path separator (so `-`
	stays free for multi-word segments). The module file is `index.js`.
		ui-button                  -> <ui>/button/index.js
		ui-menu-item               -> <ui>/menu-item/index.js
		ui-map-google              -> <ui>/map-google/index.js
		user-dashboard_center-bar  -> <user>/dashboard/center-bar/index.js
	Every auto-resolvable tag owns a folder named after the tag (minus the root
	prefix), or is registered with registerTagAliases as a member of a tag that
	does. Only `index.js` is ever loaded. Parent modules still import their
	children for eager define; bare use of a child tag also resolves without
	the parent.
	A tag with no `-` is a native element, never a component — the `:not(:defined)`
	scan never matches those. A tag whose prefix is not a registered root is a
	foreign component the resolver leaves alone (manual import, as before).
*/
const roots = new Map();
const aliases = new Map();
const inFlight = new Map();
const failed = new Set();
export function registerRoot(prefix, baseUrl) {
	roots.set(prefix, String(baseUrl).replace(/\/+$/, ''));
}
/**
 * Declare tags that ANOTHER tag's module defines, so they resolve through that
 * tag's folder instead of a folder of their own: ui-lock-ui lives in
 * block-ui/index.js, and the scroll-to corner tags live in scroll-to/index.js.
 * Members are explicit, never a prefix, because `ui-text-message` is a real
 * folder of its own. Register next to the roots, before first render, so a
 * member never costs a 404 on a folder that does not exist.
 * @param {string[]} tags - The member tags.
 * @param {string} ownerTag - The tag whose folder defines them.
 */
export function registerTagAliases(tags, ownerTag) {
	const tagCount = tags.length;
	for (let index = 0; index < tagCount; index += 1) {
		aliases.set(tags[index], ownerTag);
	}
}
export function getRoots() {
	return roots;
}
function resolveTagFolder(tag) {
	const folderTag = aliases.get(tag) ?? tag;
	const dash = folderTag.indexOf('-');
	if (dash === -1) {
		return null;
	}
	const base = roots.get(folderTag.slice(0, dash));
	if (!base) {
		return null;
	}
	return `${base}/${folderTag.slice(dash + 1).split('_').join('/')}`;
}
export function resolveTagUrl(tag) {
	const folder = resolveTagFolder(tag);
	if (!folder) {
		return null;
	}
	return `${folder}/index.js`;
}
async function importTag(tag, url) {
	try {
		await import(url);
	} catch (error) {
		inFlight.delete(tag);
		failed.add(tag);
		console.error(`[resolver] failed to load <${tag}> from ${url}`, error);
		return undefined;
	}
	inFlight.delete(tag);
	if (customElements.get(tag)) {
		return customElements.whenDefined(tag);
	}
	/* An alias loads the owner's module. The owner tag is what that module defines. */
	const owner = aliases.get(tag);
	if (owner && customElements.get(owner)) {
		return customElements.whenDefined(owner);
	}
	return customElements.whenDefined(tag);
}
/**
 * Imports the module for one tag. Returns a Promise that settles when the tag
 * is defined, or null when there's nothing to do (already defined / unknown
 * root / known-failed). Concurrent and repeat calls share one in-flight task.
 * @param {string} tag - The custom element name.
 * @returns {Promise|null} Settles when the tag is defined. Null when there is nothing to do. The promise resolves undefined when the load fails.
 */
export function resolveTag(tag) {
	if (customElements.get(tag)) {
		return null;
	}
	const pending = inFlight.get(tag);
	if (pending) {
		return pending;
	}
	if (failed.has(tag)) {
		return null;
	}
	const url = resolveTagUrl(tag);
	if (!url) {
		return null;
	}
	const task = importTag(tag, url);
	inFlight.set(tag, task);
	return task;
}
/**
 * Scans a rendered subtree for undefined custom elements and resolves each tag
 * once. Non-blocking by contract: it kicks off imports and returns the pending
 * tasks (or null) so the caller decides whether to await — the render path
 * does not, lazy children upgrade on their own.
 * @param {ParentNode} root - The rendered subtree to scan.
 * @returns {Array<Promise>|null} The pending imports, or null when there is nothing to resolve.
 */
export function scanAndResolve(root) {
	if (!root || !root.querySelectorAll) {
		return null;
	}
	const undefinedEls = root.querySelectorAll(':not(:defined)');
	if (undefinedEls.length === 0) {
		return null;
	}
	const seen = new Set();
	let tasks = null;
	for (let index = 0; index < undefinedEls.length; index++) {
		const tag = undefinedEls[index].localName;
		if (seen.has(tag)) {
			continue;
		}
		seen.add(tag);
		const task = resolveTag(tag);
		if (task) {
			(tasks ??= []).push(task);
		}
	}
	return tasks;
}
