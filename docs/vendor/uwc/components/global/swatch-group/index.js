/**
 * <i0-component name="swatch-group" tag="ui-swatch-group" version="1.2.1">
 *
 * NAME: swatch-group
 * TAG: ui-swatch-group
 * VERSION: 1.2.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-swatch-group — exclusive picker of fills: colours, or pictures
 * such as fabrics, patterns or banners. Fills, not labelled segments —
 * that is why this is not ui-toggle-group. Circles in a wrapping row,
 * or wide tiles in an even grid across the group's width. Binds `items`
 * via list(); each <ui-swatch> owns its render from {value, label?,
 * color, image?, disabled?}. The group paints `active` and the shape on
 * each row and does not write the item.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-swatch-group
 *   .state.items=${this.state.colors}
 *   .state.value=${this.state.color}
 *   @swatch-group:change=${this.handleColor}></ui-swatch-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // swatch-group:change detail.data is value.
 * static state = {
 *   color: 'sand',
 *   colors: [
 *     {
 *       value: 'oxblood',
 *       label: 'Oxblood',
 *       color: 'oklch(0.42 0.12 25)',
 *     },
 *     {
 *       value: 'sand',
 *       label: 'Sand',
 *       color: 'oklch(0.78 0.04 85)',
 *     },
 *     {
 *       value: 'ink',
 *       label: 'Ink',
 *       color: 'oklch(0.28 0.04 260)',
 *     },
 *   ],
 * };
 * handleColor(domEvent) {
 *   this.state.color = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * swatch-group:change { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-swatch
 * ui-color-picker
 * ui-toggle-group
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { FormControl } from 'uwc';
import { activeRowButton } from 'uwc/core/forms/formControl.js';
import { UISwatch } from 'uwc/swatch/index.js';
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
export class UISwatchGroup extends FormControl {
	static url = import.meta.url;
	static styles = {
		swatchGroup: './index.css',
	};
	static state = {
		items: [],
		size: 'md',
		// circle: a wrapping row of dots. tile: an even grid of wide tiles across the group's width.
		shape: 'circle',
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'value',
			'items',
			'shape',
			'disabled',
			'formDisabled',
		], this.reapplyRows);
		this.observe('shape', this.syncHostShape);
		this.syncHostShape();
	}
	shapeName() {
		return this.state.shape === 'tile' ? 'tile' : 'circle';
	}
	tiled() {
		return this.shapeName() === 'tile';
	}
	flows() {
		return !this.tiled();
	}
	flowDirection() {
		return this.tiled() ? '' : 'row';
	}
	// A tile group fills its parent's width; a circle group sits inline.
	syncHostShape() {
		this.dataset.shape = this.shapeName();
	}
	isActive(value) {
		return this.state.value === value;
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	/*
	 * Paint for one swatch. The list merges it and does not write the item.
	 */
	rowState(item) {
		return {
			active: this.isActive(item?.value),
			shape: this.shapeName(),
			disabled: this.controlDisabled() || item?.disabled === true,
		};
	}
	/**
	 * The active swatch, or the first swatch.
	 * @returns {HTMLButtonElement|null} The button a bubble can focus.
	 */
	validityAnchor() {
		return activeRowButton(this, 'ui-swatch');
	}
	handleSelect(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const value = domEvent.detail?.data?.value;
		if (value === undefined) {
			return;
		}
		if (this.state.value === value) {
			return;
		}
		this.state.value = value;
		this.emit('swatch-group:change', {
			value,
		});
	}
	swatchKey(item) {
		return item.value;
	}
	render() {
		this.html`
			<div
				class="swatch-group"
				data-direction=${this.flowDirection}
				?data-inline=${this.flows}
				?data-wrap=${this.flows}
				?data-grid=${this.tiled}
				?data-disabled=${this.controlDisabled}
				data-align="center"
				data-gap="sm"
				data-size=${SIZES.has(this.state.size) ? this.state.size : 'md'}
				role="group"
				@swatch:select=${this.handleSelect}>
				${this.list('items', UISwatch, {
					keyFn: this.swatchKey,
					rowState: this.rowState,
				})}
			</div>
		`;
	}
}
customElements.define('ui-swatch-group', UISwatchGroup);
