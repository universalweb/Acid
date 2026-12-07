/*
	menu/naming.js — the accessible name, the roles, and the display label.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import { composeAria, isSlotFilled } from 'uwc';
import { fillText } from 'uwc/core/format/text.js';
import { isPlainObject } from 'uwc/core/utilities.js';
import { itemLabel } from './items.js';
const MENU_OWNED_ARIA = [
	'expanded',
	'haspopup',
	'controls',
	'invalid',
];
/* A selection button owns its composed name, so an author label is only the prefix. */
const SELECTION_BUTTON_OWNED_ARIA = [
	'expanded',
	'haspopup',
	'controls',
	'invalid',
	'label',
];
/* The prefix path also owns labelledby, so the slot ids cannot hide the value. */
const SELECTION_PREFIX_OWNED_ARIA = [
	'expanded',
	'haspopup',
	'controls',
	'invalid',
	'label',
	'labelledby',
];
export function featureName() {
	return this.state.feature || 'menu';
}
export function alignValue() {
	const align = this.state.align;
	if (align === 'start' || align === 'center' || align === 'end') {
		return align;
	}
	if (this.isSelection()) {
		return 'start';
	}
	return 'center';
}
export function variantAttr() {
	const variant = this.state.variant;
	if (variant === 'compact' || variant === 'text' || variant === 'filled') {
		return variant;
	}
	return '';
}
export function sizeAttr() {
	const size = this.state.size;
	if (size === 'xs' || size === 'sm' || size === 'lg') {
		return size;
	}
	return '';
}
export function popupKind() {
	if (this.rootMenu().selectionHasGroups()) {
		return 'tree';
	}
	if (this.isSelection()) {
		return 'listbox';
	}
	return 'menu';
}
/**
 * Combobox when the selection is a tree. Otherwise the button role.
 * @returns {string|undefined} combobox, or no role attribute.
 */
export function triggerRole() {
	if (this.selectionHasGroups()) {
		return 'combobox';
	}
	return undefined;
}
export function surfaceRole() {
	return this.popupKind();
}
export function invalidValue() {
	if (this.state.invalid === true) {
		return 'true';
	}
	return undefined;
}
export function reflectChrome() {
	this.toggleAttribute('data-fullwidth', this.state.fullwidth === true);
	this.toggleAttribute('data-invalid', this.state.invalid === true);
	const variant = this.variantAttr();
	if (variant) {
		this.setAttribute('data-variant', variant);
	} else {
		this.removeAttribute('data-variant');
	}
	const size = this.sizeAttr();
	if (size) {
		this.setAttribute('data-size', size);
	} else {
		this.removeAttribute('data-size');
	}
}
export function isFixed() {
	return this.isSelection() && this.state.sizing === 'fixed';
}
export function selectedLabel() {
	if (this.isMultiple()) {
		return this.multipleDisplayText();
	}
	if (this.showsPathLabels()) {
		const pathText = this.pathLabelText();
		if (pathText) {
			return pathText;
		}
	}
	const item = this.selectedItem();
	if (item) {
		return itemLabel(item);
	}
	return this.state.placeholder || '';
}
/**
 * The value span. Empty is the placeholder. A long set collapses.
 * @returns {string} Trigger text.
 */
export function multipleDisplayText() {
	const picked = this.selectedItems();
	const count = picked.length;
	if (!count) {
		return this.state.placeholder || '';
	}
	if (this.labelsCollapsed(count)) {
		return fillText(this.state.selectedItemsText, count);
	}
	const labels = new Array(count);
	for (let index = 0; index < count; index += 1) {
		labels[index] = itemLabel(picked[index]);
	}
	return labels.join(', ');
}
/**
 * True once the picked labels pass maxSelectedLabels.
 * Null never collapses. 0 collapses every non-empty set. auto belongs to
 * the chip field, which measures it (ui-multi-select); a comma display
 * never collapses on it.
 * @param {number} count - Picked labels.
 * @returns {boolean} Whether the value span uses selectedItemsText.
 */
export function labelsCollapsed(count) {
	const limit = this.state.maxSelectedLabels;
	if (limit === null || limit === undefined || limit === 'auto') {
		return false;
	}
	return count > Number(limit);
}
export function triggerIcon() {
	return this.displayItem()?.icon || '';
}
/*
 * The iconFace button's glyph: the picked row's icon, else the menu's icon.
 * A multiple set has no one row, so the menu's icon leads there, then a
 * lone pick's icon, then a checklist, so the button is never blank.
 */
