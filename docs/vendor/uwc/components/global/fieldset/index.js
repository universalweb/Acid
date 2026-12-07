/**
 * <i0-component name="fieldset" tag="ui-fieldset" version="1.1.4">
 *
 * NAME: fieldset
 * TAG: ui-fieldset
 * VERSION: 1.1.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-fieldset — legend + optional toggleable body. Semantic
 * fieldset/legend. Public state key is `legend` (`heading` aliases it).
 * The legend sits on the top border, which runs on both sides of it,
 * toggleable or not. When toggleable, the legend is a button, the whole
 * top band presses it, and it emits fieldset:toggle { open }.
 * legendAlign and toggleAlign place the text and the control on start,
 * center, or end. An empty toggleAlign keeps the control with the
 * legend, after the text. icon / iconCollapsed swap the indicator; omit
 * both for a rotating chevron.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-fieldset .state.legend=${'Shipping'}>
 *   <ui-field .state.label=${'City'}>
 *     <ui-input
 *       .state.value=${this.state.city}
 *       @input:input=${this.handleCity}></ui-input>
 *   </ui-field>
 * </ui-fieldset>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // input:input detail.data is value.
 * static state = {
 *   city: '',
 * };
 * handleCity(domEvent) {
 *   this.state.city = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * fieldset:toggle { open }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
let fieldsetSeq = 0;
function fieldsetPlace(value, fallback) {
	if (value === 'start' || value === 'center' || value === 'end') {
		return value;
	}
	return fallback;
}
export class UIFieldset extends WebComponent {
	static url = import.meta.url;
	static styles = {
		fieldset: './index.css',
	};
	static state = {
		heading: '',
		get legend() {
			return this.state.heading;
		},
		set legend(value) {
			this.state.heading = value;
		},
		toggleable: false,
		open: true,
		disabled: false,
		icon: '',
		iconCollapsed: '',
		/**
		 * start | center | end. An empty toggleAlign sits in the legend's
		 * slot, after the text, so the pair stays one cluster.
		 * @engram i0://engram/atom/dashdp5eup2g3atad4fu2hexlz
		 */
		legendAlign: 'start',
		toggleAlign: '',
	};
	onInit() {
		fieldsetSeq += 1;
		this.panelId = `ui-fieldset-${fieldsetSeq}`;
		this.legendId = `${this.panelId}-legend`;
	}
	usesIconSwap() {
		return Boolean(this.state.icon && this.state.iconCollapsed);
	}
	isBodyOpen() {
		return this.state.toggleable !== true || this.state.open !== false;
	}
	isBodyClosed() {
		return this.state.toggleable === true && this.state.open === false;
	}
	expandedFlag() {
		if (this.state.open === false) {
			return 'false';
		}
		return 'true';
	}
	toggleIconName() {
		if (this.state.open === false) {
			return this.state.iconCollapsed || this.state.icon || 'chevron-down';
		}
		return this.state.icon || 'chevron-down';
	}
	legendAlignToken() {
		return fieldsetPlace(this.state.legendAlign, 'start');
	}
	toggleAlignToken() {
		return fieldsetPlace(this.state.toggleAlign, this.legendAlignToken());
	}
	/*
	 * Beside the legend, toggleAlign start leads the text. Any other pair
	 * keeps the control after the text.
	 */
	iconOrder() {
		if (this.state.toggleAlign === 'start' && this.legendAlignToken() === this.toggleAlignToken()) {
			return 'first';
		}
		return '';
	}
	// The control's own place on the border when it is parked away from the legend; '' keeps it beside the text.
	chevronPlace() {
		const place = this.toggleAlignToken();
		return place === this.legendAlignToken() ? '' : place;
	}
	toggle() {
		if (this.state.disabled || !this.state.toggleable) {
			return;
		}
		const nextOpen = !this.state.open;
		this.state.open = nextOpen;
		this.emit('fieldset:toggle', {
			open: nextOpen,
		});
	}
	handleTrigger() {
		this.toggle();
	}
	render() {
		this.html`
			<fieldset class="fieldset"
				?data-toggleable=${this.state.toggleable === true}
				?data-open=${this.isBodyOpen}
				?data-disabled=${this.state.disabled}
				?data-icon-swap=${this.usesIconSwap}>
				<legend class="fieldset-legend" id=${this.legendId} data-legend-align=${this.legendAlignToken}>
					${this.triggerPart()}
					${this.staticLabelPart}
				</legend>
				<div class="fieldset-body" data-collapse ?data-open=${this.isBodyOpen} id=${this.panelId} role="region" aria-labelledby=${this.legendId} ?inert=${this.isBodyClosed}>
					<div class="fieldset-inner" data-collapse-inner>
						<div class="fieldset-pad"><slot></slot></div>
					</div>
				</div>
			</fieldset>
		`;
	}
	// The toggle button is in the DOM only while the fieldset is toggleable. It reads the panel id, a plain field, so it is called.
	triggerPart() {
		if (this.state.toggleable !== true) {
			return '';
		}
		return this.htmlElement`
			<button type="button" class="fieldset-trigger" data-direction="row" data-inline data-align="center" data-gap="xs" data-hover="wash"
				?disabled=${this.state.disabled}
				aria-expanded=${this.expandedFlag}
				aria-controls=${this.panelId}
				@click=${this.handleTrigger}>
				<span class="fieldset-label">${this.state.heading}</span>
				<ui-icon class="fieldset-chevron" aria-hidden="true" data-order=${this.iconOrder} data-place=${this.chevronPlace} .state.name=${this.toggleIconName} .state.size=${'sm'}></ui-icon>
			</button>
		`;
	}
	// The plain heading is in the DOM only while the fieldset is not toggleable.
	staticLabelPart() {
		if (this.state.toggleable === true) {
			return '';
		}
		return this.htmlElement`<span class="fieldset-label fieldset-static" data-direction="row" data-inline data-align="center" data-gap="xs">${this.state.heading}</span>`;
	}
}
customElements.define('ui-fieldset', UIFieldset);
