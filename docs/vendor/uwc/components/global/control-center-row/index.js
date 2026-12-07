/**
 * <i0-component name="control-center-row" tag="ui-control-center-row" version="1.3.4">
 *
 * NAME: control-center-row
 * TAG: ui-control-center-row
 * VERSION: 1.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-control-center-row — switch-row for secondary control-center
 * settings. The row has no frame, and a press on it flips its switch. A
 * disabled row fades to its dim.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-control-center-row
 *   .state.itemId=${'focus'}
 *   .state.label=${'Focus'}
 *   .state.icon=${'radio'}
 *   .state.description=${'Silence alerts'}
 *   .state.checked=${this.state.on}
 *   @control-center-row:change=${this.handleChange}></ui-control-center-row>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // control-center-row:change detail.data is id, item, and checked.
 * // The center holds each row.
 * static state = {
 *   on: false,
 * };
 * handleChange(domEvent) {
 *   this.state.on = domEvent.detail.data.checked;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * control-center-row:change { id:string, item:object, checked }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/switch/index.js';
import 'uwc/text/index.js';
import { composeAria, WebComponent } from 'uwc';
/*
 * Switch-row for secondary control-center settings (volume-like toggles).
 */
export class ControlCenterRow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		controlCenterRow: './index.css',
	};
	static state = {
		itemId: '',
		label: '',
		icon: '',
		description: '',
		checked: false,
		disabled: false,
		// The switch's track: pinch, two lobes the thumb stretches across, or pill, the stadium.
		shape: 'pinch',
		/*
		 * Author aria. label replaces the name the row caption gives the switch.
		 */
		aria: {},
		// The owner draws the hover (a glide pill) behind the row.
		glideHover: false,
		// The name of the row's group. The first row of a group (groupStart, set by the owner) paints it above itself.
		group: '',
		groupStart: false,
	};
	/**
	 * The box an owner lights: the whole row.
	 * @returns {HTMLElement|null} The row.
	 */
	controlElement() {
		return this.refs.row ?? null;
	}
	// The switch takes the focus: it is the row's one control.
	focus(options) {
		this.refs.switch?.validityAnchor?.()?.focus(options);
	}
	handleSwitchChange(domEvent) {
		this.commitChecked(Boolean(domEvent.detail?.data?.checked ?? domEvent.detail?.data?.value));
	}
	// A press anywhere on the row flips its switch. A press on the switch is the switch's own.
	handleRowClick(domEvent) {
		if (this.state.disabled || domEvent.composedPath().includes(this.refs.switch)) {
			return;
		}
		this.commitChecked(!this.state.checked);
	}
	commitChecked(checked) {
		this.state.checked = checked;
		this.emit('control-center-row:change', {
			id: this.state.itemId,
			item: {
				id: this.state.itemId,
				label: this.state.label,
				icon: this.state.icon,
				description: this.state.description,
				checked,
				disabled: this.state.disabled,
			},
			checked,
		});
	}
	/**
	 * The switch is named by the row caption. The author's `aria.label` replaces it.
	 * @returns {object} Screen-reader attributes for the switch.
	 */
	switchAria() {
		const caption = String(this.state.label ?? '').trim();
		return composeAria({
			label: caption || undefined,
		}, this.state.aria, null);
	}
	// The group's name is in the DOM only on the first row of a group.
	groupPart() {
		if (!this.state.groupStart) {
			return '';
		}
		return this.htmlElement`<ui-text class="control-center-row-group" .state.variant=${'overline'} .state.tone=${'muted'}>${this.state.group}</ui-text>`;
	}
	// The description line is in the DOM only while the row has one.
	descriptionPart() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`<span class="control-center-row-row-description">${this.state.description}</span>`;
	}
	render() {
		this.html`
			${this.groupPart}
			<div #row class="control-center-row-row" data-interactive ?data-disabled=${this.state.disabled} ?data-glide-hover=${this.state.glideHover} @click=${this.handleRowClick}>
				<span class="control-center-row-row-icon" data-direction="row" data-inline data-align="center" data-justify="center" aria-hidden="true">
					<ui-icon .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>
				</span>
				<div class="control-center-row-row-text">
					<span class="control-center-row-row-label">${this.state.label}</span>
					${this.descriptionPart}
				</div>
				<ui-switch
					#switch
					.state.shape=${this.state.shape}
					.state.checked=${this.state.checked}
					.state.disabled=${this.state.disabled}
					.state.aria=${this.switchAria()}
					@switch:change=${this.handleSwitchChange}></ui-switch>
			</div>
		`;
	}
}
customElements.define('ui-control-center-row', ControlCenterRow);
