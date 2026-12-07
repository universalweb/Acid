/*
 * Keyed-list machinery — the list half of the template engine: light rows
 * (`componentHTML` plain bags / `componentPartial` feature bags), shared
 * `Partial` renderers (define once → pass as list/each renderFn), `LiveList` +
 * `each()` / `list()` / `filter()` factories, the LIS-based keyed diff
 * (`patchList`), and `ListSpot`. Split out of template.js; the two modules
 * form a DELIBERATE import cycle — the runtime core dispatches LIST content
 * to `patchListKind` / `patchListAnchored` (hoisted function declarations,
 * cycle-safe), while this module calls back into the core's generic patch
 * path (`patchSpot`, `updateTemplateSpots`, `installSpotFromPlan`) at
 * runtime only. Anything BOTH sides need at eval time lives in the leaves
 * (`template/spot.js`, `template/planner.js`).
 */
import {
	BehaviorTeardown,
	getBehavior,
} from '../behaviors/index.js';
import { isPrinting } from '../environment/print.js';
import {
	bind,
	isBindingType,
	ListBinding,
} from '../state/binding.js';
import { isFlagFilter, resolveListFilter } from '../state/listFilter.js';
import { registerListHandle, unregisterListHandle } from '../state/listHandle.js';
import { flushIsOpen } from '../state/pathSubscriptions.js';
import { notifyReactivePath } from '../state/state.js';
import {
	cleanupSpots,
	installSpotFromPlan,
	patchSpot,
	presenceRootMode,
	realmForBinding,
	resolveBindingValueForBinding,
	resolvedSpotTarget,
	scanSpotParent,
	stampPartialRoots,
	updateTemplateSpots,
} from '../template.js';
import {
	createElementFromHTML,
	isElement,
	isFunction,
	isObject,
	isPlainObject,
	isString,
	isTrue,
	isWebComponentClass,
} from '../utilities.js';
import { SPOT_KIND, SPOT_TYPE } from './constants.js';
import { MasonryVirtualController } from './listMasonry.js';
import { ListMotion } from './listMotion.js';
import { resolveListOptions } from './listOptions.js';
import { ListVirtualController, virtualFrames } from './listVirtual.js';
import { Partial } from './partial.js';
import { getRecipe, resolveRecipeNodes } from './planner.js';
import {
	cleanupTemplateNode, clearRange, Spot, TEMPLATE_CLEANUP,
} from './spot.js';
export { Partial } from './partial.js';
/**
 * ── Plain light (`componentHTML` / `this.plainHTML`) ───────────────────────
 * Multi-instance list cells without CE cost. Returns a bag {strings, values,
 * owner?}; list materializes via shared recipe clone + retained spots.
 * Never call-site cached. No behaviors / @events / #refs / two-way.
 */
export class ComponentHTMLTemplate {
	constructor(strings, values, owner = null) {
		this.strings = strings;
		this.values = values;
		this.owner = owner;
	}
	static is(source) {
		return source instanceof ComponentHTMLTemplate;
	}
}
/**
 * ── Feature light (`componentPartial` / `this.partial`) ────────────────────
 * Same multi-instance bag shape + host-owned tooltip= / @events at materialize.
 * Never call-site cached (unlike this.htmlElement).
 */
export class ComponentPartialTemplate {
	constructor(strings, values, owner = null) {
		this.strings = strings;
		this.values = values;
		this.owner = owner;
	}
	static is(source) {
		return source instanceof ComponentPartialTemplate;
	}
}
function createRenderableElement(value, component, item, itemIndex, listSpot) {
	if (ComponentPartialTemplate.is(value)) {
		return instantiatePartialRow(value, component, item, itemIndex, listSpot);
	}
	if (ComponentHTMLTemplate.is(value)) {
		return instantiateLightRow(value);
	}
	if (isString(value)) {
		return createElementFromHTML(value);
	}
	if (isElement(value)) {
		return value;
	}
	throw new TypeError('List render functions must return componentHTML/componentPartial, an Element, or an HTML string.');
}
/*
 * typeof, not instanceof Function: a class's constructor chain runs six links to
 * Function.prototype. Measured 2026-11-01 in Chromium: 6.0ns against 12.9ns on
 * classes.
 */
export function isCustomElementConstructor(source) {
	return typeof source === 'function' && source.prototype instanceof HTMLElement;
}
/**
 * Free plain-light factory. Plain values only. No behaviors, refs, or two-way bindings.
 * @param {TemplateStringsArray} strings - Static pieces of the template.
 * @param {...*} values - Interpolated values.
 * @returns {ComponentHTMLTemplate} The plain template.
 */
export function componentHTML(strings, ...values) {
	return new ComponentHTMLTemplate(strings, values, null);
}
/**
 * Free feature-light factory — multi-instance; registered behaviors install
 * when list materializes with a host.
 * @param {TemplateStringsArray} strings - Static pieces of the template.
 * @param {...*} values - Interpolated values.
 * @returns {ComponentPartialTemplate} The partial template.
 */
export function componentPartial(strings, ...values) {
	return new ComponentPartialTemplate(strings, values, null);
}
/**
 * Method twin of componentHTML — stamps owner = this (optional optimisations).
 * @param {TemplateStringsArray} strings - Static pieces of the template.
 * @param {...*} values - Interpolated values.
 * @returns {ComponentHTMLTemplate} The plain template, stamped with this owner.
 */
export function templatePlainHTML(strings, ...values) {
	return new ComponentHTMLTemplate(strings, values, this);
}
/**
 * Method twin of componentPartial — stamps owner = this.
 * @param {TemplateStringsArray} strings - Static pieces of the template.
 * @param {...*} values - Interpolated values.
 * @returns {ComponentPartialTemplate} The partial template, stamped with this owner.
 */