export function iconTriggerName() {
	if (this.isMultiple()) {
		return this.state.icon || this.triggerIcon() || 'list-checks';
	}
	return this.triggerIcon() || this.state.icon || '';
}
// The picked row's glyph tone, on the value lead. Empty is the trigger's ink.
export function triggerIconTone() {
	return this.displayItem()?.iconTone || 'default';
}
/*
 * A row's glyph tone as the iconFace button's ghost tone, so the face draws
 * the picked glyph in the colour its row does.
 */
const FACE_TONES = new Map([
	['muted', 'muted'],
	['subtle', 'muted'],
	['success', 'success'],
	['warning', 'warning'],
	['danger', 'danger'],
	['info', 'info'],
	['accent', 'primary'],
]);
/*
 * The iconFace button's tone: the picked row's glyph tone. A multiple set
 * has no one row, so it keeps the neutral ink.
 */
export function iconTriggerTone() {
	if (this.isMultiple()) {
		return 'neutral';
	}
	return FACE_TONES.get(this.displayItem()?.iconTone) ?? 'neutral';
}
/*
 * The badge on a multiple iconFace: how many rows are picked, counted the
 * way the tooltip lists them. Empty hides it, so an empty set is the bare
 * glyph. showValue spells the picks out on the face, so it has no count.
 */
export function iconFaceCount() {
	if (!this.iconFaceOn() || !this.isMultiple() || this.state.showValue === true) {
		return '';
	}
	const count = this.selectedItems().length;
	return count > 0 ? String(count) : '';
}
/*
 * The iconFace button's motion: the menu's iconAnimated. A preset that picks
 * its own face glyph picks the motion that suits it here.
 */
export function iconTriggerAnimated() {
	return this.state.iconAnimated || '';
}
/*
 * The iconFace glyph's swap. Empty is the house cross-fade. spring spins
 * the old glyph out and springs the new one in. ui-icon-menu sets spring.
 */
export function iconTriggerSwap() {
	return this.state.iconSwap || '';
}
/*
 * The iconFace button's size step. The menu's xs, sm and lg are the icon
 * button's own; the default is md.
 */
export function iconTriggerSize() {
	return this.sizeAttr() || 'md';
}
/*
 * aria-expanded for a trigger that is not the popover invoker. The toggle
 * writes state.open, so this follows the panel.
 */
export function openFlagText() {
	return this.state.open === true ? 'true' : 'false';
}
/*
 * Hover label for iconFace. The picked row's words, or on a multiple set
 * every picked label, or the placeholder while nothing is picked. Empty
 * leaves the tooltip off. A command menu never sets it. It steps
 * aside while the panel is open: a showing tooltip is the top layer, so
 * it would take the Escape that closes the panel.
 */
export function iconFaceTip() {
	if (!this.iconFaceOn() || this.state.open === true || this.state.showValue === true) {
		return '';
	}
	return this.selectedLabel();
}
/*
 * Hover label for the icon trigger of a command menu. It steps aside while
 * the panel is open, as the iconFace tip does, so it never takes the Escape
 * that closes the panel.
 */
export function triggerTip() {
	if (this.showIconTrigger() !== true || this.state.open === true) {
		return '';
	}
	return this.state.tooltip || '';
}
/*
 * The picked label beside an iconFace glyph. Empty keeps the trigger
 * icon-only. The model picker is the one that turns this on.
 */
export function iconFaceWords() {
	if (!this.iconFaceOn() || this.state.showValue !== true) {
		return '';
	}
	return this.selectedLabel();
}
export function triggerLeadText() {
	return this.displayItem()?.leadText || '';
}
/*
 * A filled slot names the trigger through aria-labelledby.
 * Copying those words into aria-label goes stale: an in-place
 * edit of the text node fires no slotchange.
 */
/*
 * Words in the trigger slot name the button. A slot whose text lives in
 * a shadow (a badge) has none, so text stays the name. The default slot
 * is the same rule.
 */
