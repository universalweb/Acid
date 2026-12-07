/**
 * <i0-component name="radio-group" tag="ui-radio-group" version="1.2.7">
 *
 * NAME: radio-group
 * TAG: ui-radio-group
 * VERSION: 1.2.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-radio-group — A set of radio buttons for picking one option. It is
 * a managed wrapper over native radio inputs. The whole point vs
 * ui-toggle-group (a segmented JS selector) is that this leans on the
 * platform: native single-select grouping + arrow-key roving + a11y
 * come free, scoped inside this one shadow root, so a constant `name`
 * is safe. layout tile floats each option as a metro part in a grid
 * that reflows, with a 16rem minimum column. The checked tile fills
 * with --metro-hue and draws in --metro-ink. One glide ring follows the
 * pointer and the keys, and a press scales it with the tile.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-radio-group
 *   .state.name=${'plan'}
 *   .state.legend=${'Plan'}
 *   .state.value=${this.state.plan}
 *   .state.items=${this.state.plans}
 *   @radio-group:change=${this.handlePlan}></ui-radio-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // radio-group:change detail.data is value.
 * // Each item is one ui-radio-option. The group draws the rows.
 * static state = {
 *   plan: 'pro',
 *   plans: [
 *     {
 *       value: 'free',
 *       label: 'Free',
 *     },
 *     {
 *       value: 'pro',
 *       label: 'Pro',
 *       description: 'For a team',
 *     },
 *   ],
 * };
 * handlePlan(domEvent) {
 *   this.state.plan = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * radio-group:change { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	FormControl, GlidePill, layoutBox, ResizeWatch,
} from 'uwc';
import { GlideFollow } from 'uwc/core/indicator/glideFollow.js';
import { UIRadioOption } from 'uwc/radio-option/index.js';
export class UIRadioGroup extends FormControl {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		metro: '../../core/metro/metro.css',
		radioGroup: './index.css',
	};
	static state = {
		items: [],
		legend: '',
		orientation: 'vertical',
		size: 'md',
		tone: 'info',
		/*
		 * ring is the hollow control with a dot. solid fills the whole circle.
		 * settle is the dot's own spring. fly carries one filled thumb from
		 * the circle that was picked to the one just picked. pop shrinks the
		 * circle that was picked, then grows the new one where it was clicked.
		 */
		mark: 'ring',
		motion: 'settle',
		/*
		 * '' is the list. tile floats each option as a metro part in a grid
		 * that reflows: the mark in a disc, the label large at the foot, and
		 * only the checked tile lit in the bold hue (--metro-hue). One glide
		 * ring marks the tile under the pointer or the keys.
		 */
		layout: '',
	};
	// The tile layout's glide ring, and which tile it marks.
	pillGlide = new GlidePill({
		fit: 'box',
	});
	glideFollow = new GlideFollow(this);
	onConnect() {
		super.onConnect();
		this.observe([
			'size',
			'tone',
			'mark',
			'motion',
		], this.syncHostAttrs);
		this.syncHostAttrs();
		this.observe([
			'layout',
			'value',
		], this.reapplyOptionFlags);
	}
	// An option reads tile and lit from its owner, so a change of either reaches every option.
	reapplyOptionFlags() {
		this.list('items')?.reapplyRowState();
		if (!this.isTile()) {
			this.hidePill();
		}
	}
	/**
	 * The owner's flags on one option: whether it is a tile, and whether it is
	 * the lit (checked) tile.
	 * @param {object} item - The option's item.
	 * @returns {{tile:boolean, lit:boolean}} The flags.
	 */
	optionFlags(item) {
		const tile = this.isTile();
		return {
			tile,
			lit: tile && String(item?.value ?? '') === String(this.state.value ?? ''),
		};
	}
	syncHostAttrs() {
		this.dataset.size = this.state.size || 'md';
		this.dataset.tone = this.state.tone || 'info';
		this.placeThumb();
	}
	onMount() {
		this.syncChecked();
		super.onMount();
		/*
		 * The first report comes once the rows have a box, and every later one
		 * (a wrap, a wider column) re-places the thumb where it rests.
		 */
		this.optionsWatch ??= new ResizeWatch(this, 'onOptionsResize');
		this.optionsWatch.observe(this.refs.options);
		/*
		 * Imperative reconcile keeps `value` OUT of the render path (no rebuild on
		 * click). Async so an items-driven re-render lands its inputs first.
		 */
		this.observeAsync('value', this.syncChecked);
		this.observeAsync('items', this.syncChecked);
	}
	syncChecked() {
		const inputs = this.refs.group?.querySelectorAll('input[type="radio"]');
		if (!inputs) {
			return;
		}
		const value = String(this.state.value);
		const inputsLength = inputs.length;
		for (let index = 0; index < inputsLength; index += 1) {
			inputs[index].checked = inputs[index].value === value;
		}
		this.placeThumb();
	}
	markName() {
		if (this.state.mark === 'solid') {
			return 'solid';
		}
		return 'ring';
	}
	motionName() {
		if (this.state.motion === 'fly' || this.state.motion === 'pop') {
			return this.state.motion;
		}
		return 'settle';
	}
	checkedControl() {
		const selected = String(this.state.value ?? '');
		const options = this.findComponents('ui-radio-option');
		const count = options.length;
		for (let index = 0; index < count; index += 1) {
			const option = options[index];
			if (String(option.state.value) === selected) {
				return option.querySelector('.radio-control');
			}
		}
		return null;
	}
	onDisconnect() {
		this.optionsWatch?.disconnect();
		this.glideFollow.reset();
		this.hidePill();
		super.onDisconnect();
	}
	isTile() {
		return this.state.layout === 'tile';
	}
	layoutName() {
		return this.isTile() ? 'tile' : 'list';
	}
	/* The pill stays a hidden attribute (keep:motion): GlidePill holds the element and measures against it, and lightItem reads refs.pill. */
	pillHidden() {
		return !this.isTile();
	}
	/**
	 * GlideFollow's answer: the ring glides onto a tile. A disabled tile and
	 * the list layout keep it where it is.
	 * @param {HTMLElement} item - The ui-radio-option under the pointer or the keys.
	 * @returns {void}
	 */
	lightItem(item) {
		if (!this.isTile() || item?.state?.disabled === true || this.pillGlide.marks(item)) {
			return;
		}
		this.pillGlide.light(this.refs.pill, item, [this.refs.options]);
	}
	hidePill() {
		this.pillGlide.hide();
	}
	handleTileOver(domEvent) {
		if (this.isTile()) {
			this.glideFollow.pointerOver(domEvent, [this.refs.options]);
		}
	}
	handleTileLeave() {
		this.glideFollow.pointerLeave();
	}
	handleTileFocus(domEvent) {
		if (this.isTile()) {
			this.glideFollow.focusIn(domEvent, [this.refs.options]);
		}
	}
	handleTileBlur(domEvent) {
		this.glideFollow.focusOut(domEvent, this.refs.options);
	}
	// Tiles reflow in a grid whose columns are at least this wide.
	tileColumn() {
		return this.isTile() ? '16rem' : null;
	}
	onOptionsResize() {
		this.placeThumb(true);
	}
	/*
	 * The dot a ring draws, in the control's own box: the ::after sits 22% in
	 * from the padding edge, inside the border. solid covers the circle.
	 */
	thumbInset(control, width) {
		if (this.markName() === 'solid') {
			return 0;
		}
		const border = parseFloat(getComputedStyle(control).borderLeftWidth) || 0;
		return border + ((width - (border * 2)) * 0.22);
	}
	/**
	 * One thumb for motion fly, read from the checked control in the options
	 * box it is placed in. The first place, a resize and reduced motion land
	 * at once; a pick eases from where the thumb is. Anything but fly leaves
	 * the thumb hidden.
	 * @param {boolean} [snap] - Land with no travel.
	 * @returns {void}
	 */
	placeThumb(snap = false) {
		const thumb = this.refs.thumb;
		const options = this.refs.options;
		if (!thumb || !options) {
			return;
		}
		if (this.motionName() !== 'fly') {
			thumb.style.opacity = '0';
			return;
		}
		const control = this.checkedControl();
		if (!control) {
			thumb.style.opacity = '0';
			return;
		}
		const box = layoutBox(control, options);
		if (box.w < 1) {
			return;
		}
		const inset = this.thumbInset(control, box.w);
		const size = box.w - (inset * 2);
		const x = box.x + inset;
		const y = box.y + inset;
		const key = `${x}:${y}:${size}`;
		if (key === this.thumbKey) {
			return;
		}
		const reduce = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (snap === true || reduce || this.thumbKey === undefined) {
			thumb.style.transition = 'none';
		} else if (thumb.style.transition !== '') {
			// The sheet's transition comes back before the move, from where the thumb rests.
			thumb.style.transition = '';
			thumb.getBoundingClientRect();
		}
		thumb.style.opacity = '1';
		thumb.style.inlineSize = `${size}px`;
		thumb.style.blockSize = `${size}px`;
		thumb.style.translate = `${x}px ${y}px`;
		this.thumbKey = key;
	}
	handleChange(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const input = domEvent.target;
		if (input && input.type === 'radio') {
			// A pick by the reader: from now on each new pick sends out the halo.
			this.dataset.interacted = '';
			this.state.value = input.value;
			this.emit('radio-group:change', {
				value: input.value,
			});
		}
	}
	/**
	 * Chrome's wording for a required radio group.
	 * @returns {string} The valueMissing message.
	 */
	missingMessage() {
		return 'Please select one of these options.';
	}
	/**
	 * The checked radio, or the first when none is picked.
	 * The options keep their own shadow name.
	 * @returns {HTMLInputElement|null} The input a bubble can focus.
	 */
	validityAnchor() {
		const options = this.findComponents('ui-radio-option');
		const count = options.length;
		if (count === 0) {
			return null;
		}
		const selected = String(this.state.value ?? '');
		if (selected !== '') {
			for (let index = 0; index < count; index += 1) {
				const option = options[index];
				if (String(option.state.value) === selected) {
					return option.refs?.input ?? null;
				}
			}
		}
		return options[0].refs?.input ?? null;
	}
	optionKey(item) {
		return item.key ?? item.value ?? item.label;
	}
	groupDirection() {
		if (this.isTile()) {
			return null;
		}
		return this.state.orientation === 'horizontal' ? 'row' : 'column';
	}
	groupWrap() {
		return !this.isTile() && this.state.orientation === 'horizontal';
	}
	groupGap() {
		if (this.isTile()) {
			return 'md';
		}
		return this.state.orientation === 'horizontal' ? null : 'sm';
	}
	renderLegend() {
		return this.state.legend ? this.htmlElement`<legend class="radio-legend">${this.state.legend}</legend>` : '';
	}
	render() {
		this.html`
			<fieldset #group class="radio-group"
				data-orientation=${this.state.orientation}
				data-size=${this.state.size || 'md'}
				data-tone=${this.state.tone || 'info'}
				data-mark=${this.markName}
				data-motion=${this.motionName}
				data-layout=${this.layoutName}
				?disabled=${this.controlDisabled}
				@change=${this.handleChange}>
				${this.renderLegend}
				<div #options class="radio-options"
					data-direction=${this.groupDirection}
					?data-wrap=${this.groupWrap}
					?data-grid=${this.isTile}
					data-minimum-column-width=${this.tileColumn}
					data-gap=${this.groupGap}
					@pointerover=${this.handleTileOver}
					@pointerleave=${this.handleTileLeave}
					@focusin=${this.handleTileFocus}
					@focusout=${this.handleTileBlur}>
					<span class="radio-thumb" #thumb aria-hidden="true"></span>
					<span #pill class="radio-pill glide-pill metro-ring" data-pace="fast" aria-hidden="true" ?hidden=${this.pillHidden}></span>
					${this.list('items', UIRadioOption, {
						keyFn: this.optionKey,
						rowState: this.optionFlags,
					})}
				</div>
			</fieldset>
		`;
	}
}
customElements.define('ui-radio-group', UIRadioGroup);
