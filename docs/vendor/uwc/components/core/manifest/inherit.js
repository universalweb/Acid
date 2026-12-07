/*
	NAME: inherit
	Author: TM-UWC-i0
	Date: 2026-11-21
	DESCRIPTION: The one name-keyed merge for a component's manifest rows,
	methods and attributes alike. A preset lists only what it adds or changes,
	and every reader shows the rows of the whole chain without any row being
	copied into the child manifest. Pure list work plus one walk over a class's
	prototype chain: no fs, no node:*, no bare specifiers, so the Node generator
	and the browser share one definition.
	THE RULE. A child's own rows come first, in the order it wrote them. Then each
	parent row follows in the parent's order, unless an own row already lists that
	name: the child's row describes that name as it behaves there, so it wins.
	methods and attributes each fold on their own list.
	THE WALK. inheritedManifest reads a class's manifest through getManifest and
	folds in each ancestor's rows, nearest first. A level counts only when it has
	its own static url that is a component folder's index.js, its manifest loads,
	and that manifest names the level's own class: a shared module (a base class
	in core, or one beside a component) is skipped, with no fetch when its url is
	not an index.js, and the walk goes on. The walk stops
	before the root, so the framework base class, which has no manifest.js, is
	never asked for one. The class's own envelope comes back unchanged when
	neither list grew.
	── USAGE ────────────────────────────────────────────────────────
	  inheritRows(ownRows, parentRows)   → merged rows, a new array
	  an ancestor chain folds nearest first:
	    rows = inheritRows(rows, nearestRows);
	    rows = inheritRows(rows, nextRows);
	  await inheritedManifest(UIDrawer)  → getManifest's envelope, methods and attributes merged
	─────────────────────────────────────────────────────────────────
*/
import {
	hasOwn,
	isArray,
	isFunction,
} from '../utilities.js';
/**
 * A list field read as rows. A non-array reads as no rows.
 * @param {unknown} value - candidate row list
 * @returns {object[]} the list, or []
 */
function rowsOf(value) {
	if (isArray(value)) {
		return value;
	}
	return [];
}
/**
 * Own rows, then each parent row whose name no own row lists. Neither input
 * is changed and the rows themselves are shared, not copied. methods and
 * attributes both use this.
 * @param {object[]} ownRows - the component's own manifest rows
 * @param {object[]} parentRows - the parent's rows
 * @returns {object[]} a new list: own rows in order, then the inherited rows in parent order
 */
function inheritRows(ownRows, parentRows) {
	const own = rowsOf(ownRows);
	const ancestorRows = rowsOf(parentRows);
	const merged = [...own];
	const listed = new Set();
	const ownCount = own.length;
	for (let rowIndex = 0; rowIndex < ownCount; rowIndex++) {
		listed.add(own[rowIndex]?.name);
	}
	const ancestorCount = ancestorRows.length;
	for (let rowIndex = 0; rowIndex < ancestorCount; rowIndex++) {
		const row = ancestorRows[rowIndex];
		if (listed.has(row?.name)) {
			continue;
		}
		merged.push(row);
	}
	return merged;
}
/**
 * Whether the walk may read a level: its own parent still answers getManifest,
 * so the level is not the root.
 * @param {Function} level - A class on the prototype chain.
 * @returns {boolean} True for a level below the root.
 */
function hasManifestParent(level) {
	return isFunction(level) && isFunction(Object.getPrototypeOf(level)?.getManifest);
}
/**
 * Whether a level's own url is a component folder's index.js, the one file a
 * manifest.js sits beside and describes.
 * @param {Function} level - An ancestor class with an own url.
 * @returns {boolean} True when the url's path ends with /index.js.
 */
function hasComponentUrl(level) {
	return URL.canParse(level.url) && new URL(level.url).pathname.endsWith('/index.js');
}
/**
 * The method and attribute rows of one ancestor level, or null when the level
 * does not count: no own url, a url that is not a component's index.js, a
 * manifest that does not load, or one that names another class.
 * @param {Function} level - An ancestor class.
 * @returns {Promise<{methods: object[], attributes: object[]}|null>} The level's rows, or null.
 */
async function levelRows(level) {
	// getManifest imports ./manifest.js beside the url's module, which only an index.js has.
	if (!hasOwn(level, 'url') || !hasComponentUrl(level)) {
		return null;
	}
	const loaded = await level.getManifest();
	if (loaded?.ok !== true || loaded.manifest?.className !== level.name) {
		return null;
	}
	return {
		methods: rowsOf(loaded.manifest.methods),
		attributes: rowsOf(loaded.manifest.attributes),
	};
}
/**
 * The class's getManifest envelope with the method rows and the attribute rows
 * of every ancestor that has a manifest folded in, nearest first. A failure
 * envelope, and a manifest where neither list grew, come back as getManifest
 * answered them. The loaded manifest is never changed.
 * @param {Function} ComponentClass - A component class with a static getManifest.
 * @returns {Promise<object>} `{ ok:true, manifest }` with merged `methods` and `attributes`, or the class's own envelope.
 */
async function inheritedManifest(ComponentClass) {
	const own = await ComponentClass.getManifest();
	if (own?.ok !== true) {
		return own;
	}
	const ownMethods = rowsOf(own.manifest.methods);
	const ownAttributes = rowsOf(own.manifest.attributes);
	let methods = ownMethods;
	let attributes = ownAttributes;
	for (let level = Object.getPrototypeOf(ComponentClass); hasManifestParent(level); level = Object.getPrototypeOf(level)) {
		const found = await levelRows(level);
		if (found !== null) {
			methods = inheritRows(methods, found.methods);
			attributes = inheritRows(attributes, found.attributes);
		}
	}
	const methodsGrew = methods.length !== ownMethods.length;
	const attributesGrew = attributes.length !== ownAttributes.length;
	if (!methodsGrew && !attributesGrew) {
		return own;
	}
	const manifest = {
		...own.manifest,
	};
	if (methodsGrew) {
		manifest.methods = methods;
	}
	if (attributesGrew) {
		manifest.attributes = attributes;
	}
	return {
		ok: true,
		manifest,
	};
}
export {
	inheritedManifest,
	inheritRows,
};