export function templatePartial(strings, ...values) {
	return new ComponentPartialTemplate(strings, values, this);
}
const LIGHT_ROW_INSTANCES = new WeakMap();
/** @type {WeakMap<Element, {spots:Array, prevExprs:Array, unsubs:Array, host:*, item:*, itemIndex:number, recipe:*, listSpot:*}>} */
export const PARTIAL_ROW_INSTANCES = new WeakMap();
function visitLiftedRecipes(recipe, visit, values) {
	const plans = recipe?.spotPlans;
	if (!plans) {
		return;
	}
	const planCount = plans.length;
	for (let planIndex = 0; planIndex < planCount; planIndex++) {
		const plan = plans[planIndex];
		if (plan.type !== SPOT_TYPE.PRESENCE || !plan.recipe) {
			continue;
		}
		visit(plan.recipe, values);
		visitLiftedRecipes(plan.recipe, visit, values);
	}
}
function assertLightRecipe(recipe, values) {
	const valuesLength = values.length;
	for (let valueIndex = 0; valueIndex < valuesLength; valueIndex++) {
		const value = values[valueIndex];
		if ((isFunction(value) && !isWebComponentClass(value)) || isBindingType(value)) {
			throw new TypeError('componentHTML expressions must be plain values — compute inline (`${item.x * 2}`), not `${() => …}` or a binding. For tooltip=/@events use componentPartial.');
		}
	}
	if ((recipe?.refPlans?.length) || (recipe?.dataBindPlans?.length) || (recipe?.subeventPlans?.length)) {
		throw new TypeError('componentHTML does not support #refs, two-way bindings, or behaviors — use componentPartial for tooltip=/@events or a component class row.');
	}
}
function assertLightTemplate(recipe, values) {
	assertLightRecipe(recipe, values);
	visitLiftedRecipes(recipe, assertLightRecipe, values);
}
function assertPartialRecipe(recipe, values) {
	if (recipe?.refPlans?.length) {
		throw new TypeError('componentPartial does not support #refs — use a component class row.');
	}
	if (recipe?.dataBindPlans?.length) {
		throw new TypeError('componentPartial does not support two-way bindings — use a component class row.');
	}
	/*
	 * Registered behaviors (tooltip=, animate-on-scroll=, …) install when
	 * the row materializes. #refs and two-way still need a component class.
	 */
	const spotPlans = recipe?.spotPlans;
	if (!spotPlans) {
		return;
	}
	const spotCount = spotPlans.length;
	for (let spotIndex = 0; spotIndex < spotCount; spotIndex++) {
		const plan = spotPlans[spotIndex];
		if (plan.type === SPOT_TYPE.MULTI_ATTR || plan.type === SPOT_TYPE.CLASS_LIST) {
			continue;
		}
		const value = values[plan.slotIndex];
		if (plan.type === SPOT_TYPE.EVENT) {
			if (value != null && !isFunction(value)) {
				throw new TypeError('componentPartial @event handlers must be functions (host method refs).');
			}
			continue;
		}
		if ((isFunction(value) && !isWebComponentClass(value)) || isBindingType(value)) {
			throw new TypeError('componentPartial non-event expressions must be plain values — no `${() => …}` or bindings.');
		}
	}
}
function assertPartialTemplate(recipe, values) {
	assertPartialRecipe(recipe, values);
	visitLiftedRecipes(recipe, assertPartialRecipe, values);
}
function resolveLightFragment(strings, values, component, assertFn) {
	const recipe = getRecipe(strings);
	assertFn(recipe, values);
	const fragment = recipe.fragment.cloneNode(true);
	const spotPlans = recipe.spotPlans;
	const spots = [];
	const resolvedNodes = resolveRecipeNodes(fragment, recipe.resolveTargets);
	const spotResolved = new Array(spotPlans.length);
	const spotPlansLength = spotPlans.length;
	for (let spotIndex = 0; spotIndex < spotPlansLength; spotIndex++) {
		spotResolved[spotIndex] = resolvedSpotTarget(spotPlans[spotIndex], resolvedNodes);
	}
	for (let spotIndex = 0; spotIndex < spotPlansLength; spotIndex++) {
		const spot = installSpotFromPlan(spotPlans[spotIndex], spotResolved[spotIndex], values, component);
		if (spot) {
			spots.push(spot);
		}
	}
	if (fragment.children.length !== 1) {
		const rootMode = presenceRootMode(recipe);
		if (rootMode) {
			throw new SyntaxError(`?${rootMode} cannot be used on the root element of a list row or partial. Put it on a child element.`);
		}
		throw new TypeError('componentHTML/componentPartial must have exactly one root element.');
	}
	return {
		recipe,
		root: fragment.firstElementChild,
		spots,
		resolvedNodes,
	};
}
function instantiateLightRow(lightTemplate) {
	const values = lightTemplate.values;
	const built = resolveLightFragment(lightTemplate.strings, values, null, assertLightTemplate);
	LIGHT_ROW_INSTANCES.set(built.root, {
		spots: built.spots,
		prevExprs: values.slice(),
		recipe: built.recipe,
	});
	if (lightRowHasPresence(built.spots)) {
		built.root[TEMPLATE_CLEANUP] = cleanupLightRow;
	}
	return built.root;
}
function patchLightRow(element, lightTemplate) {
	const instance = LIGHT_ROW_INSTANCES.get(element);
	if (!instance) {
		return element;
	}
	/*
	 * strings↔recipe is 1:1 via getRecipe's WeakMap. A different literal
	 * must replace, not patch spots built from the previous recipe.
	 */
	if (getRecipe(lightTemplate.strings) !== instance.recipe) {
		cleanupTemplateNode(element);
		const replacement = instantiateLightRow(lightTemplate);
		element.replaceWith(replacement);
		return replacement;
	}
	updateTemplateSpots(instance, lightTemplate.values, null);
	return element;
}
function cleanupPartialRow(node) {
	const instance = PARTIAL_ROW_INSTANCES.get(node);
	if (!instance) {
		return;
	}
	if (instance.unsubs) {
		const unsubs = instance.unsubs;
		const unsubCount = unsubs.length;
		for (let unsubIndex = 0; unsubIndex < unsubCount; unsubIndex++) {
			const entry = unsubs[unsubIndex];
			if (entry && isFunction(entry.unsubscribe)) {
				entry.unsubscribe();
			}
		}
	}
	cleanupSpots(instance.spots);
	PARTIAL_ROW_INSTANCES.delete(node);
}
function lightRowHasPresence(spots) {
	const spotCount = spots.length;
	for (let spotIndex = 0; spotIndex < spotCount; spotIndex++) {
		if (spots[spotIndex]?.type === SPOT_TYPE.PRESENCE) {
			return true;
		}
	}
	return false;
}
function cleanupLightRow(node) {
	const instance = LIGHT_ROW_INSTANCES.get(node);
	if (!instance) {
		return;
	}
	LIGHT_ROW_INSTANCES.delete(node);
	cleanupSpots(instance.spots);
}
function installPartialBehaviors(recipe, resolvedNodes, host, unsubs) {
	const subeventPlans = recipe.subeventPlans;
	if (!subeventPlans || !subeventPlans.length) {
		return;
	}
	const subeventCount = subeventPlans.length;
	for (let subeventIndex = 0; subeventIndex < subeventCount; subeventIndex++) {
		const plan = subeventPlans[subeventIndex];
		const element = resolvedNodes[plan.nodeSlot];
		if (!element) {
			continue;
		}
		const behavior = getBehavior(plan.attrName);
		if (behavior?.install) {
			behavior.install(element, plan.value, host);
			if (behavior.uninstall) {
				unsubs.push(new BehaviorTeardown(behavior, element));
			}
		}
	}
}
function instantiatePartialRow(partialTemplate, component, item, itemIndex, listSpot) {
	const host = partialTemplate.owner || component;
	if (!host) {
		throw new TypeError('componentPartial requires a host component at list materialize (use this.partial or a list on a component).');
	}
	const values = partialTemplate.values;
	const built = resolveLightFragment(partialTemplate.strings, values, host, assertPartialTemplate);
	const unsubs = [];
	installPartialBehaviors(built.recipe, built.resolvedNodes, host, unsubs);
	stampPartialRoots(built.spots, built.root);
	const instance = {
		spots: built.spots,
		prevExprs: values.slice(),
		unsubs,
		host,
		item,
		itemIndex: itemIndex ?? 0,
		recipe: built.recipe,
		listSpot: listSpot ?? null,
	};
	PARTIAL_ROW_INSTANCES.set(built.root, instance);
	built.root[TEMPLATE_CLEANUP] = cleanupPartialRow;
	return built.root;
}
function patchPartialRow(element, partialTemplate, component, item, itemIndex, listSpot) {
	const instance = PARTIAL_ROW_INSTANCES.get(element);
	if (!instance) {
		return element;
	}
	const nextListSpot = listSpot ?? instance.listSpot;
	/*
	 * strings↔recipe is 1:1 via getRecipe's WeakMap. A different literal
	 * must replace, not patch spots built from the previous recipe. Build
	 * the replacement FROM the already-computed bag — do not re-invoke
	 * the row fn.
	 */
	if (getRecipe(partialTemplate.strings) !== instance.recipe) {
		const nextItemIndex = itemIndex ?? instance.itemIndex;
		cleanupTemplateNode(element);
		const replacement = instantiatePartialRow(
			partialTemplate,
			component,
			item,
			nextItemIndex,
			nextListSpot
		);
		element.replaceWith(replacement);
		return replacement;
	}
	const host = partialTemplate.owner || component || instance.host;
	updateTemplateSpots(instance, partialTemplate.values, host);
	instance.item = item;
	instance.itemIndex = itemIndex ?? instance.itemIndex;
	instance.host = host;
	return element;
}
function resolveRenderKind(renderFn) {
	if (isString(renderFn)) {
		return 'tag';
	}
	if (Partial.is(renderFn)) {
		return 'partial';
	}
	if (isCustomElementConstructor(renderFn)) {
		return 'class';
	}
	return 'fn';
}
/**
 * Invoke a list row renderer. `'fn'` uses host as `this` (bare method ref).
 * `'partial'` is a shared Partial — same host-as-this, via Partial.render.
 * @param {*} renderFn - LiveList.renderFn (function or Partial).
 * @param {string} kind - resolveRenderKind result (`fn` | `partial`).
 * @param {object|null|undefined} component - List host.
 * @param {*} item - Current row item.
 * @param {number} [itemIndex] - Absolute row index when known.
 * @returns {*} - Row bag, Element, or HTML string.
 */
function invokeListRenderFn(renderFn, kind, component, item, itemIndex) {
	if (kind === 'partial') {
		return renderFn.render(item, component, itemIndex);
	}
	/*
	 * A `'fn'` row renderer is called with the owning component as `this`, so a
	 * bare method ref (`this.txRow`) reads component state/helpers — same
	 * semantics as a bare-method-ref content spot. `.call(undefined, …)` when
	 * the list has no connected spot yet is just a plain call.
	 */
	return renderFn.call(component, item, itemIndex);
}
/**
 * Owner flags for one component row. `.call` is required: `rowState` is an
 * owner method ref and must run as that owner. Null when the list has no
 * `rowState` or the return is not a plain object.
 * @param {Function|null|undefined} rowState - Owner method ref.
 * @param {object|null|undefined} component - List owner.
 * @param {*} item - Source item. Never written.
 * @param {number} sourceIndex - Absolute source index.
 * @returns {object|null} Flags to merge, or null.
 */
