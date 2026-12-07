/**
 * <i0-component name="checkbox" tag="ui-checkbox" version="1.8.1">
 *
 * NAME: checkbox
 * TAG: ui-checkbox
 * VERSION: 1.8.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Binary toggle engine on a native checkbox. variant:'switch' paints a
 * track+thumb; ui-switch is that preset (role=switch, switch:change).
 * cycle:'tri'|'quad' already walks a closed mark vocabulary — there is
 * no missing arbitrary-state checkbox. A switch has two positions, so
 * it is always binary: cycle, mark and indeterminate are the box's.
 * layout tile floats the box as a metro part. A checked tile fills
 * solid, and a switch in it draws in the tile's ink and hue.
 * glideHover, which an owner sets when its glide ring draws the hover,
 * takes effect only with tile.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-checkbox .state.label=${'I agree'} .state.checked=${this.state.agree}
 *     @checkbox:change=${this.handleAgree}></ui-checkbox>
 *   <ui-checkbox .state.cycle=${'quad'} .state.mark=${'empty'} .state.label=${'Review'}></ui-checkbox>
 *   <ui-switch .state.checked=${this.state.darkMode} .state.label=${'Dark mode'}
 *     @switch:change=${this.handleToggle}></ui-switch>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UICheckbox } from './index.js';
 *   const host = new UICheckbox({ label: 'I agree', checked: false });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * checkbox:change { checked, indeterminate, mark:string, value:string }
 * switch:change { checked, indeterminate, mark:string, value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	bindSlotChange,
	CheckableControl,
	composeAria,
	isSlotFilled,
	MARK_EMPTY,
	MARK_ICONS,
	MARK_NEGATIVE,
	MARK_PARTIAL,
	MARK_POSITIVE,
	normalizeMark,
} from 'uwc';
import { isString } from 'uwc/core/utilities.js';
import { entranceRecipe } from 'uwc/icon/index.js';
const GRAPHEMES = new Intl.Segmenter(undefined, {
	granularity: 'grapheme',
});
const CYCLE_BINARY = 'binary';
const CYCLE_TRI = 'tri';
const CYCLE_QUAD = 'quad';
const MARKS_BINARY = [
	MARK_EMPTY,
	MARK_POSITIVE,
];
const MARKS_TRI = [
	MARK_EMPTY,
	MARK_PARTIAL,
	MARK_POSITIVE,
];
const MARKS_QUAD = [
	MARK_EMPTY,
	MARK_PARTIAL,
	MARK_NEGATIVE,
	MARK_POSITIVE,
];
/*
 * Each default mark arrives its own way, through the ui-icon entrance made
 * for its glyph: the check is ticked, the dash grows from its centre, the
 * cross grows out from where its strokes meet.
 */
