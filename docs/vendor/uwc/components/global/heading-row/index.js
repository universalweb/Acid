/**
 * <i0-component name="heading-row" tag="ui-heading-row" version="1.1.6">
 *
 * NAME: heading-row
 * TAG: ui-heading-row
 * VERSION: 1.1.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-heading-row — closable heading row. Heading is uppercase and
 * centered. Optional start/end slots for controls; `showClose` mounts a
 * trailing `<ui-close-button>`. The strip is a ui-region-bar.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-heading-row .state.heading=${'Notifications'} .state.showClose=${true}>
 *     <button slot="end" type="button">Clear all</button>
 *   </ui-heading-row>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIHeadingRow } from './index.js';
 *   const host = new UIHeadingRow({ heading: 'Notifications', showClose: true });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * heading-row:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/close-button/index.js';
import 'uwc/region-bar/index.js';
import { bindSlotChange, syncSlotPresence, WebComponent } from 'uwc';
const ALIGNS = new Set([
	'center',
	'start',
]);
/*
 * `<ui-heading-row>` — a closable title strip.
 * Heading is uppercase and centered. Optional start/end slots for controls;
 * `showClose` mounts a trailing `<ui-close-button>`. The strip is a
 * ui-region-bar, the same bar ui-panel's own header uses. `align: 'start'`
 * puts the heading on the start edge, after any start controls; the host's
 * data-has-start says whether the start slot shows anything.
 *
 *   <ui-heading-row .state.heading=${'Notifications'} .state.showClose=${true}>
 *     <button slot="end" type="button">Clear All</button>
 *   </ui-heading-row>
 */
export class UIHeadingRow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		headingRow: './index.css',
	};
	static state = {
		heading: '',
		// center or start. Anything else is center.
		align: 'center',
		showClose: false,
		closeLabel: 'Close',
		closeIcon: 'x',
	};
	onConnect() {
		super.onConnect();
		this.observe('align', this.coerceAlign);
		this.coerceAlign();
	}
	onRendered() {
		this.syncStartSlot();
	}
	coerceAlign() {
		const next = ALIGNS.has(this.state.align) ? this.state.align : 'center';
		if (next !== this.state.align) {
			this.state.align = next;
		}
	}
	// Start controls keep their room from a start-aligned heading. A forwarding slot that assigns nothing is no control.
	syncStartSlot() {
		const slot = this.refs.start_slot;
		bindSlotChange(this, slot);
		syncSlotPresence(this, slot, null, 'data-has-start');
	}
	handleEvent(domEvent) {
		if (domEvent.type === 'slotchange') {
			this.syncStartSlot();
		}
	}
	handleCloseClick() {
		this.emit('heading-row:close', {});
	}
	hideHeading() {
		return !this.state.heading;
	}
	render() {
		this.html`
			<header class="heading-row" data-heading-align=${this.state.align}>
				<ui-region-bar class="heading-row-bar">
					<div class="heading-row-start" slot="start" data-direction="row" data-inline data-align="center" data-gap="xs">
						<slot name="start" #start_slot></slot>
					</div>
					${this.headingPart}
					<div class="heading-row-end" slot="end" data-direction="row" data-inline data-align="center" data-gap="xs">
						<slot name="end"></slot>
						${this.closePart}
					</div>
				</ui-region-bar>
			</header>
		`;
	}
	// The heading is in the DOM only while it has words.
	headingPart() {
		if (this.hideHeading()) {
			return '';
		}
		return this.htmlElement`<span class="heading-row-heading truncate" slot="center">${this.state.heading}</span>`;
	}
	// The close button is in the DOM only while showClose is on.
	closePart() {
		if (this.state.showClose !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-close-button
				class="heading-row-close"
				.state.aria.label=${this.state.closeLabel}
				.state.icon=${this.state.closeIcon}
				@close-button:click=${this.handleCloseClick}></ui-close-button>
		`;
	}
}
customElements.define('ui-heading-row', UIHeadingRow);