function readRowFlags(rowState, component, item, sourceIndex) {
	if (!isFunction(rowState) || !component) {
		return null;
	}
	const flags = rowState.call(component, item, sourceIndex);
	if (!isPlainObject(flags)) {
		return null;
	}
	return flags;
}
/**
 * A new object only when flags exist, so the source item is never written
 * and a list without `rowState` keeps the item reference it already passed.
 * @param {*} item - Source item.
 * @param {object|null} flags - Owner flags.
 * @returns {*} State passed to the row.
 */
function stateWithRowFlags(item, flags) {
	if (!flags) {
		return item;
	}
	if (!isObject(item) || isElement(item)) {
		return flags;
	}
	return {
		...item,
		...flags,
	};
}
/**
 * Absolute source index. A filtered mount reads `sourceIndices`.
 * An unfiltered window adds `keyIndexOffset`.
 * @param {LiveList|null|undefined} itemList - Row list.
 * @param {number} itemIndex - Index the diff loop holds.
 * @returns {number} Source index for `rowState`.
 */
function sourceIndexFor(itemList, itemIndex) {
	if (!itemList || !isFunction(itemList.sourceIndexFor)) {
		return itemIndex;
	}
	return itemList.sourceIndexFor(itemIndex);
}
/**
 * True when the last window cut already had this key. A deep write to a
 * kept row outside the mount has nothing to paint, and a row outside the
 * mount that leaves the keep-test changes the view. A row that just passed
 * the keep-test is absent from that cut.
 * @param {object|null|undefined} controller - The list's virtual controller.
 * @param {*} itemKey - The row key.
 * @returns {boolean} Whether the last cut contained the key.
 */
function rowStillInView(controller, itemKey) {
	if (!controller) {
		return false;
	}
	if (controller.layoutKeys) {
		return controller.layoutKeys.has(itemKey);
	}
	const viewKeys = controller.viewKeys;
	if (!viewKeys) {
		return false;
	}
	return viewKeys.includes(itemKey);
}
/**
 * Mounted slot for an absolute source index. A filtered mount and a
 * sparse pin record `sourceIndices`. An unfiltered window is
 * `keyIndexOffset` plus the slot.
 * @param {LiveList|null|undefined} itemList - Row list.
 * @param {number} sourceIndex - Absolute source index.
 * @returns {number} Relative index, or -1 when that row is not in the mount.
 */
function relativeForSource(itemList, sourceIndex) {
	const indices = itemList?.sourceIndices;
	if (indices) {
		return indices.indexOf(sourceIndex);
	}
	const offset = itemList?.keyIndexOffset || 0;
	return sourceIndex - offset;
}
/**
 * Merges owner flags after the item patch so a source key cannot clobber them.
 * No-op without `rowState`. Light rows are not touched here.
 * @param {Element} element - Mounted component row.
 * @param {*} item - Source item.
 * @param {LiveList} itemList - Row list.
 * @param {number} itemIndex - Index the diff loop holds.
 * @param {object|null|undefined} component - List owner.
 * @returns {void} Nothing.
 */
function applyRowFlags(element, item, itemList, itemIndex, component) {
	const rowState = itemList?.spot?.rowState;
	if (!isFunction(rowState) || !isFunction(element?.assignState)) {
		return;
	}
	const flags = readRowFlags(rowState, component, item, sourceIndexFor(itemList, itemIndex));
	if (!flags) {
		return;
	}
	element.assignState(flags);
}
/**
 * Item the row renderer reads. A copy only when flags exist, so handler
 * identity stays on the source object. No `rowState` keeps that reference.
 * @param {*} item - Source item. Never written.
 * @param {object|null|undefined} component - List owner.
 * @param {object|null|undefined} listSpot - Installed list spot.
 * @param {number} sourceIndex - Absolute source index.
 * @returns {*} Source item, or a copy carrying owner flags.
 */
function rowView(item, component, listSpot, sourceIndex) {
	if (!isFunction(listSpot?.rowState)) {
		return item;
	}
	return stateWithRowFlags(item, readRowFlags(listSpot.rowState, component, item, sourceIndex));
}
/**
 * Component-row state. Partial and light rows use `rowView` at the renderer
 * and still store the source item.
 * @param {*} item - Source item.
 * @param {object|null|undefined} component - List owner.
 * @param {number} itemIndex - Diff-loop index.
 * @param {object|null|undefined} listSpot - Installed list spot.
 * @returns {*} Item, or a copy carrying owner flags.
 */
function componentRowItem(item, component, itemIndex, listSpot) {
	const sourceIndex = sourceIndexFor(listSpot?.liveList, itemIndex);
	return rowView(item, component, listSpot, sourceIndex);
}
function createListElementByKind(kind, renderFn, item, component, itemIndex, listSpot) {
	if (kind === 'tag') {
		const element = document.createElement(renderFn);
		element.state = componentRowItem(item, component, itemIndex, listSpot);
		return element;
	}
	if (kind === 'class') {
		/*
		 * `renderFn` is the caller-supplied list constructor (the `each()` render
		 * arg) — a dynamic class whose lowercase binding name we don't control.
		 */
		// eslint-disable-next-line new-cap
		return new renderFn(componentRowItem(item, component, itemIndex, listSpot));
	}
	/*
	 * The renderer reads the copy. The partial instance stores the source
	 * item so a click still resolves by identity against the caller's array.
	 */
	const view = componentRowItem(item, component, itemIndex, listSpot);
	return createRenderableElement(
		invokeListRenderFn(renderFn, kind, component, view, itemIndex),
		component,
		item,
		itemIndex,
		listSpot
	);
}
function liveListItemKey(item, index) {
	return index;
}
export class LiveList {
	items = [];
	renderFn;
	keyFn;
	/** Absolute index base for keyFn (virtual window start); 0 for full lists. */
	keyIndexOffset = 0;
	/** Raw source indexes for a filtered mount, or view indexes for an unfiltered sparse pin. */
	sourceIndices = null;
	/**
	 * Absolute source index for a diff-loop index. A filtered mount and a
	 * sparse pin read `sourceIndices`. An unfiltered window adds
	 * `keyIndexOffset`.
	 * @param {number} relativeIndex - Index into `this.items`.
	 * @returns {number} Source index.
	 */
	sourceIndexFor(relativeIndex) {
		const indices = this.sourceIndices;
		if (indices && relativeIndex >= 0 && relativeIndex < indices.length) {
			return indices[relativeIndex];
		}
		return this.keyIndexOffset + relativeIndex;
	}
	kind = null;
	spot = null;
	/*
	 * false while `items` is shared by reference with the each() caller's
	 * array — the first imperative mutation (splice and its wrappers) takes a
	 * private copy. Keeps the refresh hot path allocation-free without ever
	 * mutating a caller-owned array.
	 */
	ownsItems = true;
	constructor(renderFn, keyFn = liveListItemKey) {
		this.renderFn = renderFn;
		this.keyFn = keyFn;
		this.kind = resolveRenderKind(renderFn);
	}
	get length() {
		return this.items.length;
	}
	static isLiveList(source) {
		return source instanceof LiveList;
	}
	connectSpot(spot) {
		this.spot = spot;
	}
	disconnectSpot() {
		this.spot = null;
	}
	createElement(item, itemIndex = 0) {
		return createListElementByKind(this.kind, this.renderFn, item, this.spot?.component, itemIndex, this.spot);
	}
	/**
	 * Key for the row at its absolute index (keyIndexOffset plus the relative index, or sourceIndices).
	 * @returns {*} The keyFn result.
	 */
	resolveKey(item, relativeIndex) {
		const indices = this.sourceIndices;
		if (indices && relativeIndex >= 0 && relativeIndex < indices.length) {
			return this.keyFn(item, indices[relativeIndex]);
		}
		return this.keyFn(item, this.keyIndexOffset + relativeIndex);
	}
	splice(start, deleteCount = 0, ...newItems) {
		if (this.spot?.virtual) {
			throw new TypeError('virtual list does not support imperative splice/push/pop/shift/unshift — mutate the bound state array and let list() re-diff');
		}
		if (!this.ownsItems) {
			this.items = this.items.slice();
			this.ownsItems = true;
		}
		const currentLength = this.items.length;
		const normalStart = start < 0 ? Math.max(0, currentLength + start) : Math.min(start, currentLength);
		const refItem = this.items[normalStart + deleteCount];
		const refKey = refItem === undefined ? null : this.resolveKey(refItem, normalStart + deleteCount);
		const refElement = this.spot && refKey !== null ? (this.spot.keyMap?.get(refKey) ?? null) : null;
		if (this.spot) {
			for (let deleteIndex = normalStart; deleteIndex < normalStart + deleteCount && deleteIndex < currentLength; deleteIndex++) {
				const itemKey = this.resolveKey(this.items[deleteIndex], deleteIndex);
				const element = this.spot.keyMap?.get(itemKey);
				cleanupTemplateNode(element);
				element?.remove();
				this.spot.keyMap?.delete(itemKey);
				this.spot.prevItemMap?.delete(itemKey);
			}
		}
		this.items.splice(normalStart, deleteCount, ...newItems);
		if (newItems.length && this.spot) {
			const fragment = document.createDocumentFragment();
			this.spot.keyMap ??= new Map();
			this.spot.prevItemMap ??= new Map();
			const newItemsLength = newItems.length;
			for (let insertIndex = 0; insertIndex < newItemsLength; insertIndex++) {
				const newItem = newItems[insertIndex];
				const itemKey = this.resolveKey(newItem, normalStart + insertIndex);
				const element = this.createElement(newItem, normalStart + insertIndex);
				this.spot.keyMap.set(itemKey, element);
				this.spot.prevItemMap.set(itemKey, newItem);
				fragment.append(element);
			}
			const container = this.spot.anchored ? this.spot.startComment.parentNode : this.spot.element;
			const tail = this.spot.anchored ? this.spot.endComment : null;
			container.insertBefore(fragment, refElement ?? tail);
			/*
			 * Imperative row insert (splice / push / unshift) — straight to the DOM,
			 * with neither patchSpot nor a render pass around it, so the resolver has
			 * no other chance to see these rows. Without this a pushed row that uses a
			 * not-yet-imported tag renders inert.
			 */
			scanSpotParent(this.spot);
		}
		return this;
	}
	push(...items) {
		return this.splice(this.items.length, 0, ...items);
	}
	unshift(...items) {
		return this.splice(0, 0, ...items);
	}
	pop() {
		return this.items.length ? this.splice(this.items.length - 1, 1) : this;
	}
	shift() {
		return this.items.length ? this.splice(0, 1) : this;
	}
	[Symbol.iterator]() {
		return this.items[Symbol.iterator]();
	}
}
function defaultEachKeyFn(item, index) {
	return index;
}
/**
 * Imperative / static keyed list. 3rd arg is keyFn or options `{ keyFn }`.
 * `virtual` is rejected — `${each(…)}` installs a StaticSpot with no refresh loop.
 * @returns {LiveList} The list, sharing the caller's array until the first splice.
 */
