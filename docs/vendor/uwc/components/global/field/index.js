/**
 * <i0-component name="field" tag="ui-field" version="1.4.5">
 *
 * NAME: field
 * TAG: ui-field
 * VERSION: 1.4.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-field — A form field: a label around its control, with an optional
 * hint, error and required mark. It also takes inline and size. Label
 * placement is `variant`: stacked (default), over, in, on, in-fixed.
 * `floatLabel: true` aliases variant over. inline, with no float
 * variant, lays the label and the control in a row.
 * --field-label-inline-size (default 0), --field-label-align (default
 * auto) and --field-label-line-height (default 1.3) line a column of
 * those labels up with their controls. Nested ui-input / ui-textarea
 * and the menu family's trigger inherit --uwc-float-* tokens from the
 * host. The label is written to the slotted control's state.aria.label
 * when the author left that empty, and left alone once an author value
 * differs. A plain element is not named.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-field .state.label=${'City'} .state.error=${'Enter a city.'}>
 *   <ui-input></ui-input>
 * </ui-field>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The label paints as CITY. The error reads Enter a city.
 * // The star shows only while required is set.
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { MutationWatch, ResizeWatch, WebComponent } from 'uwc';
const FILLED_OBSERVE = {
	attributes: true,
	attributeFilter: ['data-filled'],
};
/**
 * Form controls publish filled through data-filled. Without that
 * attribute the control is empty, including an empty multiple set.
 * A plain native field has none: a checkbox or radio is filled when
 * checked, and the rest when value is not empty.
 * @param {Element} element - One slotted element.
 * @returns {boolean} Whether that element counts as filled.
 */
