/**
 * <i0-component name="keyboard" tag="ui-keyboard" version="1.1.3">
 *
 * NAME: keyboard
 * TAG: ui-keyboard
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-keyboard — a keyboard-shortcut hint. Each entry in values renders
 * as one key cap; a modifier name maps to its glyph (cmd → ⌘, shift →
 * ⇧, …) and any other string passes through as given. The separator
 * between caps is CSS, fed from state.separator. Pure presentation with
 * no events; it drives help panels and menu hints.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-keyboard .state.values=${['cmd', 'k']}></ui-keyboard>
 *   <ui-keyboard .state.values=${['ctrl', 'shift', 'p']}></ui-keyboard>
 *   <ui-keyboard .state.values=${['esc']} .state.separator=${' '}></ui-keyboard>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIKeyboard } from './index.js';
 *   const host = new UIKeyboard({ values: ['cmd', 'k'] });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { componentHTML, WebComponent } from 'uwc';
/*
 * Modifier-name → glyph map. Matched case-insensitively; an unmapped token
 * falls through to its upper-cased self (so 'k' → 'K', 'F5' → 'F5').
 */
const GLYPHS = new Map([
	['cmd', '⌘'],
	['command', '⌘'],
	['meta', '⌘'],
	['super', '⌘'],
	['win', '⊞'],
	['ctrl', '⌃'],
	['control', '⌃'],
	['alt', '⌥'],
	['option', '⌥'],
	['opt', '⌥'],
	['shift', '⇧'],
	['enter', '↵'],
	['return', '↵'],
	['esc', 'Esc'],
	['escape', 'Esc'],
	['tab', '⇥'],
	['space', '␣'],
	['up', '↑'],
	['down', '↓'],
	['left', '←'],
	['right', '→'],
	['backspace', '⌫'],
	['delete', '⌦'],
	['del', '⌦'],
]);
function capFor(token) {
	const raw = String(token ?? '').trim();
	if (raw === '') {
		return '';
	}
	const glyph = GLYPHS.get(raw.toLowerCase());
	return glyph || (raw.length === 1 ? raw.toUpperCase() : raw);
}
export class UIKeyboard extends WebComponent {
	static url = import.meta.url;
	static styles = {
		keyboard: './index.css',
	};
	static state = {
		values: [],
		separator: '+',
		tooltip: '',
		// 'md', or 'sm' for a compact hint that fits a dense row (a command palette item).
		size: 'md',
	};
	sepStyle() {
		/* Feed the rows' ::before; single quotes in the separator are escaped so
		   the CSS string value stays well-formed. */
		const separator = String(this.state.separator ?? '+').replace(/'/g, '\\\'');
		return `--keyboard-separator:'${separator}'`;
	}
	/* Light html row — plain values only; the key string is displayed as-is.
	   Keyed by the token itself (a shortcut never repeats a key). */
	keyCap(token) {
		return componentHTML`<span class="keyboard-cap" data-direction="row" data-inline data-align="center"><kbd class="keyboard-key">${capFor(token)}</kbd></span>`;
	}
	/*
	 * A token that caps to nothing must not become a row. The separator is a CSS
	 * ::before on every cap after the first, so an empty / whitespace / nullish
	 * entry does not render as "nothing" — it renders as an empty 1.9em key box
	 * WITH a leading separator. Lists built by split() or filter() hand those
	 * over routinely, so the guard belongs here rather than at every call site.
	 */
	hasCap(token) {
		return capFor(token) !== '';
	}
	keyId(token) {
		return token;
	}
	render() {
		this.html`
			<kbd class="keyboard" role="group" data-direction="row" data-inline data-align="center" data-gap="xs" data-size=${this.state.size === 'sm' ? 'sm' : 'md'} style=${this.sepStyle} tooltip=${this.state.tooltip}>
				${this.filter('values', this.keyCap, this.hasCap, this.keyId)}
			</kbd>
		`;
	}
}
customElements.define('ui-keyboard', UIKeyboard);