export function each(items, renderFn, keyFnOrOpts) {
	const options = resolveListOptions(keyFnOrOpts, defaultEachKeyFn, {
		allowVirtual: false,
	});
	const listItem = new LiveList(renderFn, options.keyFn);
	if (Array.isArray(items) && items.length) {
		/*
		 * Share by reference, copy on first mutation. ListSpot.refresh mints a
		 * LiveList per patch (hot), and its view array is either a fresh
		 * buildListView product or the raw state array patchList only reads —
		 * an eager defensive slice per refresh bought nothing. The splice()
		 * gate takes the private copy the moment an imperative mutation
		 * arrives, so a caller's array is never mutated through the LiveList.
		 */
		listItem.items = items;
		listItem.ownsItems = false;
	}
	return listItem;
}
function defaultListKeyFn(item, index) {
	return item?.key ?? item?.id ?? index;
}
/**
 * State-bound keyed list. 3rd arg is keyFn or options `{ keyFn?, virtual?, rowState?, motion? }`.
 * Options are install-frozen on ListSpot (updateSpot only swaps expr).
 * `rowState(item, index)` is called as the owner. Its return merges into
 * component rows at creation and on `reapplyRowState`. Partial and light
 * rows read a copy and keep the source item for handler identity. The
 * source item is never written.
 * @returns {ListBinding} The state-bound list.
 */
export function list(key, renderFn, keyFnOrOpts) {
	const options = resolveListOptions(keyFnOrOpts, defaultListKeyFn);
	return new ListBinding(key, renderFn, {
		keyFn: options.keyFn,
		filterFn: null,
		virtual: options.virtual,
		rowState: options.rowState,
		motion: options.motion,
	});
}
/**
 * `filter(stateKey, ChildClass, test, keyFnOrOpts?)` — `list()` plus a predicate.
 * 3rd arg is the keep-test only (function or flag name); options are 4th.
 * The keep-test runs as the list owner, same as a row renderer and rowState.
 * @returns {ListBinding} The filtered list.
 */
export function filter(key, renderFn, test, keyFnOrOpts) {
	if (isPlainObject(test)) {
		throw new TypeError('filter(key, renderFn, test, options?) — 3rd arg is the keep-test (function or flag name); pass options as the 4th argument.');
	}
	const options = resolveListOptions(keyFnOrOpts, defaultListKeyFn);
	return new ListBinding(key, renderFn, {
		keyFn: options.keyFn,
		filterFn: resolveListFilter(test),
		virtual: options.virtual,
		rowState: options.rowState,
		motion: options.motion,
	});
}
/*
 * `bind.list` — typed LIST variant of the bind family. Wired here, where the
 * list machinery lives, onto the shared `bind` callable (no import circular).
 */
bind.list = list;
/**
 * Longest increasing subsequence over `sources` (each entry is a reused
 * element's OLD dom-order index, or -1 for a freshly created element). Returns
 * the Set of array indices that form the LIS — those elements are already in
 * correct relative order and need NO dom move. O(n log n). This is the core
 * that turns a 2-item swap from O(n) insertBefore calls into O(1) moves.
 * @returns {Set<number>} Indices already in relative order. Those rows are not moved.
 */
function lisIndexSet(sources) {
	const sourceCount = sources.length;
	const predecessor = new Array(sourceCount);
	const tails = [];
	for (let sourceIndex = 0; sourceIndex < sourceCount; sourceIndex++) {
		const value = sources[sourceIndex];
		if (value < 0) {
			continue;
		}
		let low = 0;
		let high = tails.length;
		while (low < high) {
			const mid = (low + high) >> 1;
			if (sources[tails[mid]] < value) {
				low = mid + 1;
			} else {
				high = mid;
			}
		}
		predecessor[sourceIndex] = low > 0 ? tails[low - 1] : -1;
		if (low === tails.length) {
			tails.push(sourceIndex);
		} else {
			tails[low] = sourceIndex;
		}
	}
	const stable = new Set();
	let walk = tails.length ? tails[tails.length - 1] : -1;
	while (walk >= 0) {
		stable.add(walk);
		walk = predecessor[walk];
	}
	return stable;
}
/**
 * Patch a retained element to `item` in place — the per-element update used by the
 * keyed diff. Light rows re-run their row fn and repatch retained spots; components
 * take `assignState`; anything else is replaced (returns the replacement so the
 * caller refreshes its key map).
 * @returns {Element} The element now showing the item.
 */
