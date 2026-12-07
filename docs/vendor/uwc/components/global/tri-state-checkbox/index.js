/**
 * <i0-component name="tri-state-checkbox" tag="ui-tri-state-checkbox" version="1.1.6">
 *
 * NAME: tri-state-checkbox
 * TAG: ui-tri-state-checkbox
 * VERSION: 1.1.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-tri-state-checkbox — three-state box. Cycle is null (empty) →
 * false (X) → true (check) → null. Icons swap per state via `unsetIcon`
 * / `falseIcon` / `trueIcon` (ui-icon names) or slots `unset` / `false`
 * / `true`.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tri-state-checkbox
 *   .state.label=${'Reviewed'}
 *   .state.value=${this.state.flag}
 *   @tri-state-checkbox:change=${this.handleFlag}></ui-tri-state-checkbox>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // tri-state-checkbox:change detail.data is value.
 * // From unset, a press goes to false, then true, then back to unset.
 * static state = {
 *   flag: null,
 * };
 * handleFlag(domEvent) {
 *   this.state.flag = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tri-state-checkbox:change { value:boolean|null }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	bindSlotChange,
	FormControl,
	isFalse,
	isSlotFilled,
	isTrue,
} from 'uwc';
import { entranceRecipe } from 'uwc/icon/index.js';
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
export class UITriStateCheckbox extends FormControl {
	static url = import.meta.url;
	static styles = {
		triStateCheckbox: './index.css',
	};
	static state = {
		value: null,
		invalid: false,
		size: 'md',
		label: '',
		description: '',
		unsetIcon: '',
		falseIcon: 'x',
		trueIcon: 'check',
	};
	sizeToken() {
		if (SIZES.has(this.state.size)) {
			return this.state.size;
		}
		return 'md';
	}
	hasCopy() {
		return Boolean(this.state.label || this.state.description);
	}
	lacksCopy() {
		return !this.hasCopy();
	}
	lacksLabel() {
		return !this.state.label;
	}
	lacksDescription() {
		return !this.state.description;
	}
	faceState() {
		if (isTrue(this.state.value)) {
			return 'true';
		}
		if (isFalse(this.state.value)) {
			return 'false';
		}
		return 'unset';
	}
	iconName() {
		if (isTrue(this.state.value)) {
			return this.state.trueIcon || 'check';
		}
		if (isFalse(this.state.value)) {
			return this.state.falseIcon || 'x';
		}
		return this.state.unsetIcon || '';
	}
	hasNamedIcon() {
		return Boolean(this.iconName());
	}
	hideNamedIcon() {
		return !this.hasNamedIcon();
	}
	// Each value's icon arrives with the ui-icon entrance made for its glyph.
	iconEntrance() {
		return entranceRecipe(this.iconName());
	}
	/*
	 * ARIA checkbox is boolean + mixed (partial). This control's third
	 * value is UNSET, not partial — mixed would announce "partially
	 * checked" for an empty box. Unset and explicit false both map to
	 * false. The named distinction is a same-tree light-DOM node
	 * referenced via ariaDescribedByElements (Element IDL rejects
	 * descendant-shadow targets). Not aria-label — the name must stay
	 * stable as the control cycles.
	 */
	ariaChecked() {
		if (isTrue(this.state.value)) {
			return 'true';
		}
		return 'false';
	}
	onConnect() {
		super.onConnect();
		this.setAttribute('role', 'checkbox');
		this.syncHost();
		this.observe([
			'value',
			'disabled',
			'formDisabled',
			'label',
		], this.syncHost);
		this.on('click', this.handleClick);
		this.on('keydown', this.handleKey);
	}
	onRender() {
		bindSlotChange(this, this.refs.slot_unset);
		bindSlotChange(this, this.refs.slot_false);
		bindSlotChange(this, this.refs.slot_true);
		this.syncSlotFlags();
		this.syncDescribedBy();
	}
	handleEvent(domEvent) {
		if (domEvent.type === 'slotchange') {
			this.syncSlotFlags();
		}
	}
	syncSlotFlags() {
		this.toggleAttribute('data-slot-unset', isSlotFilled(this.refs.slot_unset));
		this.toggleAttribute('data-slot-false', isSlotFilled(this.refs.slot_false));
		this.toggleAttribute('data-slot-true', isSlotFilled(this.refs.slot_true));
	}
	syncHost() {
		this.setAttribute('aria-checked', this.ariaChecked());
		this.removeAttribute('aria-description');
		if (this.state.label) {
			this.setAttribute('aria-label', this.state.label);
		} else {
			this.removeAttribute('aria-label');
		}
		if (this.controlDisabled()) {
			this.setAttribute('aria-disabled', 'true');
			this.tabIndex = -1;
		} else {
			this.removeAttribute('aria-disabled');
			this.tabIndex = 0;
		}
		this.syncDescribedBy();
	}
	syncDescribedBy() {
		const light = this.ensureLightNamedNode();
		light.textContent = this.faceState();
		this.ariaDescribedByElements = [light];
	}
	ensureLightNamedNode() {
		if (this.lightNamedNode) {
			return this.lightNamedNode;
		}
		/*
		 * Named position in the light tree. ariaDescribedByElements
		 * needs a same-tree node; Element IDL drops a target inside
		 * this shadow. Stay in the a11y tree (no display:none, no
		 * visibility:hidden, no aria-hidden).
		 */
		const node = document.createElement('span');
		node.className = 'visually-hidden';
		this.append(node);
		this.lightNamedNode = node;
		return node;
	}
	/**
	 * Null is empty. False is a real value and publishes 'false'.
	 * @returns {boolean} Whether a true or false is set.
	 */
	isFilled() {
		return this.state.value !== null && this.state.value !== undefined;
	}
	/**
	 * The model is null, false, or true. A platform string maps back.
	 * @param {*} next - The next value.
	 * @returns {void}
	 */
	writeValue(next) {
		if (next === true || next === 'true') {
			this.state.value = true;
			return;
		}
		if (next === false || next === 'false') {
			this.state.value = false;
			return;
		}
		this.state.value = null;
	}
	handleClick() {
		if (this.controlDisabled()) {
			return;
		}
		this.commitValue(nextValue(this.state.value));
	}
	handleKey(domEvent) {
		if (this.controlDisabled()) {
			return;
		}
		if (domEvent.key !== ' ' && domEvent.key !== 'Enter') {
			return;
		}
		domEvent.preventDefault();
		this.commitValue(nextValue(this.state.value));
	}
	commitValue(next) {
		this.state.value = next;
		this.emit('tri-state-checkbox:change', {
			value: next,
		});
	}
	labelPart() {
		if (this.lacksLabel()) {
			return '';
		}
		return this.htmlElement`<span class="tri-state-checkbox-label">${this.state.label}</span>`;
	}
	descriptionPart() {
		if (this.lacksDescription()) {
			return '';
		}
		return this.htmlElement`<span class="tri-state-checkbox-description">${this.state.description}</span>`;
	}
	copyPart() {
		if (this.lacksCopy()) {
			return '';
		}
		return this.htmlElement`<span class="tri-state-checkbox-copy">
			${this.labelPart}
			${this.descriptionPart}
		</span>`;
	}
	// The glyph keeps ?hidden (motion): its ui-icon swaps and plays its entrance as the name changes, which needs it mounted and shown.
	render() {
		this.html`
			<span class="tri-state-checkbox" data-size=${this.sizeToken}
				data-face=${this.faceState}
				?data-named=${this.hasNamedIcon}
				?data-invalid=${this.state.invalid}
				?data-disabled=${this.controlDisabled}>
				<span class="tri-state-checkbox-face" aria-hidden="true">
					<span class="tri-state-checkbox-slot tri-state-checkbox-slot-unset"><slot #slot_unset name="unset"></slot></span>
					<span class="tri-state-checkbox-slot tri-state-checkbox-slot-false"><slot #slot_false name="false"></slot></span>
					<span class="tri-state-checkbox-slot tri-state-checkbox-slot-true"><slot #slot_true name="true"></slot></span>
					<ui-icon class="tri-state-checkbox-icon" ?hidden=${this.hideNamedIcon} .state.name=${this.iconName} .state.animated=${this.iconEntrance} .state.size=${'sm'}></ui-icon>
				</span>
				${this.copyPart}
			</span>
		`;
	}
}
function nextValue(current) {
	if (isFalse(current)) {
		return true;
	}
	if (isTrue(current)) {
		return null;
	}
	return false;
}
customElements.define('ui-tri-state-checkbox', UITriStateCheckbox);
