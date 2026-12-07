/**
 * <i0-component name="launcher-row" tag="ui-launcher-row" version="1.0.3">
 *
 * NAME: launcher-row
 * TAG: ui-launcher-row
 * CATEGORY: base>overlays>system
 * TAGS: navigation, row, link, shortcut
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One row in ui-launcher: a place to go or a thing to make, with a line
 * under its label and an optional key hint. A navigate row with a safe
 * link is an anchor. Everything else is a button. A press emits
 * launcher-row:select.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-launcher-row
 *   .state.itemId=${'settings'}
 *   .state.label=${'Settings'}
 *   .state.icon=${'settings'}
 *   .state.description=${'Theme, keys and accounts'}
 *   .state.href=${'/settings'}
 *   @launcher-row:select=${this.handleSelect}></ui-launcher-row>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // launcher-row:select detail.data is id, action, href, and item.
 * static state = {
 *   lastId: '',
 * };
 * handleSelect(domEvent) {
 *   this.state.lastId = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * launcher-row:select { id:string, action:string, href:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-launcher
 * ui-control-center-row
 * ui-launcher-tile
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-18
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import 'uwc/keyboard/index.js';
import { ControlCenterRow } from 'uwc/control-center-row/index.js';
import {
	navAction,
	navCurrent,
	navGlyph,
	navLinkHref,
	navLinkRel,
	navSelectData,
} from 'uwc/launcher/navAction.js';
/**
 * `<ui-launcher-row>` — one row in ui-launcher: a place to go or a thing
 * to make, with a line under its label and an optional key hint. It wears
 * the control-center row (that class's sheet comes with it) and trades the
 * switch for a press: a navigate row with a link is a real `<a>`, everything
 * else a `<button>`. A press emits `launcher-row:select` with
 * `{ id, action, href, item }`.
 *
 * @example
 * <ui-launcher-row .state.itemId=${'note'} .state.label=${'New note'} .state.icon=${'file-plus'}
 *   .state.shortcut=${this.state.noteKeys} @launcher-row:select=${this.handlePick}></ui-launcher-row>
 */
export class UILauncherRow extends ControlCenterRow {
	static url = import.meta.url;
	static styles = {
		navGlyph: '../launcher/nav-glyph.css',
		launcherRow: './index.css',
	};
	static state = {
		href: '',
		target: '',
		// navigate | spawn. Empty navigates when href is a safe link and spawns when it is not.
		action: '',
		// The page the reader is on: the selected fill and a Current badge.
		current: false,
		// A short count or word before the glyph, such as 3 or New.
		badge: '',
		// Key tokens for ui-keyboard, such as ['cmd', 'n'].
		shortcut: [],
	};
	/**
	 * The link or button an owner lights or moves focus to: the whole press,
	 * where the control-center row lights its box and focuses its switch.
	 * @returns {HTMLElement|null} The control.
	 */
	controlElement() {
		return this.refs.control ?? null;
	}
	focus(options) {
		this.refs.control?.focus(options);
	}
	handleActivate() {
		if (this.state.disabled) {
			return;
		}
		this.emit('launcher-row:select', navSelectData(this.state));
	}
	rowAction() {
		return navAction(this.state);
	}
	linkHref() {
		return navLinkHref(this.state);
	}
	linkRel() {
		return navLinkRel(this.state);
	}
	glyphName() {
		return navGlyph(this.state);
	}
	currentToken() {
		return navCurrent(this.state);
	}
	hideShortcut() {
		return !this.state.shortcut?.length;
	}
	rowIcon() {
		return this.htmlElement`
			<span class="control-center-row-row-icon" data-direction="row" data-inline data-align="center" data-justify="center" aria-hidden="true">
				<ui-icon .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>
			</span>
		`;
	}
	rowText() {
		return this.htmlElement`
			<span class="control-center-row-row-text">
				<span class="control-center-row-row-label">${this.state.label}</span>
				${this.descriptionPart}
			</span>
		`;
	}
	/**
	 * The key hint, the marks, and the glyph that says go or make. The
	 * current row shows its badge in place of the glyph.
	 * @returns {HTMLElement} The end cluster.
	 */
	rowEnd() {
		return this.htmlElement`
			<span class="launcher-row-end" data-direction="row" data-align="center" data-gap="sm">
				${this.shortcutPart}
				${this.badgePart}
				${this.currentPart}
				${this.glyphPart}
			</span>
		`;
	}
	// The key hint is in the DOM only while the row has a shortcut.
	shortcutPart() {
		if (this.hideShortcut()) {
			return '';
		}
		return this.htmlElement`
			<ui-keyboard .state.values=${this.state.shortcut} .state.size=${'sm'}></ui-keyboard>
		`;
	}
	badgePart() {
		if (!this.state.badge) {
			return '';
		}
		return this.htmlElement`
			<ui-badge .state.label=${this.state.badge} .state.size=${'sm'} .state.surface=${'bold'}></ui-badge>
		`;
	}
	// The Current badge takes the glyph's place on the page the reader is on.
	currentPart() {
		if (!this.state.current) {
			return '';
		}
		return this.htmlElement`
			<ui-badge .state.label=${'Current'} .state.tone=${'accent'} .state.size=${'sm'} .state.surface=${'bold'} .state.dot=${true}></ui-badge>
		`;
	}
	glyphPart() {
		if (this.state.current) {
			return '';
		}
		return this.htmlElement`
			<span class="launcher-glyph" data-grid data-inline aria-hidden="true">
				<ui-icon class="launcher-glyph-out" .state.name=${this.glyphName} .state.size=${'sm'}></ui-icon>
				<ui-icon class="launcher-glyph-in" .state.name=${this.glyphName} .state.size=${'sm'}></ui-icon>
			</span>
		`;
	}
	linkFace() {
		return this.htmlElement`
			<a
				#control
				class="control-center-row-row launcher-row launcher-press"
				data-interactive
				href=${this.linkHref}
				target=${this.state.target || undefined}
				rel=${this.linkRel}
				data-action=${this.rowAction}
				?data-current=${this.state.current}
				?data-glide-hover=${this.state.glideHover}
				aria-current=${this.currentToken}
				@click=${this.handleActivate}>
				${this.rowIcon()}${this.rowText()}${this.rowEnd()}
			</a>
		`;
	}
	buttonFace() {
		return this.htmlElement`
			<button
				#control
				type="button"
				class="control-center-row-row launcher-row launcher-press"
				data-action=${this.rowAction}
				?data-current=${this.state.current}
				?data-glide-hover=${this.state.glideHover}
				?data-disabled=${this.state.disabled}
				?disabled=${this.state.disabled}
				aria-current=${this.currentToken}
				@click=${this.handleActivate}>
				${this.rowIcon()}${this.rowText()}${this.rowEnd()}
			</button>
		`;
	}
	// A link and a button cannot be one element, so only the face swaps.
	controlFace() {
		if (this.linkHref() === '') {
			return this.buttonFace();
		}
		return this.linkFace();
	}
	render() {
		this.html`${this.controlFace}`;
	}
}
customElements.define('ui-launcher-row', UILauncherRow);