function updateReusedElement(element, item, itemList, itemIndex = 0, sourceIndex) {
	const component = itemList.spot?.component;
	const listSpot = itemList.spot;
	/*
	 * Patch passes a window index. A deep write already holds the source
	 * index, and adding `keyIndexOffset` again would paint the wrong row.
	 */
	const resolvedSource = sourceIndex === undefined ? sourceIndexFor(itemList, itemIndex) : sourceIndex;
	const view = rowView(item, component, listSpot, resolvedSource);
	/*
	 * Exclusive branches — a partial root must not fall through to light patch
	 * or re-instantiate (double EventSpot / tooltip install). The renderer
	 * reads the copy. `patchPartialRow` stores the source item.
	 */
	if (PARTIAL_ROW_INSTANCES.has(element)) {
		const bag = invokeListRenderFn(itemList.renderFn, itemList.kind, component, view, itemIndex);
		if (ComponentPartialTemplate.is(bag)) {
			return patchPartialRow(element, bag, component, item, itemIndex, itemList.spot);
		}
		const partialReplacement = itemList.createElement(item, itemIndex);
		cleanupTemplateNode(element);
		element.replaceWith(partialReplacement);
		return partialReplacement;
	}
	if (LIGHT_ROW_INSTANCES.has(element)) {
		const lightBag = invokeListRenderFn(itemList.renderFn, itemList.kind, component, view, itemIndex);
		if (ComponentHTMLTemplate.is(lightBag)) {
			return patchLightRow(element, lightBag);
		}
		// A row fn may answer a partial for the same key, as a text run that becomes a token does.
		const lightReplacement = itemList.createElement(item, itemIndex);
		cleanupTemplateNode(element);
		element.replaceWith(lightReplacement);
		return lightReplacement;
	}
	if (isFunction(element.assignState)) {
		element.assignState(item);
		applyRowFlags(element, item, itemList, itemIndex, component);
		return element;
	}
	const replacement = itemList.createElement(item, itemIndex);
	cleanupTemplateNode(element);
	element.replaceWith(replacement);
	return replacement;
}
/**
 * Keep one element for an item. A changed item re-renders. The same item still
 * refreshes a partial row's stored index, which the renderer reads.
 * @param {Element} element - The row already in the list.
 * @param {*} item - The item it should show.
 * @param {object} itemList - The live list.
 * @param {number} itemIndex - Index in this patch.
 * @param {*} previousItem - The item the row was showing.
 * @returns {Element} The element now in the key map.
 */
function reuseRowElement(element, item, itemList, itemIndex, previousItem) {
	if (item !== previousItem) {
		return updateReusedElement(element, item, itemList, itemIndex);
	}
	if (PARTIAL_ROW_INSTANCES.has(element)) {
		const partialMeta = PARTIAL_ROW_INSTANCES.get(element);
		partialMeta.item = item;
		partialMeta.itemIndex = itemIndex;
	}
	return element;
}
/**
 * True when `items` produces exactly the existing keys in the existing DOM order
 * (a Map's insertion order == its DOM order here). Caller guarantees equal counts.
 * The cheap gate for patchList's no-structural-change fast path; each key is
 * computed once (the general path would too), so a hit pays no extra keyFn work.
 * @returns {boolean} True when the keys match the current DOM order.
 */
function sameKeyOrder(items, itemList, oldMap) {
	const keyIterator = oldMap.keys();
	const itemsLength = items.length;
	for (let index = 0; index < itemsLength; index++) {
		if (itemList.resolveKey(items[index], index) !== keyIterator.next().value) {
			return false;
		}
	}
	return true;
}
export function patchList(spot, itemList) {
	if (spot.liveList && spot.liveList !== itemList && spot.liveList.disconnectSpot) {
		spot.liveList.disconnectSpot();
	}
	if (itemList.connectSpot) {
		itemList.connectSpot(spot);
	}
	spot.liveList = itemList;
	const { items } = itemList;
	/*
	 * Container + tail boundary. Tier-1 / wrapper: the element itself, append at
	 * its end (tail = null). Anchored partial: the parent shared with statics,
	 * inserting before the end comment so the list stays inside its range.
	 */
	const anchor = spot.anchored ? spot.startComment.parentNode : spot.element;
	const tail = spot.anchored ? spot.endComment : null;
	const oldMap = spot.keyMap ?? new Map();
	const prevItemMap = spot.prevItemMap ?? new Map();
	const newMap = new Map();
	const itemCount = items.length;
	const motion = spot.motion?.capturing ? spot.motion : null;
	/**
	 * Fast path — first mount (no existing keyed children): straight append, one
	 * fragment for the multi-item case. A row still playing its outro is absent
	 * from the key map; appending would mint a second element for a key that
	 * can still be reclaimed.
	 */
	const outroPending = Boolean(motion && motion.leaving.size > 0);
	if (oldMap.size === 0 && !outroPending) {
		const fragment = itemCount > 1 ? document.createDocumentFragment() : null;
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
			const item = items[itemIndex];
			const key = itemList.resolveKey(item, itemIndex);
			const element = itemList.createElement(item, itemIndex);
			newMap.set(key, element);
			prevItemMap.set(key, item);
			if (fragment) {
				fragment.append(element);
			} else {
				anchor.insertBefore(element, tail);
			}
		}
		if (fragment) {
			anchor.insertBefore(fragment, tail);
		}
		spot.keyMap = newMap;
		spot.prevItemMap = prevItemMap;
		return;
	}
	/*
	 * Fast path — no structural change: identical key set in identical order (the
	 * common update / in-place-mutation case). Skips the whole reorder apparatus
	 * (oldOrder map, sources / elements / staleEntries arrays, LIS) and patches each
	 * retained element in place — strictly fewer ops, same DOM work (only changed
	 * rows touch the DOM). Any add / remove / move breaks sameKeyOrder and falls
	 * through to the general keyed diff. oldMap stays the keyMap (Map.set on an
	 * existing key keeps insertion / DOM order, so a replaced element just updates
	 * its slot). Strictly fewer ops than the general path; the saving is noise at
	 * small N but grows with N (measured: +0.5ms @5k, +0.9ms @10k on the pure-
	 * bookkeeping signal), and `sameKeyOrder` bails on the first mismatch so a
	 * reorder / add / remove pays ~nothing before falling through.
	 */
	if (itemCount === oldMap.size && sameKeyOrder(items, itemList, oldMap)) {
		const keyIterator = oldMap.keys();
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
			const item = items[itemIndex];
			const key = keyIterator.next().value;
			const reused = reuseRowElement(oldMap.get(key), item, itemList, itemIndex, prevItemMap.get(key));
			oldMap.set(key, reused);
			prevItemMap.set(key, item);
		}
		spot.keyMap = oldMap;
		spot.prevItemMap = prevItemMap;
		return;
	}
	// @engram i0://engram/atom/hjym2yugsgbnuxgfbwv6ue4uv5 — why bulk removal replaced per-row remove() and what must still run per row
	/*
	 * Fast path — full clear: every existing row goes. Per-row `remove()` made
	 * the browser pay one mutation + style-invalidation pass PER ROW for what is
	 * a single logical operation — at 300 rows that was nearly the entire clear
	 * cost. One bulk removal (replaceChildren on a wrapper spot, which owns all
	 * of its element's children by construction; range.deleteContents between
	 * the comment anchors) collapses it to a single pass. Per-row teardown
	 * bookkeeping (cleanupTemplateNode) still runs for every removed element,
	 * and removal from the tree still fires each row's disconnectedCallback.
	 */
	if (itemCount === 0) {
		if (motion) {
			/*
			 * Dropped rows have to stay connected until the outro finishes.
			 * One bulk removal would take them out of the document first.
			 */
			const clearing = [...oldMap.entries()];
			const clearingCount = clearing.length;
			for (let clearingIndex = 0; clearingIndex < clearingCount; clearingIndex++) {
				const clearingKey = clearing[clearingIndex][0];
				const clearingElement = clearing[clearingIndex][1];
				if (!motion.leave(clearingKey, clearingElement, prevItemMap.get(clearingKey))) {
					cleanupTemplateNode(clearingElement);
					clearingElement.remove();
				}
			}
			oldMap.clear();
			prevItemMap.clear();
			spot.keyMap = oldMap;
			spot.prevItemMap = prevItemMap;
			return;
		}
		/*
		 * Rows already playing an outro are not in the key map, but they are
		 * still in the container. The bulk removal drops them while their
		 * records and cap timer stay, and a later reclaim would move a detached node.
		 */
		spot.motion?.finishAll();
		oldMap.forEach(cleanupTemplateNode);
		if (spot.anchored) {
			const rowRange = document.createRange();
			rowRange.setStartAfter(spot.startComment);
			rowRange.setEndBefore(spot.endComment);
			rowRange.deleteContents();
		} else {
			anchor.replaceChildren();
		}
		oldMap.clear();
		prevItemMap.clear();
		spot.keyMap = oldMap;
		spot.prevItemMap = prevItemMap;
		return;
	}
	/*
	 * Snapshot old dom order (Map insertion order == dom order) so each reused
	 * element carries its previous index for the LIS.
	 */
	const oldKeys = [...oldMap.keys()];
	const oldOrder = new Map();
	const oldKeysLength = oldKeys.length;
	for (let oldIndex = 0; oldIndex < oldKeysLength; oldIndex++) {
		oldOrder.set(oldKeys[oldIndex], oldIndex);
	}
	/*
	 * Phase 1 — resolve every new item to an element (reuse / update-in-place /
	 * create), recording each reused element's old index. `reordered` stays
	 * false for a pure in-order update or a tail trim, letting phase 2 bail.
	 */
	const elements = new Array(itemCount);
	const sources = new Array(itemCount);
	let reordered = false;
	let highestOldSeen = -1;
	for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
		const item = items[itemIndex];
		const key = itemList.resolveKey(item, itemIndex);
		let element = oldMap.get(key);
		if (element) {
			oldMap.delete(key);
			element = reuseRowElement(element, item, itemList, itemIndex, prevItemMap.get(key));
			const source = oldOrder.get(key);
			sources[itemIndex] = source;
			if (source < highestOldSeen) {
				reordered = true;
			} else {
				highestOldSeen = source;
			}
		} else {
			const reclaimed = motion ? motion.reclaim(key) : null;
			if (reclaimed) {
				element = reuseRowElement(reclaimed.element, item, itemList, itemIndex, reclaimed.item);
				/*
				 * -2: connected, and outside the LIS. lisIndexSet skips every
				 * negative source, so phase 2's non-stable branch moveBefore's
				 * it. -1 stays the detached insertBefore path.
				 */
				sources[itemIndex] = -2;
				reordered = true;
			} else {
				element = itemList.createElement(item, itemIndex);
				sources[itemIndex] = -1;
				reordered = true;
			}
		}
		elements[itemIndex] = element;
		newMap.set(key, element);
		prevItemMap.set(key, item);
	}
	// Remove the old elements that were not reused.
	const staleEntries = [...oldMap.entries()];
	const staleEntriesLength = staleEntries.length;
	for (let staleIndex = 0; staleIndex < staleEntriesLength; staleIndex++) {
		const staleKey = staleEntries[staleIndex][0];
		const staleElement = staleEntries[staleIndex][1];
		const staleItem = prevItemMap.get(staleKey);
		if (motion?.leave(staleKey, staleElement, staleItem)) {
			prevItemMap.delete(staleKey);
			continue;
		}
		cleanupTemplateNode(staleElement);
		staleElement.remove();
		prevItemMap.delete(staleKey);
	}
	/**
	 * Phase 2 — minimal-move positioning, walking backwards so each element's
	 * final next-sibling is already placed. Elements inside the LIS of `sources`
	 * keep their slot; only reordered or new elements are inserted.
	 */
	if (reordered) {
		const stable = lisIndexSet(sources);
		/*
		 * Atomic, state-preserving reorder for RETAINED rows: moveBefore relocates
		 * a still-connected element WITHOUT firing disconnect/connect, so the row
		 * keeps its lifecycle phase, reactive subscriptions, focus and in-flight
		 * animations across the move. A plain insertBefore on a connected node
		 * tears it down and rebuilds it — every lifecycle hook (onConnect / onMount
		 * / onLive) re-fires on a simple swap. New rows (source -1) are detached, so
		 * they can ONLY insertBefore (moveBefore requires a connected node). Falls
		 * back to insertBefore when the platform lacks moveBefore or the anchor
		 * detached mid-patch (moveBefore throws on a disconnected receiver). Mirrors
		 * portal.js's movePortalChildren.
		 */
		const canMove = isFunction(anchor.moveBefore) && anchor.isConnected;
		let nextSibling = tail;
		for (let itemIndex = itemCount - 1; itemIndex >= 0; itemIndex--) {
			const element = elements[itemIndex];
			if (sources[itemIndex] === -1) {
				/*
				 * Freshly created and still detached — its `nextSibling` is null and
				 * can't signal "already placed", so always insert at the slot
				 * (covers append-at-end, where the target nextSibling is also null).
				 */
				anchor.insertBefore(element, nextSibling);
			} else if (!stable.has(itemIndex) && element.nextSibling !== nextSibling) {
				if (canMove) {
					anchor.moveBefore(element, nextSibling);
				} else {
					anchor.insertBefore(element, nextSibling);
				}
			}
			nextSibling = element;
		}
	}
	spot.keyMap = newMap;
	spot.prevItemMap = prevItemMap;
}
/**
 * Text-position LIST patcher (wrapper/elided spots). Registered in the core's
 * CONTENT_PATCHERS table — a hoisted function declaration, so the reference
 * survives either evaluation order of the template ↔ list cycle.
 */
