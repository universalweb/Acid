/**
 * <i0-component name="price-plan" tag="ui-price-plan" version="1.1.2">
 *
 * NAME: price-plan
 * TAG: ui-price-plan
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-price-plan — one pricing tier. A ui-surface holding an index and
 * an eyebrow, a title, a display price with its cadence, a rule,
 * plus-marked features, an optional seat stepper with its total, and
 * one full-width action on the foot. The accent at full strength and
 * ink each bring a button that reads on them.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-surface data-direction="column" data-gap="none" .state.padding=${'none'} .state.radius=${'lg'} .state.border=${true}>
 *   <ui-grid .state.columns=${0} .state.minimumColumnWidth=${'18rem'} .state.gap=${'none'}>
 *     <ui-price-plan
 *       .state.index=${'01'}
 *       .state.eyebrow=${'Recommended'}
 *       .state.heading=${'Solo'}
 *       .state.tone=${'accent'}
 *       .state.fill=${'solid'}
 *       .state.radius=${'none'}
 *       .state.amount=${399}
 *       .state.cadence=${'Once'}
 *       .state.features=${this.state.soloFeatures}
 *       .state.actionLabel=${'Get instant access'}
 *       @price-plan:action=${this.handleSolo}></ui-price-plan>
 *     <ui-price-plan
 *       .state.index=${'02'}
 *       .state.eyebrow=${'For teams'}
 *       .state.heading=${'Team'}
 *       .state.tone=${'ink'}
 *       .state.radius=${'none'}
 *       .state.amount=${249}
 *       .state.cadence=${'Per seat / year'}
 *       .state.quantity=${this.state.seats}
 *       .state.features=${this.state.teamFeatures}
 *       .state.actionLabel=${'Get team access'}
 *       @price-plan:quantity=${this.handleSeats}
 *       @price-plan:action=${this.handleTeam}></ui-price-plan>
 *   </ui-grid>
 * </ui-surface>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // price-plan:quantity detail.data is value. The parent writes the seat count.
 * // price-plan:action carries no fields.
 * static state = {
 *   seats: 5,
 *   picked: '',
 *   soloFeatures: [
 *     'One seat',
 *     'The archive',
 *   ],
 *   teamFeatures: [
 *     'Shared seats',
 *     'The archive',
 *   ],
 * };
 * handleSeats(domEvent) {
 *   this.state.seats = domEvent.detail.data.value;
 * }
 * handleSolo() {
 *   this.state.picked = 'solo';
 * }
 * handleTeam() {
 *   this.state.picked = 'team';
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * price-plan:quantity
 * price-plan:action
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-surface
 * ui-price
 * ui-list
 * ui-number-stepper
 * ui-button
 * ui-divider
 * ui-grid
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/divider/index.js';
import 'uwc/icon/index.js';
import 'uwc/list/index.js';
import 'uwc/list-item/index.js';
import 'uwc/number-stepper/index.js';
import 'uwc/price/index.js';
import 'uwc/surface/index.js';
import 'uwc/text/index.js';
import { componentHTML, WebComponent } from 'uwc';
import { blank } from 'uwc/core/format/text.js';
import { isArray, isNumber, isString } from 'uwc/core/utilities.js';
export class UIPricePlan extends WebComponent {
	static url = import.meta.url;
	static styles = {
		'price-plan': './index.css',
	};
	static state = {
		index: '',
		eyebrow: '',
		heading: '',
		text: '',
		amount: 0,
		currency: 'USD',
		cadence: '',
		features: [],
		quantity: 0,
		seatsLabel: 'Seats',
		note: '',
		actionLabel: '',
		href: '',
		tone: 'panel',
		fill: 'wash',
		radius: 'lg',
		// The border takes the theme's hover colour while the pointer is over the plan or focus is inside it. A plan with no border has none to light.
		hoverBorder: false,
	};
	amountValue() {
		const amount = Number(this.state.amount);
		if (!Number.isFinite(amount)) {
			return 0;
		}
		return amount;
	}
	quantityValue() {
		const quantity = this.state.quantity;
		if (!isNumber(quantity) || !(quantity > 0)) {
			return 0;
		}
		return quantity;
	}
	/*
	 * The two full-strength fills. The sheet gives each one a button that
	 * reads on it. Every other tone keeps the theme's primary button.
	 */
	face() {
		if (this.state.tone === 'ink') {
			return 'ink';
		}
		if (this.state.tone === 'accent' && this.state.fill === 'solid') {
			return 'accent';
		}
		return 'panel';
	}
	/*
	 * The theme panel draws its own border. A flush plan (radius none) shares
	 * one frame with its neighbours, and that frame draws the one border. A
	 * full-strength fill needs none.
	 */
	bordered() {
		return this.face() === 'panel' && this.state.radius !== 'none';
	}
	handleQuantity(domEvent) {
		this.emit('price-plan:quantity', {
			value: domEvent.detail.data.value,
		});
	}
	handleAction() {
		this.emit('price-plan:action', {});
	}
	featureRow(feature) {
		const label = isString(feature) ? feature : '';
		return componentHTML`
			<ui-list-item>
				<ui-icon slot="mark" .state.name=${'plus'}></ui-icon>
				<span>${label}</span>
			</ui-list-item>
		`;
	}
	featureList() {
		const features = this.state.features;
		if (!isArray(features) || features.length === 0) {
			return '';
		}
		return this.htmlElement`
			<ui-list class="plan-features plan-copy" part="features" variant="plain">${this.list('features', this.featureRow)}</ui-list>
		`;
	}
	/*
	 * The seat line is display math: quantity times amount. The caller owns
	 * quantity and writes it back from price-plan:quantity.
	 */
	seats() {
		if (this.quantityValue() === 0) {
			return '';
		}
		return this.htmlElement`
			<div class="plan-seats" part="seats" data-direction="column" data-gap="sm">
				<div data-direction="row" data-align="center" data-justify="between" data-gap="md">
					<ui-text class="plan-copy" .state.text=${this.state.seatsLabel} .state.variant=${'overline'} .state.tone=${'muted'}></ui-text>
					<ui-number-stepper class="plan-stepper" .state.value=${this.quantityValue()} .state.min=${1} @number-stepper:change=${this.handleQuantity}></ui-number-stepper>
				</div>
				<div class="plan-copy" data-direction="row" data-align="baseline" data-gap="xs" data-wrap>
					<ui-price .state.amount=${this.quantityValue() * this.amountValue()} .state.currency=${this.state.currency} .state.size=${'md'} .state.trim=${true}></ui-price>
					${this.notePart}
				</div>
			</div>
		`;
	}
	notePart() {
		if (blank(this.state.note)) {
			return '';
		}
		return this.htmlElement`<ui-text .state.text=${this.state.note} .state.variant=${'caption'} .state.tone=${'muted'}></ui-text>`;
	}
	indexPart() {
		if (blank(this.state.index)) {
			return '';
		}
		return this.htmlElement`<ui-text part="index" .state.text=${this.state.index} .state.variant=${'mono'} .state.tone=${'muted'}></ui-text>`;
	}
	eyebrowPart() {
		if (blank(this.state.eyebrow)) {
			return '';
		}
		return this.htmlElement`<ui-text part="eyebrow" .state.text=${this.state.eyebrow} .state.variant=${'overline'}></ui-text>`;
	}
	// The top row is out while both of its lines are.
	topPart() {
		if (blank(this.state.index) && blank(this.state.eyebrow)) {
			return '';
		}
		return this.htmlElement`
			<div class="plan-top plan-copy" data-direction="row" data-align="center" data-justify="between" data-gap="sm">
				${this.indexPart}
				${this.eyebrowPart}
			</div>`;
	}
	headingPart() {
		if (blank(this.state.heading)) {
			return '';
		}
		return this.htmlElement`<ui-text part="heading" .state.text=${this.state.heading} .state.variant=${'h2'}></ui-text>`;
	}
	textPart() {
		if (blank(this.state.text)) {
			return '';
		}
		return this.htmlElement`<ui-text part="text" .state.text=${this.state.text} .state.tone=${'muted'}></ui-text>`;
	}
	actionPart() {
		if (blank(this.state.actionLabel)) {
			return '';
		}
		return this.htmlElement`<ui-button class="plan-action" part="action" .state.fullwidth=${true} .state.size=${'lg'} .state.tone=${'primary'} .state.text=${this.state.actionLabel} .state.trailicon=${'arrow-right'} .state.href=${this.state.href} @button:click=${this.handleAction}></ui-button>`;
	}
	render() {
		this.html`
			<ui-surface class="plan" part="surface" data-face=${this.face()} .state.tone=${this.state.tone} .state.fill=${this.state.fill} .state.radius=${this.state.radius} .state.padding=${'xl'} .state.border=${this.bordered()} .state.hoverBorder=${this.state.hoverBorder}>
				<div class="plan-body" data-direction="column" data-gap="md">
					${this.topPart}
					<div class="plan-head plan-copy" data-direction="column" data-gap="xs">
						${this.headingPart}
						${this.textPart}
					</div>
					<ui-price class="plan-copy" part="price" .state.amount=${this.amountValue()} .state.currency=${this.state.currency} .state.size=${'display'} .state.cadence=${this.state.cadence} .state.trim=${true}></ui-price>
					<ui-divider class="plan-rule" .state.decorative=${true}></ui-divider>
					${this.featureList}
					${this.seats}
					<span class="plan-spacer" data-grow></span>
					${this.actionPart}
				</div>
			</ui-surface>
		`;
	}
}
customElements.define('ui-price-plan', UIPricePlan);