const MARK_ENTRANCE = Object.freeze({
	positive: entranceRecipe(MARK_ICONS.positive),
	partial: entranceRecipe(MARK_ICONS.partial),
	negative: entranceRecipe(MARK_ICONS.negative),
});
function normalizeCycle(cycle) {
	if (cycle === CYCLE_QUAD || cycle === 4 || cycle === 'four') {
		return CYCLE_QUAD;
	}
	if (cycle === CYCLE_TRI || cycle === 3 || cycle === 'ternary') {
		return CYCLE_TRI;
	}
	return CYCLE_BINARY;
}
function sequenceFor(cycle) {
	if (cycle === CYCLE_QUAD) {
		return MARKS_QUAD;
	}
	if (cycle === CYCLE_TRI) {
		return MARKS_TRI;
	}
	return MARKS_BINARY;
}
export class UICheckbox extends CheckableControl {
	static url = import.meta.url;
	static styles = {
		metro: '../../core/metro/metro.css',
		checkbox: './index.css',
	};
	static state = {
		checked: false,
		indeterminate: false,
		/*
		 * Visual mark. Binary derives this from checked/indeterminate.
		 * Tri/quad treat it as the source of truth.
		 */
		mark: MARK_EMPTY,
		cycle: CYCLE_BINARY,
		// Error / invalid chrome (aria-invalid on the native input).
		invalid: false,
		size: 'md',
		label: '',
		// Secondary line under the label (Description).
		description: '',
		/*
		 * Author aria. A painted label names the control. label here names
		 * one that has no painted label, and replaces that painted name.
		 */
		aria: {},
		value: 'on',
		variant: 'checkbox',
		/*
		 * Switch track shape. pill is the stadium. pinch is two round lobes
		 * joined by a narrow waist, and the thumb squeezes through it.
		 */
		shape: 'pill',
		/*
		 * Switch direction. horizontal runs the track. vertical turns it a
		 * quarter turn counter-clockwise, so off sits at the bottom and on
		 * at the top.
		 */
		orientation: 'horizontal',
		/*
		 * Switch colours. classic: a grey track off, the system green on, a
		 * white thumb in both positions. accent: the on track takes the accent
		 * and the on thumb the ink that reads on it. mono: the on track takes
		 * the text colour and the on thumb the page colour.
		 */
		palette: 'classic',
		/*
		 * Words in a switch track. The word for the current position shows in
		 * the part of the track the thumb leaves free.
		 */
		offText: '',
		onText: '',
		/*
		 * Words naming what each position of a switch means, shown together:
		 * off at the start end, on at the far end. sidePlacement puts them
		 * beside the switch, above each end, or below each end.
		 */
		offLabel: '',
		onLabel: '',
		sidePlacement: 'beside',
		// Unchecked / checked / indeterminate ui-icon names. Empty = default mark.
		icon: '',
		checkedIcon: '',
		indeterminateIcon: '',
		negativeIcon: '',
		layout: '',
		// A tile under its owner's glide ring: the ring draws the hover, not the tile's rim.
		glideHover: false,
		/*
		 * Per-mark paint. Each writes the matching inherited custom
		 * property (--checkbox-*-color); CSS paints fill and border from that
		 * one token and derives a contrasting glyph ink from its lightness.
		 * Empty string removes the token.
		 */
		emptyColor: '',
		checkedColor: '',
		indeterminateColor: '',
		negativeColor: '',
		/*
		 * A switch thumb per position (--checkbox-thumb, --checkbox-thumb-on).
		 * The thumb shifts from one to the other as it travels.
		 */
		thumbColor: '',
		checkedThumbColor: '',
		/*
		 * The mark slots that hold content: icon, checked, indeterminate,
		 * negative. Written by syncSlotFlags so each default mark's spot sees
		 * the slot that replaces it.
		 */
		filledSlots: [],
	};
	onConnect() {
		super.onConnect();
		this.observe('layout', this.syncLayout, {
			immediate: true,
		});
		this.observe([
			'emptyColor',
			'checkedColor',
			'indeterminateColor',
			'negativeColor',
			'thumbColor',
			'checkedThumbColor',
		], this.syncStateColors);
		this.syncStateColors();
	}
	/**
	 * The native checkbox. The bubble focuses it.
	 * @returns {HTMLInputElement|null} The input.
	 */
	validityAnchor() {
		return this.refs.input ?? null;
	}
	/**
	 * Host layout flag. The layout observer writes it on the state change.
	 * @returns {void} Nothing.
	 */
	syncLayout() {
		this.dataset.layout = this.state.layout || '';
	}
	syncStateColors() {
		this.applyStateColor('--checkbox-empty-color', this.state.emptyColor);
		this.applyStateColor('--checkbox-positive-color', this.state.checkedColor);
		this.applyStateColor('--checkbox-partial-color', this.state.indeterminateColor);
		this.applyStateColor('--checkbox-negative-color', this.state.negativeColor);
		this.applyStateColor('--checkbox-thumb', this.state.thumbColor);
		this.applyStateColor('--checkbox-thumb-on', this.state.checkedThumbColor);
	}
	applyStateColor(token, color) {
		if (color) {
			this.style.setProperty(token, color);
			return;
		}
		this.style.removeProperty(token);
	}
	get indeterminate() {
		return this.state.indeterminate;
	}
	set indeterminate(value) {
		this.state.indeterminate = Boolean(value);
	}
	changeEvent() {
		if (this.state.variant === 'switch') {
			return 'switch:change';
		}
		return 'checkbox:change';
	}
	switchRole() {
		if (this.state.variant === 'switch') {
			return 'switch';
		}
		return false;
	}
	hasCopy() {
		return Boolean(this.state.label || this.state.description);
	}
	// No label and no description: the copy wrapper stays out of the DOM, so it takes no flex gap in the label row.
	hideCopy() {
		return !this.hasCopy();
	}
	hideThumb() {
		return this.state.variant !== 'switch';
	}
	hasTrackText() {
		return this.state.variant === 'switch' && Boolean(this.state.offText || this.state.onText);
	}
	/*
	 * A single character is a symbol (I, O), not a word.
	 */
	trackGlyph(text) {
		if (isString(text) !== true) {
			return false;
		}
		const segments = GRAPHEMES.segment(text.trim())[Symbol.iterator]();
		const first = segments.next();
		if (first.done !== true) {
			return segments.next().done === true;
		}
		return false;
	}
	/**
	 * Where the side words sit, or nothing when a switch has none. A checkbox
	 * has no sides.
	 * @returns {string|undefined} beside, above or below.
	 */
	sidesPlacement() {
		if (this.state.variant !== 'switch' || !(this.state.offLabel || this.state.onLabel)) {
			return undefined;
		}
		return this.state.sidePlacement || 'beside';
	}
	/*
	 * A side word picks its own position. The label around it flips the
	 * switch, so a click on the word for the position already shown is held
	 * back.
	 */
	handleOffSideClick(domEvent) {
		if (this.state.checked !== true) {
			domEvent.preventDefault();
		}
	}
	handleOnSideClick(domEvent) {
		if (this.state.checked === true) {
			domEvent.preventDefault();
		}
	}
	hideSwitchFace() {
		return this.state.variant === 'switch';
	}
	// The name of the slot whose content replaces the shown mark's glyph.
	slotForMark() {
		const mark = this.resolvedMark();
		if (mark === MARK_PARTIAL) {
			return 'indeterminate';
		}
		if (mark === MARK_NEGATIVE) {
			return 'negative';
		}
		if (mark === MARK_POSITIVE) {
			return 'checked';
		}
		return 'icon';
	}
	hasFilledSlot() {
		return this.state.filledSlots.includes(this.slotForMark());
	}
	/*
	 * One indicator per mark. A named icon or a filled per-state slot
	 * replaces that mark's default glyph — they must not stack.
	 */
	hasCustomIndicator() {
		return this.hasNamedIcon() || this.hasFilledSlot();
	}
	hideDefaultFor(mark) {
		if (this.hideSwitchFace()) {
			return true;
		}
		if (this.resolvedMark() !== mark) {
			return true;
		}
		return this.hasCustomIndicator();
	}
	/*
	 * A binary box with the default check keeps that check shown and draws it
	 * with its dash (index.css): checking writes it in, clearing takes it back,
	 * and a pointer over an empty box previews it. A switch, a named glyph, or
	 * a cycle whose next mark is not the check keeps the entrance instead. A
	 * filled checked slot replaces the check, so there is none to draw.
	 */
	drawsCheck() {
		if (this.hideSwitchFace() || this.cycleMode() !== CYCLE_BINARY) {
			return false;
		}
		if (this.state.filledSlots.includes('checked')) {
			return false;
		}
		return !this.state.icon && !this.state.checkedIcon;
	}
	hideCheck() {
		if (this.drawsCheck()) {
			return false;
		}
		return this.hideDefaultFor(MARK_POSITIVE);
	}
	// A drawn check writes itself in, so it plays no entrance; any other check is ticked as it shows.
	checkEntrance() {
		return this.drawsCheck() ? '' : MARK_ENTRANCE.positive;
	}
	hideDash() {
		return this.hideDefaultFor(MARK_PARTIAL);
	}
	hideX() {
		return this.hideDefaultFor(MARK_NEGATIVE);
	}
	hideNamed() {
		if (this.hideSwitchFace()) {
			return true;
		}
		if (!this.hasNamedIcon()) {
			return true;
		}
		return this.hasFilledSlot();
	}
	// A switch has two positions, so it never walks a longer cycle.
	cycleMode() {
		if (this.state.variant === 'switch') {
			return CYCLE_BINARY;
		}
		return normalizeCycle(this.state.cycle);
	}
	// The native mixed flag. A switch has no mixed position, so it is only ever on or off.
	inputIndeterminate() {
		return this.state.variant !== 'switch' && Boolean(this.state.indeterminate);
	}
	resolvedMark() {
		if (this.cycleMode() !== CYCLE_BINARY) {
			return normalizeMark(this.state.mark);
		}
		if (this.inputIndeterminate()) {
			return MARK_PARTIAL;
		}
		if (this.state.checked) {
			return MARK_POSITIVE;
		}
		return MARK_EMPTY;
	}
	indicatorName() {
		const mark = this.resolvedMark();
		if (mark === MARK_PARTIAL) {
			return this.state.indeterminateIcon || '';
		}
		if (mark === MARK_NEGATIVE) {
			return this.state.negativeIcon || '';
		}
		if (mark === MARK_POSITIVE) {
			return this.state.checkedIcon || '';
		}
		return this.state.icon || '';
	}
	hasNamedIcon() {
		return Boolean(this.indicatorName());
	}
	/**
	 * Where a field label rests beside this control: past the face and any
	 * side words. ui-field reads it so a float label never sits on the box,
	 * the track, or a side word.
	 * @returns {number} The inline size of the face and its side words in
	 * pixels, or 0 before it renders.
	 */
	floatLabelInset() {
		const parts = [
			this.refs.face,
			this.state.offLabel ? this.refs.side_off : null,
			this.state.onLabel ? this.refs.side_on : null,
		];
		const partCount = parts.length;
		let start = Infinity;
		let end = -Infinity;
		for (let index = 0; index < partCount; index += 1) {
			const rect = parts[index]?.getBoundingClientRect();
			if (rect?.width) {
				start = Math.min(start, rect.left);
				end = Math.max(end, rect.right);
			}
		}
		if (end < start) {
			return 0;
		}
		return end - start;
	}
	// A named mark arrives with the entrance made for its glyph, or the reveal.
	namedEntrance() {
		return entranceRecipe(this.indicatorName());
	}
	onRender() {
		bindSlotChange(this, this.refs.slot_icon);
		bindSlotChange(this, this.refs.slot_checked);
		bindSlotChange(this, this.refs.slot_indeterminate);
		bindSlotChange(this, this.refs.slot_negative);
		this.syncSlotFlags();
	}
	handleEvent(domEvent) {
		if (domEvent.type === 'slotchange') {
			this.syncSlotFlags();
		}
	}
	/*
	 * The host flags are the sheet's. filledSlots is the marks': a default
	 * mark that a filled slot replaces leaves the DOM.
	 */
	syncSlotFlags() {
		const filled = [];
		if (this.toggleAttribute('data-slot-icon', isSlotFilled(this.refs.slot_icon))) {
			filled.push('icon');
		}
		if (this.toggleAttribute('data-slot-checked', isSlotFilled(this.refs.slot_checked))) {
			filled.push('checked');
		}
		if (this.toggleAttribute('data-slot-indeterminate', isSlotFilled(this.refs.slot_indeterminate))) {
			filled.push('indeterminate');
		}
		if (this.toggleAttribute('data-slot-negative', isSlotFilled(this.refs.slot_negative))) {
			filled.push('negative');
		}
		if (filled.join(' ') !== this.state.filledSlots.join(' ')) {
			this.state.filledSlots = filled;
		}
	}
	applyMark(mark) {
		const next = normalizeMark(mark);
		const checked = next === MARK_POSITIVE;
		const indeterminate = next === MARK_PARTIAL;
		if (this.state.mark !== next) {
			this.state.mark = next;
		}
		if (this.state.checked !== checked) {
			this.state.checked = checked;
		}
		if (this.state.indeterminate !== indeterminate) {
			this.state.indeterminate = indeterminate;
		}
		this.emit(this.changeEvent(), {
			checked,
			indeterminate,
			mark: next,
			value: this.state.value,
		});
	}
	advanceMark() {
		const sequence = sequenceFor(this.cycleMode());
		const current = this.resolvedMark();
		let index = 0;
		const markCount = sequence.length;
		for (let markIndex = 0; markIndex < markCount; markIndex += 1) {
			if (sequence[markIndex] === current) {
				index = markIndex;
				break;
			}
		}
		const nextIndex = (index + 1) % markCount;
		this.applyMark(sequence[nextIndex]);
	}
	handleInputClick(domEvent) {
		if (this.controlDisabled()) {
			domEvent.preventDefault();
			return;
		}
		if (this.cycleMode() === CYCLE_BINARY) {
			return;
		}
		domEvent.preventDefault();
		this.advanceMark();
	}
	handleChange(domEvent) {
		// Absorb the native event: `change` is composed:true, so it leaks out of
		// this shadow and would reach consumers alongside the namespaced re-emit.
		domEvent.stopPropagation();
		if (this.controlDisabled() === true) {
			return;
		}
		if (this.cycleMode() !== CYCLE_BINARY) {
			return;
		}
		// Read the native control directly — it is the source of truth at the
		// moment of the change, independent of binding-update ordering.
		const nativeInput = domEvent.target;
		const next = Boolean(nativeInput.checked);
		this.state.checked = next;
		this.state.indeterminate = false;
		this.state.mark = next ? MARK_POSITIVE : MARK_EMPTY;
		this.emit(this.changeEvent(), {
			checked: next,
			indeterminate: false,
			mark: this.state.mark,
			value: this.state.value,
		});
	}
	/**
	 * A painted label names the control. `aria.label` names one without that label.
	 * A switch with side words and no painted label is named by its on word.
	 * `invalid` stays the input's own flag.
	 * @returns {object} Screen-reader attributes for the native input.
	 */
	inputAria() {
		return composeAria(this.sideName(), this.state.aria, ['invalid']);
	}
	sideName() {
		if (this.state.label || !this.sidesPlacement()) {
			return {};
		}
		return {
			label: this.state.onLabel || this.state.offLabel,
		};
	}
	// layout tile floats the box as a metro part (core/metro/metro.css).
	labelClass() {
		return this.state.layout === 'tile' ? 'checkbox metro-part' : 'checkbox';
	}
	// A checked tile fills whole with its hue (metro.css [data-lit='solid']).
	litFace() {
		return this.state.layout === 'tile' && this.state.checked === true ? 'solid' : null;
	}
	glideHovers() {
		return this.state.layout === 'tile' && this.state.glideHover === true;
	}
	/*
	 * Each optional part of the face is in the DOM only while it shows. The
	 * default marks arrive with their entrance when they first show, so a
	 * mark that mounts plays it where an unhidden one used to.
	 */
	lanePart() {
		if (this.hideThumb()) {
			return '';
		}
		return this.htmlElement`<span class="checkbox-lane"><span class="checkbox-thumb"></span></span>`;
	}
	offTrackTextPart() {
		if (!this.state.offText) {
			return '';
		}
		return this.htmlElement`<span class="checkbox-track-text" data-side="off" ?data-glyph=${this.trackGlyph(this.state.offText)}>${this.state.offText}</span>`;
	}
	onTrackTextPart() {
		if (!this.state.onText) {
			return '';
		}
		return this.htmlElement`<span class="checkbox-track-text" data-side="on" ?data-glyph=${this.trackGlyph(this.state.onText)}>${this.state.onText}</span>`;
	}
	namedIconPart() {
		if (this.hideNamed()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="checkbox-named" .state.name=${this.indicatorName} .state.animated=${this.namedEntrance} .state.size=${'sm'}></ui-icon>`;
	}
	checkMarkPart() {
		if (this.hideCheck()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="checkbox-mark checkbox-check" .state.name=${MARK_ICONS.positive} .state.animated=${this.checkEntrance} .state.size=${'sm'}></ui-icon>`;
	}
	dashMarkPart() {
		if (this.hideDash()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="checkbox-mark checkbox-dash" .state.name=${MARK_ICONS.partial} .state.animated=${MARK_ENTRANCE.partial} .state.size=${'sm'}></ui-icon>`;
	}
	negativeMarkPart() {
		if (this.hideX()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="checkbox-mark checkbox-x" .state.name=${MARK_ICONS.negative} .state.animated=${MARK_ENTRANCE.negative} .state.size=${'sm'}></ui-icon>`;
	}
	offSidePart() {
		if (!this.state.offLabel) {
			return '';
		}
		return this.htmlElement`<span #side_off class="checkbox-side" data-side="off" aria-hidden="true" @click=${this.handleOffSideClick}>${this.state.offLabel}</span>`;
	}
	onSidePart() {
		if (!this.state.onLabel) {
			return '';
		}
		return this.htmlElement`<span #side_on class="checkbox-side" data-side="on" aria-hidden="true" @click=${this.handleOnSideClick}>${this.state.onLabel}</span>`;
	}
	copyPart() {
		if (this.hideCopy()) {
			return '';
		}
		return this.htmlElement`
			<span class="checkbox-copy">
				${this.labelTextPart}
				${this.descriptionPart}
			</span>
		`;
	}
	labelTextPart() {
		if (!this.state.label) {
			return '';
		}
		return this.htmlElement`<span class="checkbox-label">${this.state.label}</span>`;
	}
	descriptionPart() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`<span class="checkbox-description">${this.state.description}</span>`;
	}
	render() {
		/* `.indeterminate=` writes the native DOM property. HTML has no such
		   attribute — `?indeterminate=` is a silent no-op. */
		this.html`
			<label class=${this.labelClass} data-lit=${this.litFace} ?data-glide-hover=${this.glideHovers} data-size=${this.state.size} data-variant=${this.state.variant} data-shape=${this.state.shape}
				data-orientation=${this.state.orientation}
				data-palette=${this.state.palette}
				data-sides=${this.sidesPlacement}
				data-mark=${this.resolvedMark}
				data-cycle=${this.cycleMode}
				?data-draw=${this.drawsCheck}
				?data-invalid=${this.state.invalid}
				?data-disabled=${this.controlDisabled}
				?data-has-copy=${this.hasCopy}>
				<input #input class="checkbox-input visually-hidden" type="checkbox"
					role=${this.switchRole}
					name=${this.state.name}
					value=${this.state.value}
					.checked=${this.state.checked}
					.indeterminate=${this.inputIndeterminate}
					?disabled=${this.controlDisabled}
					?required=${this.state.required}
					aria-invalid=${this.state.invalid ? 'true' : 'false'}
					aria=${this.inputAria()}
					@click=${this.handleInputClick}
					@change=${this.handleChange}>
				<span #face class="checkbox-face" aria-hidden="true" ?data-named=${this.hasNamedIcon} ?data-track-text=${this.hasTrackText}>
					${this.lanePart}
					${this.offTrackTextPart}
					${this.onTrackTextPart}
					<span class="checkbox-slot checkbox-slot-icon"><slot #slot_icon name="icon"></slot></span>
					<span class="checkbox-slot checkbox-slot-checked"><slot #slot_checked name="checked"></slot></span>
					<span class="checkbox-slot checkbox-slot-indeterminate"><slot #slot_indeterminate name="indeterminate"></slot></span>
					<span class="checkbox-slot checkbox-slot-negative"><slot #slot_negative name="negative"></slot></span>
					${this.namedIconPart}
					${this.checkMarkPart}
					${this.dashMarkPart}
					${this.negativeMarkPart}
				</span>
				${this.offSidePart}
				${this.onSidePart}
				${this.copyPart}
			</label>
		`;
	}
}
customElements.define('ui-checkbox', UICheckbox);