export function patchListKind(spot, value) {
	if (!spot.keyMap && spot.element.firstChild) {
		spot.element.textContent = '';
	}
	patchList(spot, value);
}
/**
 * Anchored mirror of patchListKind — operates on the comment-bounded range.
 */
export function patchListAnchored(spot, value) {
	/**
	 * If the range still holds leftover text/html from a prior kind, drop it
	 * before the keyed build (the wrapper path relied on `element.textContent=''`).
	 */
	if (!spot.keyMap && spot.startComment.nextSibling !== spot.endComment) {
		clearRange(spot.startComment, spot.endComment);
	}
	spot.textNode = null;
	patchList(spot, value);
}
/**
 * Resolve a list spot's bound state into the array the keyed diff renders.
 * Replaces `Array.prototype.filter` on the refresh hot path: an unfiltered
 * array passes through by reference (the LiveList shares it copy-on-write),
 * while a filter or a plain-object source is collected in a single named pass.
 * Plain objects render their values in key order — previously dropped entirely
 * (`Array.isArray(…) ? … : []`). The predicate is the documented keep-form
 * `(item, index) => boolean` and runs as the list owner, so a prototype
 * method can read that owner's state. The source index is passed so
 * flag/keyed tests stay stable, not the post-filter view index.
 * @param {*} rawItems - The bound state value (array, plain object, or other).
 * @param {(item: any, index: number) => boolean | null} filterFn - Keep-predicate, or null to keep all.
 * @param {object|null|undefined} owner - List owner. The keep-test's `this`.
 * @returns {Array} The items to hand to the keyed diff. A filtered array also carries `sourceIndices`, the raw indexes of the kept rows.
 */
function buildListView(rawItems, filterFn, owner) {
	if (Array.isArray(rawItems)) {
		if (!filterFn) {
			return rawItems;
		}
		const view = [];
		const sourceIndices = [];
		const rawItemsLength = rawItems.length;
		for (let index = 0; index < rawItemsLength; index++) {
			const item = rawItems[index];
			if (filterFn.call(owner, item, index)) {
				view.push(item);
				sourceIndices.push(index);
			}
		}
		view.sourceIndices = sourceIndices;
		return view;
	}
	if (isPlainObject(rawItems)) {
		const keys = Object.keys(rawItems);
		const view = [];
		const keysLength = keys.length;
		for (let index = 0; index < keysLength; index++) {
			const item = rawItems[keys[index]];
			if (!filterFn || filterFn.call(owner, item, index)) {
				view.push(item);
			}
		}
		return view;
	}
	return [];
}
/**
 * Copy a filtered view's raw indexes onto the live list. `relativeForSource`
 * and `sourceIndexFor` both read that one array. An unfiltered view has none.
 * @param {LiveList} live - List about to be patched.
 * @param {Array} viewItems - View from buildListView.
 * @param {Function|null} filterFn - Keep-test, when this view is filtered.
 * @returns {LiveList} The same list.
 */
function carryFilterIndices(live, viewItems, filterFn) {
	if (filterFn && viewItems.sourceIndices) {
		live.sourceIndices = viewItems.sourceIndices;
	}
	return live;
}
/**
 * Keyed list — `list(key, …)` / `filter(…)`. Owns `keyMap` (key → element)
 * and `liveList` handle. Row options (renderFn/keyFn/filterFn/virtual/motion) are
 * install-frozen from `expr` — updateSpot only swaps the binding identity.
 */