export function triggerSlotWords() {
	const slot = this.refs.trigger_slot;
	if (isSlotFilled(slot) !== true) {
		return '';
	}
	const assigned = slot.assignedNodes({
		flatten: true,
	});
	let text = '';
	const count = assigned.length;
	for (let index = 0; index < count; index += 1) {
		text += assigned[index].textContent || '';
	}
	return text.replace(/\s+/g, ' ').trim();
}
export function triggerAriaLabel() {
	if (this.slotText.filled === true) {
		return undefined;
	}
	if (this.triggerFaceSlotted === true && this.triggerSlotWords() !== '') {
		return undefined;
	}
	return this.accessibleName();
}
export function handleTriggerSlot(domEvent) {
	const slot = domEvent?.target;
	if (!slot || slot.isConnected === false) {
		return;
	}
	const filled = isSlotFilled(slot);
	if (filled === this.triggerFaceSlotted) {
		return;
	}
	this.triggerFaceSlotted = filled;
	this.invalidateRender();
}
/*
 * Caption, then the face, then the picked value in a selection.
 * A hidden span still names, so an icon face stays in the list.
 */
export function triggerAriaLabelledBy() {
	if (this.slotText.filled !== true) {
		return undefined;
	}
	const ids = [];
	if (this.state.label) {
		ids.push('menu_caption');
	}
	ids.push('menu_face');
	if (this.isSelection()) {
		ids.push('menu_value');
	}
	return ids.join(' ');
}
/**
 * Expanded for the faces. An inline menu stays false. The popover
 * toggle still writes the attribute between renders.
 * @returns {'true'|'false'} aria-expanded value.
 */
export function expandedState() {
	if (this.isInline()) {
		return 'false';
	}
	if (this.isOpen()) {
		return 'true';
	}
	return 'false';
}
/**
 * Computed defaults, then state.aria, then the owned face keys.
 * @param {object} computed - Face defaults.
 * @param {Array<string>} [ownedKeys] - Keys the author cannot override.
 * @returns {object} Normalized aria suffix map.
 */
export function namingAria(computed, ownedKeys) {
	return composeAria(computed, this.state.aria, ownedKeys || MENU_OWNED_ARIA);
}
/**
 * Author or field name. Empty when unset, so the caption and the
 * button text stay the prefix.
 * @returns {string} Prefix text, or ''.
 */
export function authorAriaLabel() {
	const record = this.state.aria;
	if (!isPlainObject(record)) {
		return '';
	}
	const written = record.label;
	if (typeof written !== 'string' || written === '') {
		return '';
	}
	return written;
}
/**
 * Trigger naming plus the structural popup keys. A selection button
 * owns label, so the author prefix cannot replace the value.
 * @returns {object} Normalized aria suffix map.
 */
export function triggerAria() {
	const keepValue = this.selectionKeepsValue();
	let owned = MENU_OWNED_ARIA;
	if (this.isSelection()) {
		owned = keepValue ? SELECTION_PREFIX_OWNED_ARIA : SELECTION_BUTTON_OWNED_ARIA;
	}
	const computed = {
		label: keepValue ? this.accessibleName() : this.triggerAriaLabel(),
		labelledby: keepValue ? undefined : this.triggerAriaLabelledBy(),
		expanded: this.expandedState(),
		haspopup: this.popupKind(),
		invalid: this.invalidValue(),
	};
	if (this.selectionHasGroups()) {
		computed.controls = 'menu-pop';
	}
	return this.namingAria(computed, owned);
}
/**
 * Native-face naming. The prefix only, unless the author set a label.
 * @returns {object} Normalized aria suffix map.
 */
export function nativeAria() {
	return this.namingAria({
		label: this.nativeAriaLabel(),
		labelledby: this.nativeAriaLabelledBy(),
		invalid: this.invalidValue(),
	});
}
export function handleLabelSlot(domEvent) {
	this.slotText.sync(domEvent.target);
}
/*
 * Selection joins the author label, or the caption, or the trigger
 * words, with the display text, and drops empties. The tail is the
 * same string the face shows: a path names the path, a leaf names
 * the leaf, and multiple uses its joined labels.
 * A plain menu joins the caption onto the trigger words and leaves
 * the author label to replace that whole name. Two equal halves are
 * said once: an icon filter whose placeholder is its own name would
 * otherwise read "Filter columns: Filter columns".
 */
export function accessibleName() {
	if (this.isSelection()) {
		const prefix = this.authorAriaLabel() || this.state.label || this.triggerText() || '';
		const tail = this.selectedLabel();
		if (prefix && tail && prefix !== tail) {
			return `${prefix}: ${tail}`;
		}
		return prefix || tail;
	}
	// An icon trigger hides its words, so its tooltip names it.
	const iconTip = this.showIconTrigger() === true ? this.state.tooltip : '';
	const text = iconTip || this.triggerText() || '';
	const caption = this.state.label || '';
	if (caption && text && caption !== text) {
		return `${caption}: ${text}`;
	}
	return caption || text;
}
