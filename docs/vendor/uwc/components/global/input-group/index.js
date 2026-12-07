/**
 * <i0-component name="input-group" tag="ui-input-group" version="1.3.2">
 *
 * NAME: input-group
 * TAG: ui-input-group
 * VERSION: 1.3.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-input-group — A field with addons before or after it, such as a
 * protocol, a unit or a menu that picks a currency. Slots: leading,
 * default (control), trailing. One continuous field surface; unused
 * addons collapse (no phantom gap). A side holds any number of
 * ui-input-addon parts, each words, an icon or a menu that pads itself,
 * so its cell drops the padding a bare span gets, and a menu in the
 * group is the field's height at every size. A button in a side joins
 * the field: it fills its cell to the group's edge with no corner or
 * rim of its own, as a search button does.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-input-group>
 *   <span slot="leading">https://</span>
 *   <ui-input
 *     .state.value=${this.state.host}
 *     .state.placeholder=${'example.com'}
 *     @input:input=${this.handleHost}></ui-input>
 * </ui-input-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // input:input detail.data is value.
 * static state = {
 *   host: '',
 * };
 * handleHost(domEvent) {
 *   this.state.host = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * input-group:submit { value:string, params:URLSearchParams, href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-input-addon
 * ui-input
 * ui-field
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	isFunction,
	isSlotFilled,
	slotHolds,
	WebComponent,
} from 'uwc';
const FLATTENED = {
	flatten: true,
};
/**
 * A ui-input-addon pads itself in every face (words, icon or menu), so the
 * cell that holds one drops the padding a bare span needs. The face is the
 * addon's own business: swapping it never re-slots, so it never changes this.
 * @param {HTMLSlotElement} slot - The leading or trailing slot.
 * @returns {boolean} Whether a shown addon is assigned to it.
 */
function holdsAddon(slot) {
	return slotHolds(slot, 'ui-input-addon');
}
function isButton(element) {
	return element.localName === 'ui-button' || element.localName === 'button';
}
/**
 * A button in a side joins the field, as a button group joins its buttons:
 * its cell drops the addon padding and the button fills the cell to the
 * group's edge, so the field and the button read as one control.
 * @param {HTMLSlotElement} slot - The leading or trailing slot.
 * @returns {boolean} Whether a shown button is assigned to it.
 */
function holdsButton(slot) {
	return slotHolds(slot, 'ui-button') || slotHolds(slot, 'button');
}
/**
 * One part's entries under its name: a FormControl submits a string, or a
 * FormData with one entry per value of a set. An unnamed part, or one with
 * nothing to submit, adds none.
 * @param {URLSearchParams} params - The group's parameters so far.
 * @param {Element} part - A field or an addon.
 * @returns {void}
 */