function elementIsFilled(element) {
	if (!element) {
		return false;
	}
	if (element.hasAttribute('data-filled')) {
		return true;
	}
	const tag = element.tagName;
	if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
		return false;
	}
	if (tag === 'INPUT' && (element.type === 'checkbox' || element.type === 'radio')) {
		return element.checked === true;
	}
	return element.value !== '';
}
export class UIField extends WebComponent {
	static url = import.meta.url;
	static styles = {
		field: './index.css',
	};
	static state = {
		label: '',
		hint: '',
		error: '',
		required: false,
		inline: false,
		size: 'md',
		// stacked (default) | over | in | on | in-fixed
		variant: '',
		// Alias for variant over. Kept so existing callers keep working.
		floatLabel: false,
		// True when the slotted control publishes data-filled, or a plain native control has a value.
		filled: false,
		// True when the slotted control is a toggle: it answers floatLabelInset().
		toggle: false,
	};
	/* error wins over help — read in two spots (hint visibility + hint text), so it
	   stays a getter rather than inlining the expression twice. */
	get hintText() {
		return this.state.error || this.state.hint;
	}
	get labelVariant() {
		const variant = this.state.variant;
		if (variant === 'over' || variant === 'in' || variant === 'on' || variant === 'in-fixed') {
			// A toggle has no text for the label to stand in for, so every float placement floats over it.
			return this.state.toggle === true ? 'over' : variant;
		}
		if (this.state.floatLabel === true) {
			return 'over';
		}
		return '';
	}
	get isOverLabel() {
		return this.labelVariant === 'over';
	}
	get isInlineLayout() {
		return this.state.inline === true && this.labelVariant === '';
	}
	/*
	 * Stacked is column; inline-label is a row with a centered cross-axis. A
	 * float variant is a grid instead (floatsLabel): the label and the control
	 * share one cell.
	 */
	get fieldDirection() {
		if (this.isInlineLayout) {
			return 'row';
		}
		if (this.floatsLabel) {
			return undefined;
		}
		return 'column';
	}
	/*
	 * over, in, on and in-fixed lay the label on the control. One grid cell holds
	 * both, so a resting label centres on the control at any control height.
	 */
	get floatsLabel() {
		return this.labelVariant !== '';
	}
	get fieldAlign() {
		if (this.isInlineLayout) {
			return 'center';
		}
		return '';
	}
	onConnect() {
		this.syncHostFlags();
		this.observe([
			'variant',
			'floatLabel',
			'filled',
			'toggle',
			'error',
		], this.syncHostFlags);
		this.observe(['label'], this.syncControlName);
		this.on('input', this.syncFilledFromSlot);
		this.on('change', this.syncFilledFromSlot);
	}
	onMount() {
		this.armFilledWatch();
		this.syncFilledFromSlot();
		this.syncControlName();
		this.armInsetWatch();
		this.syncFloatInset();
	}
	onDisconnect() {
		this.filledWatch?.disconnect();
		this.insetWatch?.disconnect();
	}
	handleBodySlot() {
		this.armFilledWatch();
		this.syncFilledFromSlot();
		this.syncControlName();
		this.armInsetWatch();
		this.syncFloatInset();
	}
	/**
	 * Watch the slotted control's size: a toggle's face grows and shrinks
	 * with the root font, and the resting label follows it.
	 * @returns {void}
	 */
	armInsetWatch() {
		this.insetWatch ??= new ResizeWatch(this, 'handleControlResize');
		this.insetWatch.disconnect();
		const control = this.slottedControl();
		if (control) {
			this.insetWatch.observe(control);
		}
	}
	/**
	 * The sync restyles the body (data-toggle), which can resize the control
	 * it watches. Run in the next frame, never inside the observer's delivery,
	 * or the browser reports a ResizeObserver loop.
	 * @returns {Promise<void>}
	 */
	async handleControlResize() {
		await this.nextFrame();
		this.syncFloatInset();
	}
	/**
	 * A toggle answers floatLabelInset() with the inline size of its face. A
	 * float label then rests beside the face instead of on it, and a click on
	 * the label flips the toggle.
	 * @returns {void}
	 */
	syncFloatInset() {
		const inset = this.slottedControl()?.floatLabelInset?.() ?? 0;
		const toggle = inset > 0;
		if (toggle) {
			this.style.setProperty('--uwc-float-rest-inline', `${inset}px`);
		} else {
			this.style.removeProperty('--uwc-float-rest-inline');
		}
		if (this.state.toggle !== toggle) {
			this.state.toggle = toggle;
		}
	}
	/**
	 * A toggle's label works like a native one: a click flips the toggle
	 * through its own input, so the toggle emits its usual change.
	 * @returns {void}
	 */
	handleLabelClick() {
		if (this.state.toggle !== true) {
			return;
		}
		this.slottedControl()?.validityAnchor?.()?.click();
	}
	/**
	 * Elements assigned to the body slot.
	 * @returns {Array} The assigned elements, or none.
	 */
	assignedControls() {
		return this.refs.body?.assignedElements() ?? [];
	}
	/**
	 * Re-arm after a slot change and after a reconnect. Disconnect keeps
	 * the instance; the next observe watches only the elements now assigned.
	 * @returns {void}
	 */
	armFilledWatch() {
		this.filledWatch ??= new MutationWatch(this, 'syncFilledFromSlot');
		this.filledWatch.disconnect();
		const assigned = this.assignedControls();
		const count = assigned.length;
		for (let index = 0; index < count; index += 1) {
			this.filledWatch.observe(assigned[index], FILLED_OBSERVE);
		}
	}
	slottedControl() {
		return this.assignedControls()[0] || null;
	}
	/*
	 * The label the control currently announces through state.aria.
	 * A plain element has no state, so it is left alone.
	 */
	controlAriaLabel(control) {
		const record = control?.state?.aria;
		if (!record || typeof record !== 'object') {
			return undefined;
		}
		const label = record.label;
		if (label === null || label === undefined || label === '') {
			return undefined;
		}
		return String(label);
	}
	writeControlLabel(control, label) {
		const record = control.state.aria;
		if (record && typeof record === 'object') {
			control.state.aria.label = label;
			return;
		}
		if (label) {
			control.state.aria = {
				label,
			};
		}
	}
	/**
	 * Name the slotted control with this field's label when the author
	 * left aria.label empty. A later author value is left in place.
	 * @returns {void}
	 */
	syncControlName() {
		const control = this.slottedControl();
		if (!control?.state) {
			return;
		}
		const next = this.state.label || '';
		const current = this.controlAriaLabel(control);
		if (this.writtenLabel !== undefined && current !== this.writtenLabel) {
			return;
		}
		if (current !== undefined && this.writtenLabel === undefined && current !== next) {
			return;
		}
		if (!next) {
			if (this.writtenLabel !== undefined && current === this.writtenLabel) {
				this.writeControlLabel(control, null);
				this.writtenLabel = undefined;
			}
			return;
		}
		if (current === next) {
			this.writtenLabel = next;
			return;
		}
		this.writeControlLabel(control, next);
		this.writtenLabel = next;
	}
	syncHostFlags() {
		const variant = this.labelVariant;
		if (variant) {
			this.dataset.variant = variant;
		} else {
			this.removeAttribute('data-variant');
		}
		this.toggleAttribute('data-float-label', variant === 'over');
		this.toggleAttribute('data-filled', this.state.filled === true);
		this.toggleAttribute('data-toggle', this.state.toggle === true);
		// An error shows on the host too, so a frame around the field (a metro tile) can take it.
		this.toggleAttribute('data-error', Boolean(this.state.error));
	}
	syncFilledFromSlot() {
		const assigned = this.assignedControls();
		const count = assigned.length;
		let filled = false;
		for (let index = 0; index < count; index += 1) {
			if (elementIsFilled(assigned[index])) {
				filled = true;
				break;
			}
		}
		if (this.state.filled !== filled) {
			this.state.filled = filled;
		}
	}
	render() {
		this.html`
			<div
				class="field"
				data-direction=${this.fieldDirection}
				?data-grid=${this.floatsLabel}
				data-align=${this.fieldAlign}
				data-size=${this.state.size}
				data-variant=${this.labelVariant}
				?data-inline-label=${this.isInlineLayout}
				?data-error=${this.state.error}
				?data-float-label=${this.isOverLabel}>
				${this.labelPart}
				<div class="field-body"><slot #body @slotchange=${this.handleBodySlot}></slot></div>
				${this.hintPart}
			</div>
		`;
	}
	// The label is in the DOM only while the field has words for it.
	labelPart() {
		if (!this.state.label) {
			return '';
		}
		return this.htmlElement`<label class="field-label" @click=${this.handleLabelClick}>${this.state.label}${this.requiredPart}</label>`;
	}
	// The required star is in the DOM only while the field is required.
	requiredPart() {
		if (!this.state.required) {
			return '';
		}
		return this.htmlElement`<span class="field-required" aria-hidden="true"> *</span>`;
	}
	// The hint line is in the DOM only while there is a hint or an error to say.
	hintPart() {
		if (!this.hintText) {
			return '';
		}
		return this.htmlElement`<div class="field-hint">${this.hintText}</div>`;
	}
}
customElements.define('ui-field', UIField);
