/**
 * <i0-component name="command-item" tag="ui-command-item" version="1.3.4">
 *
 * NAME: command-item
 * TAG: ui-command-item
 * CATEGORY: base>overlays>dialogs
 * TAGS: option, row, command, shortcut, palette, listbox
 * VERSION: 1.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-command-item — one row of ui-command-palette and
 * ui-search-palette. The ui-menu-item field shape (label, value,
 * keyboard, disabled, separator) plus group, icon, badge and an
 * optional description line. Its own element, so UICollection's list()
 * routes assignState to it. role="option": a palette is a listbox, not
 * a menu. Emits command-item:select { value } on a click, and
 * command-item:point { value } when a pointer rests on it, so the
 * palette's active pill follows the pointer.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-button @button:click=${this.handleOpen}>Commands</ui-button>
 * <ui-command-palette
 *   .state.items=${this.state.items}
 *   .state.open=${this.state.open}
 *   @command-palette:close=${this.handleClose}></ui-command-palette>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // command-palette:close carries no detail.data. Each item is one ui-command-item row.
 * static state = {
 *   open: false,
 *   items: [
 *     {
 *       label: 'Copy address',
 *       description: 'Copy the wallet address',
 *       value: 'copy',
 *       keyboard: 'mod+c',
 *       icon: 'copy',
 *       group: 'Edit',
 *     },
 *     {
 *       label: 'Release notes',
 *       value: 'notes',
 *       icon: 'file-text',
 *       badge: 'New',
 *       group: 'Help',
 *     },
 *   ],
 * };
 * handleOpen() {
 *   this.state.open = true;
 * }
 * handleClose() {
 *   this.state.open = false;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * command-item:select { value:string }
 * command-item:point { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-command-palette
 * ui-search-palette
 * ui-keyboard
 * ui-badge
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-24
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import 'uwc/keyboard/index.js';
import {
	canonicalToken, composeAria, pointerHovers, WebComponent,
} from 'uwc';
/**
 * Stable option id for aria-activedescendant. Host id, not a state key —
 * HTMLElement.id already exists.
 * @param {{id?: *, value?: *, label?: *}} item - Command item or row state.
 * @returns {string} Token-safe element id.
 */
export function optionIdFor(item) {
	const raw = item?.value ?? item?.label ?? '';
	return `command-item-opt-${String(raw).replace(/[^\w-]+/g, '-')}`;
}
/**
 * Normalize a menu-style `keyboard` string (or token array) into ui-keyboard `values`.
 * @param {string|string[]} keyboard - Shortcut hint.
 * @returns {string[]} Key tokens.
 */
export function kbdValues(keyboard) {
	if (Array.isArray(keyboard)) {
		return keyboard;
	}
	if (typeof keyboard !== 'string' || keyboard === '') {
		return [];
	}
	if (keyboard.includes('+') || (/\s/).test(keyboard)) {
		const parts = keyboard.split(/[+\s]+/);
		const tokens = [];
		const partCount = parts.length;
		for (let index = 0; index < partCount; index += 1) {
			if (parts[index]) {
				tokens.push(parts[index]);
			}
		}
		return tokens;
	}
	return [keyboard];
}
const ARIA_MODIFIER = {
	alt: 'Alt',
	ctrl: 'Control',
	meta: 'Meta',
	shift: 'Shift',
};
/**
 * The ARIA spelling of one canonical token.
 * @param {string} canonical - Lower-case token from `canonicalToken`.
 * @returns {string} Modifier name, or the key with its first letter upper-case.
 */
function ariaShortcutToken(canonical) {
	if (ARIA_MODIFIER[canonical]) {
		return ARIA_MODIFIER[canonical];
	}
	if (canonical.length === 1) {
		return canonical.toUpperCase();
	}
	return `${canonical.charAt(0).toUpperCase()}${canonical.slice(1)}`;
}
/**
 * A chord for aria-keyshortcuts: any number of modifiers, then exactly one key.
 * A sequence of keys has no attribute value.
 * @param {string|string[]} keyboard - Shortcut hint.
 * @returns {string} Chord, or '' when the hint is empty or a sequence.
 */