function appendPart(params, part) {
	const partName = part.state?.name;
	if (!partName || !isFunction(part.formValue)) {
		return;
	}
	const submitted = part.formValue();
	if (submitted instanceof FormData) {
		const values = submitted.getAll(String(partName));
		const valueCount = values.length;
		for (let index = 0; index < valueCount; index += 1) {
			params.append(String(partName), String(values[index]));
		}
		return;
	}
	if (submitted !== null && submitted !== undefined) {
		params.append(String(partName), String(submitted));
	}
}
export class UIInputGroup extends WebComponent {
	static url = import.meta.url;
	static styles = {
		inputGroup: './index.css',
	};
	static state = {
		size: 'md',
		// default | error
		tone: 'default',
		disabled: false,
		/*
		 * The URL the group's parameters are for. input-group:submit carries
		 * it joined to them as href; '' leaves href to the parameters alone.
		 */
		action: '',
	};
	onConnect() {
		super.onConnect();
		this.on('click', this.handleGroupClick);
		this.on('keydown', this.handleGroupKey);
	}
	onRendered() {
		this.wireSlots();
		this.syncAddonFlags();
	}
	/**
	 * The group's one value: every named part's entries as URL parameters, in
	 * the order the parts sit, leading side, field, then trailing side. A set
	 * adds one entry per value. Each part's own formValue is read, so a native
	 * form that holds the group submits the same entries.
	 * @returns {URLSearchParams} The parameters.
	 */
	params() {
		const params = new URLSearchParams();
		const slots = [
			this.refs.lead,
			this.refs.control,
			this.refs.trail,
		];
		const slotCount = slots.length;
		for (let slotIndex = 0; slotIndex < slotCount; slotIndex += 1) {
			const parts = slots[slotIndex]?.assignedElements(FLATTENED) ?? [];
			const partCount = parts.length;
			for (let index = 0; index < partCount; index += 1) {
				appendPart(params, parts[index]);
			}
		}
		return params;
	}
	// The action with the parameters after it, or the parameters alone.
	href() {
		const query = this.params().toString();
		const action = String(this.state.action || '');
		if (query === '') {
			return action;
		}
		if (action === '') {
			return `?${query}`;
		}
		const joint = action.includes('?') ? '&' : '?';
		return `${action}${joint}${query}`;
	}
	/**
	 * Hand the group's value on: input-group:submit carries the parameters as
	 * value (a query string), the URLSearchParams and href. A pressed side
	 * button and Enter in the field submit.
	 * @returns {void}
	 */
	submit() {
		if (this.state.disabled === true) {
			return;
		}
		const params = this.params();
		this.emit('input-group:submit', {
			value: params.toString(),
			params,
			href: this.href(),
		});
	}
	// A press on a button in a side submits the group.
	handleGroupClick(domEvent) {
		const path = domEvent.composedPath();
		const pathCount = path.length;
		for (let index = 0; index < pathCount; index += 1) {
			const step = path[index];
			if (step === this) {
				return;
			}
			if (isButton(step) && (step.slot === 'leading' || step.slot === 'trailing')) {
				this.submit();
				return;
			}
		}
	}
	// Enter in the field submits the group. A menu or an addon keeps its own Enter.
	handleGroupKey(domEvent) {
		if (domEvent.key !== 'Enter' || domEvent.defaultPrevented) {
			return;
		}
		const source = domEvent.composedPath()[0];
		if (source?.localName !== 'input') {
			return;
		}
		const parts = this.refs.control?.assignedElements(FLATTENED) ?? [];
		const partCount = parts.length;
		for (let index = 0; index < partCount; index += 1) {
			if (domEvent.composedPath().includes(parts[index])) {
				this.submit();
				return;
			}
		}
	}
	wireSlots() {
		if (this.slotsWired) {
			return;
		}
		const lead = this.refs.lead;
		const trail = this.refs.trail;
		if (!lead || !trail) {
			return;
		}
		this.slotsWired = true;
		this.addEvent('slotchange', this.syncAddonFlags, lead);
		this.addEvent('slotchange', this.syncAddonFlags, trail);
	}
	syncAddonFlags() {
		this.toggleAttribute('data-has-leading', isSlotFilled(this.refs.lead));
		this.toggleAttribute('data-has-trailing', isSlotFilled(this.refs.trail));
		this.toggleAttribute('data-leading-addon', holdsAddon(this.refs.lead));
		this.toggleAttribute('data-trailing-addon', holdsAddon(this.refs.trail));
		this.toggleAttribute('data-leading-button', holdsButton(this.refs.lead));
		this.toggleAttribute('data-trailing-button', holdsButton(this.refs.trail));
	}
	render() {
		this.dataset.tone = this.state.tone || 'default';
		this.html`
			<div class="input-group" data-direction="row" data-align="stretch" data-size=${this.state.size} data-tone=${this.state.tone}
				?data-disabled=${this.state.disabled}>
				<span class="input-group-addon input-group-leading"><slot #lead name="leading"></slot></span>
				<div class="input-group-control" data-direction="row" data-align="stretch"><slot #control></slot></div>
				<span class="input-group-addon input-group-trailing"><slot #trail name="trailing"></slot></span>
			</div>
		`;
	}
}
customElements.define('ui-input-group', UIInputGroup);
