/*
 * An app's own buttons and content on a board's sections: the board toolbar,
 * a lane's head and tool strip, a card's tool strip and body, and the
 * editor's action row.
 * BUTTONS
 *   Each strip is a ui-toolbar of items, so an app action is one more item in
 *   the shape every strip already renders: { id, icon, tooltip, tone,
 *   hoverTone, pressed, disabled, hidden }. Its id carries a prefix inside the
 *   strip, so it never takes a built-in's id (edit, lock, pin, delete,
 *   duplicate, archive), and a press tells the two apart.
 * CONTENT
 *   A lane or a card mounts the app's own element class in its zone, the way
 *   ui-toolbar takes renderItem, with the section's ids as its state. The
 *   section keeps its tag, so everything that finds or styles it still does.
 *   The zone lists one row, so a change of class or ids patches it.
 */
import { isCustomElementConstructor } from '../template/list.js';
import { isArray, isFunction, isPlainObject } from '../utilities.js';
const APP_ACTION_PREFIX = 'app:';
/**
 * The app's actions as strip items: each id prefixed, the strip's size when
 * the action names none, and a hidden one left out so a strip that holds
 * nothing else stays closed.
 * @param {Array<object>} actions - The app's actions.
 * @param {string} [size] - The strip's control size.
 * @returns {Array<object>} Strip items.
 */
export function appActionItems(actions, size) {
	const items = [];
	if (!isArray(actions)) {
		return items;
	}
	const count = actions.length;
	for (let index = 0; index < count; index += 1) {
		const action = actions[index];
		if (!isPlainObject(action) || action.hidden === true) {
			continue;
		}
		const id = String(action.id ?? '');
		if (id === '') {
			continue;
		}
		items.push({
			...action,
			id: `${APP_ACTION_PREFIX}${id}`,
			size: action.size || size,
		});
	}
	return items;
}
/**
 * The app's own id for a strip item's id.
 * @param {*} id - The id a press carried.
 * @returns {string} The app's id, or '' for a built-in.
 */
export function appActionOf(id) {
	const text = String(id ?? '');
	if (text.startsWith(APP_ACTION_PREFIX) !== true) {
		return '';
	}
	return text.slice(APP_ACTION_PREFIX.length);
}
/**
 * The one row a content zone lists: the section's ids under a key that
 * names the class, so a new class mounts afresh. None when the class is not
 * a registered custom element.
 * @param {Function} Component - The app's element class.
 * @param {object} ids - The section's ids, at least { id }.
 * @returns {Array<object>} One row, or none.
 */
export function appContentRows(Component, ids) {
	if (!isCustomElementConstructor(Component)) {
		return [];
	}
	// Without getName the class is trusted to be registered, and its name keys the row.
	const tag = isFunction(customElements.getName) ? customElements.getName(Component) : Component.name;
	if (!tag) {
		return [];
	}
	return [
		{
			...ids,
			key: `${String(ids?.id ?? '')}:${tag}`,
		},
	];
}
/**
 * Mount the app's element for a content row, its ids as its state.
 * @param {Function} Component - The app's element class.
 * @param {object} row - The row appContentRows built.
 * @returns {HTMLElement} The element.
 */
export function mountAppContent(Component, row) {
	return new Component(row);
}
