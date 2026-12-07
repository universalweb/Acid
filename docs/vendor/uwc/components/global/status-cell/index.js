/**
 * <i0-component name="status-cell" tag="ui-status-cell" version="1.4.1">
 *
 * NAME: status-cell
 * TAG: ui-status-cell
 * VERSION: 1.4.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One key/value cell of a status bar. tone colours the value with the
 * same data-tone vocabulary as ui-badge; variant fill tints the whole
 * cell with it, and dot adds a status light. icon draws a glyph before
 * the label, and glow lights it in the tone colour, so a cell with no
 * words is a status light named by its tooltip. Empty tone keeps
 * today's --dark-text-medium.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-status-cell .state=${{ label: 'API', value: 'ONLINE', tone: 'success' }}></ui-status-cell>
 *   <ui-status-cell .state=${{ label: 'API', value: 'ONLINE', tone: 'success', variant: 'fill', dot: true }}></ui-status-cell>
 *   <ui-status-cell .state=${{ icon: 'wifi', tone: 'success', glow: true, tooltip: 'Connected' }}></ui-status-cell>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIStatusCell } from './index.js';
 *   const host = new UIStatusCell({ label: 'API', value: 'OFFLINE', tone: 'danger' });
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
import 'uwc/icon/index.js';
import { classList, WebComponent } from 'uwc';
import { isString } from 'uwc/core/utilities.js';
const STATUS_CELL_TONES = new Set([
	'neutral',
	'success',
	'warning',
	'danger',
	'info',
	'accent',
]);
// '', null and undefined paint nothing; 0 is a value.
function isUnset(value) {
	return value === '' || value === null || value === undefined;
}
// `<ui-status-cell>` — one key/value cell of a status bar. Promoted from the
// app-specific bottom-bar-item; `<ui-status-bar>` renders these from its `items`
// config via `filter('items', …)`, items passed as-is. The inter-cell separator
// is positional CSS (`:host(:not(:last-child))`), gated by the bar's `dividers`
// flag through the inherited `--status-cell-divider` custom property.
export class UIStatusCell extends WebComponent {
	static url = import.meta.url;
	static styles = {
		statusCell: './index.css',
	};
	static state = {
		label: '',
		value: '',
		valueClass: '',
		tone: '',
		// text: the tone colours the value. fill: the whole cell takes a tint of it too.
		variant: 'text',
		// A status light before the label, in the tone colour.
		dot: false,
		// A ui-icon name: the icon slot's glyph when nothing is slotted there.
		icon: '',
		// The glyph glows in the tone colour, the light the dot gives.
		glow: false,
		// Hover text. A cell with no label and no value is named by it.
		tooltip: '',
	};
	toneAttr() {
		const tone = this.state.tone;
		if (isString(tone) && STATUS_CELL_TONES.has(tone)) {
			return tone;
		}
		return '';
	}
	variantAttr() {
		if (this.state.variant === 'fill') {
			return 'fill';
		}
		return '';
	}
	hideDot() {
		return this.state.dot !== true;
	}
	// An unset label or value leaves the row, so it adds no gap beside the glyph.
	hideKey() {
		return isUnset(this.state.label);
	}
	hideValue() {
		return isUnset(this.state.value);
	}
	// A cell with no words is a status light: its tooltip names it, as an image.
	isNamedLight() {
		return this.hideKey() && this.hideValue() && !isUnset(this.state.tooltip);
	}
	cellRole() {
		return this.isNamedLight() ? 'img' : '';
	}
	cellAria() {
		return {
			label: this.isNamedLight() ? this.state.tooltip : null,
		};
	}
	// Built only while icon is set; a glyph slotted into icon replaces it.
	renderIcon() {
		return this.state.icon ? this.htmlElement`<ui-icon class="status-cell-icon" .state.name=${this.state.icon} .state.size=${'xs'}></ui-icon>` : '';
	}
	dotPart() {
		if (this.hideDot()) {
			return '';
		}
		return this.htmlElement`<span class="status-cell-dot" aria-hidden="true"></span>`;
	}
	keyPart() {
		if (this.hideKey()) {
			return '';
		}
		return this.htmlElement`<span class="status-cell-key">${this.state.label}</span>`;
	}
	valuePart() {
		if (this.hideValue()) {
			return '';
		}
		return this.htmlElement`<span class=${classList('status-cell-val', this.state.valueClass)}>${this.state.value}</span>`;
	}
	render() {
		this.html`
			<div class="status-cell" data-direction="row" data-align="center" data-gap="xs"
				data-tone=${this.toneAttr}
				data-variant=${this.variantAttr}
				?data-glow=${this.state.glow === true}
				tooltip=${this.state.tooltip}
				role=${this.cellRole}
				aria=${this.cellAria}>
				${this.dotPart}
				<slot name="icon">${this.renderIcon}</slot>
				${this.keyPart}
				${this.valuePart}
			</div>
		`;
	}
}
customElements.define('ui-status-cell', UIStatusCell);
