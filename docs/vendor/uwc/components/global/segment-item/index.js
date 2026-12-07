/**
 * <i0-component name="segment-item" tag="ui-segment-item" version="1.2.5">
 *
 * NAME: segment-item
 * TAG: ui-segment-item
 * VERSION: 1.2.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-segment-item — one cell of a ui-segment-strip. One grid with named
 * areas holds the icon, the label and value, and the description, and a
 * layout only swaps those areas. The strip writes layout, iconFrame,
 * align, selectable and selected through row state. The tag is rarely
 * written by hand.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-segment-item .state.icon=${'activity'} .state.label=${'TPS'} .state.value=${'9,410'}
 *     .state.hint=${'peak'} .state.description=${'24h high watermark.'}></ui-segment-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UISegmentItem } from './index.js';
 *   const cell = new UISegmentItem({ label: 'Uptime', value: '99.98%', tone: 'success' });
 *   document.body.append(cell);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * segment-item:select
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-segment-strip
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
export class UISegmentItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		segmentItem: './index.css',
	};
	static state = {
		id: '',
		label: '',
		value: '',
		description: '',
		hint: '',
		icon: '',
		tone: 'accent',
		href: '',
		interactive: false,
		muted: false,
		/*
		 * The strip writes these through row state. layout: inline (the words
		 * beside the icon), split (the icon, label and value on one row, the
		 * description across the whole cell under them) or stacked (the icon
		 * above the words). iconFrame: tile, circle or none. align: start or
		 * center; center centres a stacked cell.
		 */
		layout: 'inline',
		iconFrame: 'tile',
		align: 'start',
		// A press keeps a selectable cell picked; selected is whether it is.
		selectable: false,
		selected: false,
		/* The strip sets this while the author or the form has disabled it. */
		disabled: false,
	};
	get isLink() {
		return Boolean(String(this.state.href || '').trim());
	}
	get isInteractive() {
		return this.state.interactive === true || this.isLink;
	}
	get hideIcon() {
		return !String(this.state.icon || '').trim();
	}
	get hideValue() {
		return !String(this.state.value ?? '').trim();
	}
	get hideDescription() {
		return !String(this.state.description || '').trim();
	}
	get hideHint() {
		return !String(this.state.hint || '').trim();
	}
	get isCentered() {
		return this.state.layout === 'stacked' && this.state.align === 'center';
	}
	// The grid centres its parts only for a centred stacked cell.
	justifyItems() {
		return this.isCentered ? 'center' : null;
	}
	headJustify() {
		return this.isCentered ? 'center' : 'between';
	}
	// A selectable cell is a toggle; any other cell says nothing about pressed.
	pressedText() {
		return this.state.selectable === true ? String(this.state.selected === true) : null;
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'interactive',
			'href',
		], this.syncInteractiveAttr);
		this.syncInteractiveAttr();
	}
	/*
	 * House hover language keys off [data-interactive]. The painted
	 * surface is the inner .segment-item (data-hover=wash); the host
	 * carries the same hook so a probe of the custom element sees it.
	 */
	syncInteractiveAttr() {
		this.toggleAttribute('data-interactive', this.isInteractive);
	}
	/*
	 * The strip's glide pill sits under a selected cell, so that cell paints no
	 * wash of its own over the same shape.
	 */
	hoverToken() {
		return this.isInteractive && this.state.selected !== true ? 'wash' : '';
	}
	// The value's whole text. tooltipCut shows it only while the cell cuts it, so a value that fits never repeats itself.
	valueTip() {
		return String(this.state.value ?? '');
	}
	handleClick(domEvent) {
		if (this.state.interactive !== true || this.isLink) {
			return;
		}
		domEvent.preventDefault();
		this.emit('segment-item:select', {
			id: this.state.id,
			value: this.state.value,
			label: this.state.label,
		});
	}
	renderIcon() {
		if (this.hideIcon) {
			return '';
		}
		return this.htmlElement`
			<span class="segment-item-icon" aria-hidden="true">
				<ui-icon .state.name=${this.state.icon} .state.size=${'md'}></ui-icon>
			</span>
		`;
	}
	renderHint() {
		if (this.hideHint) {
			return '';
		}
		return this.htmlElement`<span class="segment-item-hint">${this.state.hint}</span>`;
	}
	renderValue() {
		if (this.hideValue) {
			return '';
		}
		return this.htmlElement`<span class="segment-item-value truncate" tooltip=${this.valueTip} tooltipVerbatim tooltipCut>${this.state.value}</span>`;
	}
	/*
	 * The label and the value. Beside the icon in inline and split, under it in
	 * stacked.
	 */
	renderMain() {
		return this.htmlElement`
			<span class="segment-item-main" data-direction="column" data-gap="xs">
				<span class="segment-item-head" data-direction="row" data-wrap data-align="baseline" data-justify=${this.headJustify} data-row-gap="xs" data-column-gap="sm">
					<span class="segment-item-label">${this.state.label}</span>
					${this.renderHint}
				</span>
				${this.renderValue}
			</span>
		`;
	}
	// Under the label and value in inline, across the whole cell in split and stacked.
	renderDescription() {
		if (this.hideDescription) {
			return '';
		}
		return this.htmlElement`
			<span class="segment-item-description">${this.state.description}</span>
		`;
	}
	render() {
		if (this.isLink) {
			this.html`
				<div class="segment-item-frame" role="listitem" data-direction="row">
					<a class="segment-item" data-grid
						data-layout=${this.state.layout}
						data-icon-frame=${this.state.iconFrame}
						data-justify-items=${this.justifyItems}
						?data-iconless=${this.hideIcon}
						data-hover=${this.hoverToken}
						data-tone=${this.state.tone || 'accent'}
						?data-interactive=${this.isInteractive}
						href=${this.state.href}>
						${this.renderIcon}
						${this.renderMain}
						${this.renderDescription}
					</a>
				</div>
			`;
			return;
		}
		if (this.isInteractive) {
			this.html`
				<div class="segment-item-frame" role="listitem" data-direction="row">
					<button #button type="button" class="segment-item" data-grid
						?disabled=${this.state.disabled}
						data-layout=${this.state.layout}
						data-icon-frame=${this.state.iconFrame}
						data-justify-items=${this.justifyItems}
						?data-iconless=${this.hideIcon}
						data-hover=${this.hoverToken}
						data-tone=${this.state.tone || 'accent'}
						?data-interactive=${this.isInteractive}
						aria-pressed=${this.pressedText}
						@click=${this.handleClick}>
						${this.renderIcon}
						${this.renderMain}
						${this.renderDescription}
					</button>
				</div>
			`;
			return;
		}
		this.html`
			<div class="segment-item" data-grid
				data-layout=${this.state.layout}
				data-icon-frame=${this.state.iconFrame}
				data-justify-items=${this.justifyItems}
				?data-iconless=${this.hideIcon}
				data-tone=${this.state.tone || 'accent'}
				role="listitem">
				${this.renderIcon}
				${this.renderMain}
				${this.renderDescription}
			</div>
		`;
	}
}
customElements.define('ui-segment-item', UISegmentItem);