function keyshortcutsFor(keyboard) {
	const tokens = kbdValues(keyboard);
	const modifiers = [];
	const keys = [];
	const count = tokens.length;
	for (let index = 0; index < count; index += 1) {
		const canonical = canonicalToken(tokens[index]);
		if (!canonical) {
			continue;
		}
		if (ARIA_MODIFIER[canonical]) {
			const spelled = ARIA_MODIFIER[canonical];
			if (modifiers.indexOf(spelled) === -1) {
				modifiers.push(spelled);
			}
			continue;
		}
		keys.push(ariaShortcutToken(canonical));
	}
	if (keys.length !== 1) {
		return '';
	}
	return modifiers.concat(keys[0]).join('+');
}
export class UICommandItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		commandItem: './index.css',
	};
	static state = {
		label: '',
		// Optional second line under the label. Search matches label and keywords, not this.
		description: '',
		// A short word or count after the label, such as New or 12, on a bold mark.
		badge: '',
		value: '',
		keyboard: '',
		kbdTokens: [],
		group: '',
		icon: '',
		disabled: false,
		separator: false,
		active: false,
		groupStart: false,
		// True on the first row of columns 2 and up in an expanded palette, where the column breaks. The palette writes it.
		columnStart: false,
		aria: {},
	};
	onConnect() {
		this.observe('keyboard', this.syncKbdTokens);
		this.observe([
			'group',
			'groupStart',
			'columnStart',
			'active',
			'disabled',
			'separator',
			'value',
			'label',
			'description',
			'badge',
			'keyboard',
			'aria',
		], this.reflectHost);
		this.syncKbdTokens();
		this.reflectHost();
	}
	syncKbdTokens() {
		this.state.kbdTokens = kbdValues(this.state.keyboard);
	}
	/* Host carries the option id / role / selected so the listbox and the
	   option share one tree (the collection shadow) for aria-activedescendant. */
	reflectHost() {
		if (this.state.separator) {
			this.removeAttribute('id');
			this.setAttribute('role', 'separator');
			this.removeAttribute('aria-selected');
			this.removeAttribute('aria-disabled');
			this.removeAttribute('aria-label');
			this.removeAttribute('aria-description');
			this.removeAttribute('aria-keyshortcuts');
			this.removeAttribute('data-group');
			this.removeAttribute('data-group-start');
			this.removeAttribute('data-column-start');
			return;
		}
		this.id = optionIdFor(this.state);
		this.setAttribute('role', 'option');
		this.setAttribute('aria-selected', this.state.active ? 'true' : 'false');
		this.setAttribute('aria-disabled', this.state.disabled ? 'true' : 'false');
		const optionAria = this.optionAria();
		if (optionAria.label) {
			this.setAttribute('aria-label', optionAria.label);
		} else {
			this.removeAttribute('aria-label');
		}
		if (optionAria.description) {
			this.setAttribute('aria-description', optionAria.description);
		} else {
			this.removeAttribute('aria-description');
		}
		const shortcut = keyshortcutsFor(this.state.keyboard);
		if (shortcut) {
			this.setAttribute('aria-keyshortcuts', shortcut);
		} else {
			this.removeAttribute('aria-keyshortcuts');
		}
		const group = this.state.group || '';
		if (group) {
			this.dataset.group = group;
		} else {
			this.removeAttribute('data-group');
		}
		if (this.state.groupStart) {
			this.dataset.groupStart = '';
		} else {
			this.removeAttribute('data-group-start');
		}
		if (this.state.columnStart) {
			this.dataset.columnStart = '';
		} else {
			this.removeAttribute('data-column-start');
		}
	}
	/**
	 * Visible words of the option. The label, else the value.
	 * @returns {string} Name, or '' when both are empty.
	 */
	optionName() {
		const painted = String(this.state.label ?? '').trim();
		if (painted) {
			return painted;
		}
		return String(this.state.value ?? '').trim();
	}
	/**
	 * Host name and description. The option role is on the host, so the words inside the shadow cannot name it.
	 * The description is the second line, then the badge. aria.label replaces the name. aria.description
	 * replaces the description. An empty description is omitted.
	 * @returns {object} Composed aria suffix map.
	 */
	optionAria() {
		const line = String(this.state.description ?? '').trim();
		const badge = String(this.state.badge ?? '').trim();
		const detail = line && badge ? `${line}. ${badge}` : line || badge;
		return composeAria({
			label: this.optionName() || undefined,
			description: detail || undefined,
		}, this.state.aria, [
			'selected',
			'disabled',
		]);
	}
	iconHidden() {
		return !this.state.icon;
	}
	kbdHidden() {
		return !this.state.keyboard || (Array.isArray(this.state.keyboard) && this.state.keyboard.length === 0);
	}
	/*
	 * The row's own control: the box a palette's active pill lands on. The
	 * group name above a group's first row sits outside it.
	 */
	controlElement() {
		return this.refs.option ?? null;
	}
	/*
	 * A pointer resting on the row asks the palette to make it the active row,
	 * so the active pill follows the pointer. A touch has no hover: its press
	 * asks instead (handlePointerDown), so the row it taps lights before it
	 * presses.
	 */
	handlePointerMove(domEvent) {
		if (pointerHovers(domEvent)) {
			this.pointRow();
		}
	}
	handlePointerDown() {
		this.pointRow();
	}
	/*
	 * A palette keeps focus in its search field and points at the active row
	 * (aria-activedescendant), so a press on a row does not take that focus
	 * and the next key still types into the query.
	 */
	handleMouseDown(domEvent) {
		domEvent.preventDefault();
	}
	pointRow() {
		if (this.state.active || this.state.disabled || this.state.separator) {
			return;
		}
		this.emit('command-item:point', {
			value: this.state.value,
		});
	}
	handleClick(domEvent) {
		if (this.state.disabled || this.state.separator) {
			domEvent.preventDefault();
			return;
		}
		this.emit('command-item:select', {
			value: this.state.value,
		});
	}
	// Each optional part of the row is in the DOM only while it shows.
	iconPart() {
		if (this.iconHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="command-item-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>`;
	}
	descriptionPart() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`<span class="command-item-description">${this.state.description}</span>`;
	}
	badgePart() {
		if (!this.state.badge) {
			return '';
		}
		return this.htmlElement`<ui-badge class="command-item-badge" .state.label=${this.state.badge} .state.size=${'sm'} .state.surface=${'bold'}></ui-badge>`;
	}
	kbdPart() {
		if (this.kbdHidden()) {
			return '';
		}
		return this.htmlElement`<ui-keyboard class="command-item-kbd" .state.values=${this.state.kbdTokens} .state.size=${'sm'}></ui-keyboard>`;
	}
	render() {
		if (this.state.separator) {
			this.html`<div class="command-item-separator" role="separator"></div>`;
			return;
		}
		this.html`
			<div
				#option
				class="command-item-option"
				data-interactive
				data-direction="row"
				data-align="center"
				data-gap="sm"
				tabindex="-1"
				?data-active=${this.state.active}
				?data-disabled=${this.state.disabled}
				@pointermove=${this.handlePointerMove}
				@pointerdown=${this.handlePointerDown}
				@mousedown=${this.handleMouseDown}
				@click=${this.handleClick}>
				${this.iconPart}
				<span class="command-item-text" data-direction="column" data-gap="2xs" data-flex="1">
					<span class="command-item-label truncate">${this.state.label || this.state.value}</span>
					${this.descriptionPart}
				</span>
				${this.badgePart}
				${this.kbdPart}
			</div>
		`;
	}
}
customElements.define('ui-command-item', UICommandItem);