export class ListSpot extends Spot {
	constructor(element, slotIndex, spotType, expr, component, bindingKey) {
		super();
		this.kind = SPOT_KIND.LIST;
		this.type = spotType;
		this.element = element;
		this.slotIndex = slotIndex;
		this.expr = expr;
		this.component = component;
		this.bindingKey = bindingKey;
		this.bindingKeyPrefix = `${bindingKey}.`;
		/*
		 * The bound realm is callsite-constant (updateSpot swaps `expr` only for
		 * an identically-keyed binding), so resolve it ONCE at install — every
		 * refresh was re-running the store lookup + realm object build.
		 */
		if (component && isBindingType(expr)) {
			const keyRealm = realmForBinding(expr, component);
			this.realm = keyRealm.realm;
			this.realmPath = keyRealm.path;
		} else {
			this.realm = null;
			this.realmPath = null;
		}
		// Install-frozen — never re-read from this.expr after construct.
		this.renderFn = expr.renderFn;
		this.keyFn = expr.keyFn;
		this.filterFn = expr.filterFn;
		this.virtual = expr.virtual ?? null;
		this.rowState = expr.rowState ?? null;
		this.motion = expr.motion ? new ListMotion(this, expr.motion) : null;
		this.virtualController = null;
		/** Bumped on a full refresh and on resume, so a scroll cut can see that the view changed. */
		this.viewVersion = 0;
		/** Set by resume until the next index stamp. A scroll cut must not reuse across it. */
		this.resumeStale = false;
		/** Cached flag-filter view. Null for a function filter and a non-virtual list. */
		this.cachedView = null;
		/** True when the last boundView call returned the flag-filter cache. */
		this.viewFromCache = false;
		this.keyMap = null;
		this.liveList = null;
		this.prevItemMap = null;
		this.patch = null;
		// anchored partial list: patchList targets (startComment.parentNode, endComment).
		this.anchored = false;
		this.startComment = null;
		this.endComment = null;
		this.textNode = null;
		// Imperative handle: this.list(key) after mount.
		if (component && bindingKey) {
			registerListHandle(component, this);
		}
		if (this.virtual) {
			// One column sums heights into padding. Masonry packs columns and places each row.
			this.virtualController = this.virtual.layout === 'masonry' ? new MasonryVirtualController(this, this.virtual) : new ListVirtualController(this, this.virtual);
		}
	}
	/**
	 * Drain the pending paths and replay the refresh once per accumulated path. Each path may take a different branch between a full re-diff and a per-item assignState.
	 * @returns {*} The last refresh result.
	 */
	drain() {
		const paths = this.pendingPaths;
		this.pendingPaths = null;
		if (paths && paths.length > 1) {
			let lastResult;
			const pathsLength = paths.length;
			for (let pathIndex = 0; pathIndex < pathsLength; pathIndex++) {
				lastResult = this.refresh(paths[pathIndex]);
			}
			return lastResult;
		}
		return this.refresh(paths ? paths[0] : null);
	}
	/** Scroll/resize re-entry from ListVirtualController. A window move never animates. */
	requestVirtualRefresh() {
		this.refresh(null, true);
	}
	/**
	 * Record the live row heights, re-window from the cache, and record them
	 * again, all without scrolling. The caller placed the scroller from the
	 * rows mounted now, so a row the re-cut drops keeps its live height in the
	 * pad, not the estimate. The scroll-frame path stays requestVirtualRefresh,
	 * which must still correct a row that renders while the reader is moving.
	 * @returns {void}
	 */
	refreshAdoptMounted() {
		const controller = this.virtualController;
		if (controller) {
			controller.adoptMounted(this.keyMap);
			controller.adopting = true;
		}
		this.refresh(null, true);
		if (controller) {
			controller.adopting = false;
			controller.adoptMounted(this.keyMap);
		}
	}
	/**
	 * The bound state, before the keep-test. A deep write reads the raw array
	 * to find the source index.
	 * @returns {*} The realm value.
	 */
	rawItems() {
		if (this.realm === null) {
			return resolveBindingValueForBinding(this.component, this.expr);
		}
		return this.realm.read(this.realmPath);
	}
	/**
	 * The items the keyed diff renders. No layout read: the frame samples
	 * geometry before this runs.
	 * @param {*} [rawItems] - The bound state, when the caller already read it.
	 * @returns {Array} The bound view.
	 */
	boundView(rawItems) {
		const source = rawItems === undefined ? this.rawItems() : rawItems;
		this.viewFromCache = false;
		/*
		 * A flag filter hides on an item field. While the raw array, its
		 * length, and the view version are unchanged, the kept rows are too.
		 * A function filter reads owner state and runs again every call.
		 * A non-virtual list does not scroll-refresh, so it does not cache.
		 */
		if (this.virtual && isFlagFilter(this.filterFn)) {
			const sourceLength = Array.isArray(source) ? source.length : 0;
			const cached = this.cachedView;
			if (cached && cached.version === this.viewVersion && cached.raw === source && cached.length === sourceLength) {
				this.viewFromCache = true;
				return cached.view;
			}
			const view = buildListView(source, this.filterFn, this.component);
			this.cachedView = {
				version: this.viewVersion,
				raw: source,
				length: sourceLength,
				view,
			};
			return view;
		}
		return buildListView(source, this.filterFn, this.component);
	}
	/**
	 * The view a suspended list last stamped is not the view it resumes with.
	 * @returns {void}
	 */
	markViewStale() {
		this.viewVersion += 1;
		this.resumeStale = true;
	}
	refresh(changedPath = null, windowOnly = false) {
		const {
			component, bindingKey, renderFn, keyFn, filterFn, virtual,
		} = this;
		const rawItems = this.rawItems();
		let viewItems = this.boundView(rawItems);
		/*
		 * A filtered list still has to paint a deep write onto a row that
		 * stayed mounted. Membership is the source index. Partial and light
		 * rows re-run at the view index recorded on the live list. Component
		 * rows take assignState. A row that enters or leaves falls through
		 * to the full diff.
		 */
		if (filterFn && Array.isArray(rawItems) && changedPath && changedPath !== bindingKey && changedPath.startsWith(this.bindingKeyPrefix)) {
			const filterSubPath = changedPath.slice(bindingKey.length + 1);
			const filterDot = filterSubPath.indexOf('.');
			if (filterDot !== -1) {
				const filterIndex = Number(filterSubPath.slice(0, filterDot));
				const filterItem = rawItems[filterIndex];
				if (!Number.isNaN(filterIndex) && filterItem !== undefined) {
					const filterKept = filterFn.call(component, filterItem, filterIndex);
					const filterKey = keyFn(filterItem, filterIndex);
					const filterElement = this.keyMap?.get(filterKey);
					// A partial row whose root is a component is still its renderer's: the item never reaches that root's state.
					const filterRendered = LIGHT_ROW_INSTANCES.has(filterElement) || PARTIAL_ROW_INSTANCES.has(filterElement);
					if (filterKept && filterElement && filterRendered && this.liveList) {
						const filterViewIndex = relativeForSource(this.liveList, filterIndex);
						const filterLiveItems = this.liveList.items;
						/*
						 * The item reference did not change, so the keyed diff
						 * would skip the row. The renderer reads the view index.
						 * Owner flags read the source index. The slot has to
						 * still be this item: a live list from before a queued
						 * structural write can map the index onto another row,
						 * and that falls through to the full diff. A recipe
						 * swap returns the replacement node.
						 */
						if (
							filterViewIndex >= 0 &&
							filterViewIndex < this.liveList.length &&
							filterLiveItems[filterViewIndex] === filterItem
						) {
							const filterNext = updateReusedElement(
								filterElement,
								filterItem,
								this.liveList,
								filterViewIndex,
								filterIndex
							);
							this.keyMap.set(filterKey, filterNext);
							scanSpotParent(this);
							return;
						}
					}
					if (filterKept && filterElement && !filterRendered && isFunction(filterElement.assignState)) {
						filterElement.assignState(filterItem);
						if (isFunction(this.rowState)) {
							const filterFlags = readRowFlags(this.rowState, component, filterItem, filterIndex);
							if (filterFlags) {
								filterElement.assignState(filterFlags);
							}
						}
						const filterRelative = filterSubPath.slice(filterDot + 1);
						if (filterRelative.indexOf('.') !== -1) {
							notifyReactivePath(filterElement, filterRelative);
						}
						return;
					}
					/*
					 * A row that fails the keep-test and is not mounted changes
					 * nothing, unless a virtual window's last cut still counts it:
					 * then it leaves the view through the full diff.
					 */
					if (!filterKept && !filterElement && !(virtual && rowStillInView(this.virtualController, filterKey))) {
						return;
					}
					/*
					 * Already in the last cut, but not mounted: the window does
					 * not show it, so there is nothing to repaint. A row that
					 * just passed the keep-test is absent from that cut and
					 * falls through, so the next window can mount it.
					 */
					if (filterKept && !filterElement && virtual && rowStillInView(this.virtualController, filterKey)) {
						return;
					}
				}
			}
		}
		/*
		 * Partial in-place update is only safe when the change is a *deep*
		 * path inside an existing item (`items.i.foo`), meaning the array
		 * shape is unchanged. Top-level changes (`items.i`) can be array-
		 * shape ops (unshift/push/splice/swap) that fire multiple sub-paths,
		 * but the subscription only sees the first one — taking the partial
		 * branch then would skip the rest of the changes. A filtered list
		 * handled its deep write above. This branch is the unfiltered list.
		 *
		 * Under virtual, keyMap is window-sized so length===keyMap.size is
		 * always false — membership of the key replaces that gate.
		 * A length change still paints this row first. The diff keeps a row
		 * whose item is the same object, so the field write would stay on
		 * the old paint. The return below is only for an unchanged shape,
		 * where this paint is the whole refresh.
		 */
		const hasKeyMap = Boolean(this.keyMap);
		const shapeStable = virtual ? hasKeyMap : hasKeyMap && viewItems.length === this.keyMap.size;
		if (
			!filterFn &&
			changedPath &&
			changedPath !== bindingKey &&
			changedPath.startsWith(this.bindingKeyPrefix) &&
			hasKeyMap
		) {
			const subPath = changedPath.slice(bindingKey.length + 1);
			const firstDot = subPath.indexOf('.');
			if (firstDot !== -1) {
				const index = Number(subPath.slice(0, firstDot));
				if (!Number.isNaN(index)) {
					const itemAtIndex = viewItems[index];
					if (itemAtIndex !== undefined) {
						const itemKey = keyFn(itemAtIndex, index);
						const element = this.keyMap.get(itemKey);
						if (element) {
							/*
							 * Deep write on an existing item (`items.i.foo`). Light html +
							 * feature partial rows keep the SAME item ref, so patchList's
							 * `item !== prev` gate would skip them — force re-run of the row
							 * fn (carousel dots, legend muted). They go first: a partial whose
							 * root is a component has assignState too, and the item belongs to
							 * the renderer, not to that root's state. Component rows take
							 * assignState.
							 * Store the return — a partial-to-non-partial swap replaces the node.
							 */
							if (
								this.liveList &&
								(LIGHT_ROW_INSTANCES.has(element) || PARTIAL_ROW_INSTANCES.has(element))
							) {
								this.keyMap.set(itemKey, updateReusedElement(element, itemAtIndex, this.liveList, index, index));
								/*
								 * Rebuilt LIGHT markup, not a component render. A stable shape
								 * returns before patchSpot, and a length change falls through
								 * to a diff that skips a same-object row, so neither path
								 * scans. Resolve here or a new tag stays inert. (The assignState
								 * branch below is a COMPONENT row; its own render pass scans.)
								 */
								scanSpotParent(this);
								if (shapeStable) {
									return;
								}
							} else if (isFunction(element.assignState)) {
								element.assignState(itemAtIndex);
								/*
								 * Owner flags after the item. A source key that shares a
								 * name with a flag would otherwise clobber the row.
								 * `index` is already the source index.
								 */
								if (isFunction(this.rowState)) {
									const flags = readRowFlags(this.rowState, component, itemAtIndex, index);
									if (flags) {
										element.assignState(flags);
									}
								}
								/*
								 * One-level (`items.i.label`) is already notified by
								 * assignState. Deeper than that, the top-level reference
								 * is unchanged and assignState stays silent — the row
								 * hears the relative path or the nested field never renders.
								 */
								const relativePath = subPath.slice(firstDot + 1);
								if (relativePath.indexOf('.') !== -1) {
									notifyReactivePath(element, relativePath);
								}
								if (shapeStable) {
									return;
								}
							}
						} else if (virtual) {
							// Offscreen under the window — state already holds the write.
							return;
						}
					}
				}
			}
		}
		/*
		 * windowOnly is a scroll or resize window move. drain() also refreshes
		 * with a null path, so a null path is not the signal to skip motion.
		 * A full refresh bumps the view version. The top read is repeated only
		 * when it came from the flag-filter cache: that cache still holds the
		 * pre-write rows. A miss already built the current view.
		 */
		if (isTrue(windowOnly) !== true) {
			const fromCache = this.viewFromCache === true;
			this.viewVersion += 1;
			if (fromCache) {
				viewItems = this.boundView(rawItems);
			}
		}
		const listMotion = windowOnly ? null : this.motion;
		listMotion?.capture(this.keyMap, viewItems, keyFn);
		/*
		 * A flush patches every virtual list after the spots have refreshed,
		 * so one list's rows cannot dirty the layout the next list reads.
		 * The capture above is the motion snapshot, and the drain plays it
		 * after that list's write. Print, a window move, and a refresh
		 * outside the flush still paint before this returns.
		 */
		if (
			virtual &&
			this.virtualController &&
			isTrue(windowOnly) !== true &&
			isPrinting() !== true &&
			flushIsOpen() === true
		) {
			virtualFrames.enqueue(this.virtualController, listMotion);
			return;
		}
		if (virtual) {
			this.patchVirtual(viewItems, renderFn, keyFn, windowOnly);
		} else {
			patchSpot(this, carryFilterIndices(each(viewItems, renderFn, keyFn), viewItems, filterFn));
		}
		listMotion?.play();
	}
	/**
	 * Paint one window slice. The cut and the measure live on the controller.
	 * @param {{start:number, items:Array, sourceIndices?:number[]|null}} slice - The mounted view. `sourceIndices` are raw source indexes for a filtered view, and view indexes for an unfiltered sparse pin.
	 * @param {*} renderFn - Row render.
	 * @param {Function} keyFn - Absolute-index keyFn.
	 * @returns {void}
	 */
	paintSlice(slice, renderFn, keyFn) {
		const live = each(slice.items, renderFn, keyFn);
		live.keyIndexOffset = slice.start;
		if (slice.sourceIndices) {
			live.sourceIndices = slice.sourceIndices;
		}
		patchSpot(this, live);
	}
	/**
	 * Window move from a frame that already read layout. The view is resolved
	 * the same way as a window refresh, and the cut uses that sample.
	 * @returns {void}
	 */
	patchWindow() {
		const controller = this.virtualController;
		if (!controller) {
			return;
		}
		const slice = controller.recompute(this.boundView(), this.keyFn);
		this.paintSlice(slice, this.renderFn, this.keyFn);
	}
	/**
	 * One list, all four passes. A scroll frame runs the passes across every
	 * due list instead of calling this once per list.
	 * @param {Array} viewItems - Full view array.
	 * @param {*} renderFn - Row render.
	 * @param {Function} keyFn - Absolute-index keyFn (spot.keyFn).
	 * @param {boolean} [windowOnly] - True when a scroll frame asked. The read pass then flushes a pending play.
	 * @returns {void}
	 */
	patchVirtual(viewItems, renderFn, keyFn, windowOnly = false) {
		const controller = this.virtualController;
		if (!controller) {
			patchSpot(this, each(viewItems, renderFn, keyFn));
			return;
		}
		if (!controller.attached) {
			controller.attach();
		}
		controller.readPass(isTrue(windowOnly));
		const slice = controller.recompute(viewItems, keyFn);
		this.paintSlice(slice, renderFn, keyFn);
		controller.measureMounted(this.keyMap);
	}
	/**
	 * Partial and light rows re-run the renderer so the copy carries the new
	 * flags. That holds when a partial's root is a component too: the root's
	 * state takes what the partial binds, never the flags. The stored item
	 * stays the source object. Offscreen rows are not in the mount; creation
	 * merges them later.
	 * @param {Element} element - Mounted row root.
	 * @param {*} item - Source item. Never written.
	 * @param {number} sourceIndex - Absolute source index.
	 * @returns {boolean} Whether the element is a partial or light row, which this method owns.
	 */
	reapplyLightRow(element, item, sourceIndex) {
		if (!PARTIAL_ROW_INSTANCES.has(element) && !LIGHT_ROW_INSTANCES.has(element)) {
			return false;
		}
		const liveList = this.liveList;
		if (!liveList) {
			return true;
		}
		const relative = relativeForSource(liveList, sourceIndex);
		if (relative < 0) {
			return true;
		}
		const next = updateReusedElement(element, item, liveList, relative);
		if (next !== element && this.keyMap) {
			this.keyMap.set(this.keyFn(item, sourceIndex), next);
			scanSpotParent(this);
		}
		return true;
	}
	unsubscribe() {
		this.motion?.finishAll();
		if (this.virtualController) {
			this.virtualController.detach();
			this.virtualController = null;
		}
		if (this.component && this.bindingKey) {
			unregisterListHandle(this.component, this);
		}
		if (this.liveList && this.liveList.disconnectSpot) {
			this.liveList.disconnectSpot();
		}
		this.liveList = null;
		this.keyMap = null;
		this.prevItemMap = null;
		super.unsubscribe();
	}
}
