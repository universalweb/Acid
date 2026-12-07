/**
 * <i0-component name="speed-dial-action" tag="ui-speed-dial-action" version="1.2.3">
 *
 * NAME: speed-dial-action
 * TAG: ui-speed-dial-action
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One action in a ui-speed-dial fan. The dial draws it from items. A
 * press emits speed-dial-action:click, which the dial turns into
 * speed-dial:action.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-speed-dial
 *   .state.items=${this.state.actions}
 *   @speed-dial:action=${this.handleAction}></ui-speed-dial>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // speed-dial:action detail.data is value.
 * // The page does not place ui-speed-dial-action. The dial draws one per item.
 * static state = {
 *   picked: '',
 *   actions: [
 *     {
 *       icon: 'pencil',
 *       label: 'Edit',
 *       value: 'edit',
 *     },
 *   ],
 * };
 * handleAction(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * speed-dial-action:click
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { composeAria, WebComponent } from 'uwc';
import { tooltipName } from 'uwc/core/tooltips/tooltip-service.js';
export class UISpeedDialAction extends WebComponent {
	static url = import.meta.url;
	static styles = {
		speedDialAction: './index.css',
	};
	static state = {
		icon: '',
		label: '',
		value: '',
		tone: 'neutral',
		tooltip: '',
		/*
		 * Author aria. An icon with no label is named by label here, else by
		 * a text tooltip. Visible words name the control themselves.
		 */
		aria: {},
	};
	hideIcon() {
		return !this.state.icon;
	}
	hideLabel() {
		return !this.state.label;
	}
	iconPart() {
		if (this.hideIcon()) {
			return '';
		}
		return this.htmlElement`
			<span class="speed-dial-action-icon">
				<ui-icon .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>
			</span>
		`;
	}
	labelPart() {
		if (this.hideLabel()) {
			return '';
		}
		return this.htmlElement`<span class="speed-dial-action-label" #label>${this.state.label}</span>`;
	}
	hasIcon() {
		return Boolean(this.state.icon);
	}
	hasLabel() {
		return Boolean(this.state.label);
	}
	handleClick() {
		this.emit('speed-dial-action:click', {
			value: this.state.value,
		});
	}
	/**
	 * The label span, or null while the label is out of the DOM.
	 * @returns {HTMLElement|null} The label span.
	 */
	labelBox() {
		return this.hideLabel() ? null : this.refs.label ?? null;
	}
	/**
	 * The action's box and its label's, as laid out. Transforms do not change
	 * them, so the dial can measure a fan while it scales in. A text-only
	 * action is solo: its label is the chip, with no disc beside it.
	 * @returns {{width:number,height:number,labelWidth:number,labelHeight:number,solo:boolean}} Sizes in px.
	 */
	actionBox() {
		const label = this.labelBox();
		return {
			width: this.offsetWidth,
			height: this.offsetHeight,
			labelWidth: label?.offsetWidth ?? 0,
			labelHeight: label?.offsetHeight ?? 0,
			solo: !this.state.icon,
		};
	}
	/*
	 * Hover text. A text tooltip names an icon that has no label.
	 */
	actionTooltip() {
		if (this.state.tooltip) {
			return this.state.tooltip;
		}
		return this.state.label;
	}
	/**
	 * An icon with no label is named by `aria.label`, otherwise by its tooltip text.
	 * @returns {object} Screen-reader attributes for the action button.
	 */
	actionAria() {
		const computed = {};
		if (!this.state.label) {
			const fromTooltip = tooltipName(this.state.tooltip, '');
			if (fromTooltip) {
				computed.label = fromTooltip;
			}
		}
		return composeAria(computed, this.state.aria, null);
	}
	render() {
		this.html`
			<button type="button" class="speed-dial-action" part="action"
				data-tone=${this.state.tone || 'neutral'}
				?data-icon=${this.hasIcon}
				?data-label=${this.hasLabel}
				tooltip=${this.actionTooltip()}
				aria=${this.actionAria()}
				@click=${this.handleClick}>
				${this.iconPart}
				${this.labelPart}
			</button>
		`;
	}
}
customElements.define('ui-speed-dial-action', UISpeedDialAction);
