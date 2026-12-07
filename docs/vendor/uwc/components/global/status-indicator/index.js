/**
 * <i0-component name="status-indicator" tag="ui-status-indicator" version="1.0.2">
 *
 * NAME: status-indicator
 * TAG: ui-status-indicator
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-status-indicator — global connection-status pill. Wraps <ui-badge>
 * and derives the badge label + tone from a single `status` value. Use
 * anywhere a feature needs an online/offline indicator.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-status-indicator .state.status=${'online'}></ui-status-indicator>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import { WebComponent } from 'uwc';
export class UIStatusIndicator extends WebComponent {
	static url = import.meta.url;
	static styles = {
		indicator: './index.css',
	};
	/*
		Config table — static so callers can query the constructor for the valid states and their badge presentation:
		Object.keys(UIStatusIndicator.STATUS_VIEW)  →  the accepted values
	*/
	static STATUS_VIEW = {
		online: {
			label: 'CONNECTED',
			tone: 'success',
		},
		checking: {
			label: 'CHECKING',
			tone: 'warning',
		},
		connecting: {
			label: 'CONNECTING',
			tone: 'warning',
		},
		offline: {
			label: 'DISCONNECTED',
			tone: 'danger',
		},
	};
	static state = {
		get status() {
			return this.STATE.status ?? 'offline';
		},
		set status(value) {
			const view = UIStatusIndicator.STATUS_VIEW[value];
			const next = view ? value : 'offline';
			if (next === this.state.status) {
				return;
			}
			this.STATE.status = next;
			this.state.view = view ?? UIStatusIndicator.STATUS_VIEW.offline;
		},
		view: UIStatusIndicator.STATUS_VIEW.offline,
	};
	// TODO: The status method is still here for convenience, but we should consider making it where the logic lives instead of in the state setter.
	get status() {
		return this.state.status;
	}
	set status(value) {
		if (value === this.state.status) {
			return;
		}
		this.state.status = value;
	}
	render() {
		this.html`
			<ui-badge .state=${this.state.view} .state.dot=${true} .state.size=${'sm'}></ui-badge>
		`;
	}
}
customElements.define('ui-status-indicator', UIStatusIndicator);
