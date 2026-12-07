/**
 * <i0-component name="accordion" tag="ui-accordion" version="1.1.1">
 *
 * NAME: accordion
 * TAG: ui-accordion
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-accordion — ui-collapsible in card chrome: a bordered panel with a
 * padded row. It has the same keys, the same slots (the default body,
 * and heading, start, end and trigger for the row) and the same group.
 * summary is another name for the heading key. A press sends
 * accordion:toggle { open }.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-accordion .state.summary=${'What is UWC?'} .state.group=${'faq'}>
 *     <p>Body content goes in the default slot.</p>
 *   </ui-accordion>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAccordion } from './index.js';
 *   const card = new UIAccordion({ summary: 'What is UWC?', group: 'faq' });
 *   card.addEventListener('accordion:toggle', (domEvent) => {
 *     console.log(domEvent.detail.data.open);
 *   });
 *   document.body.append(card);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * accordion:toggle
 * collapsible:group-open
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-collapsible
 * ui-panel
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UICollapsible } from 'uwc/collapsible/index.js';
export class UIAccordion extends UICollapsible {
	static url = import.meta.url;
	static styles = {
		accordion: './index.css',
	};
	static state = {
		summary: '',
	};
	eventFeature() {
		return 'accordion';
	}
	onInit() {
		this.applySummary();
	}
	onConnect() {
		super.onConnect();
		this.observe('summary', this.applySummary, {
			immediate: true,
		});
	}
	applySummary() {
		const next = this.STATE.summary ?? '';
		if (next === this.STATE.heading) {
			return;
		}
		if (this.stateProxy) {
			this.state.heading = next;
			return;
		}
		this.STATE.heading = next;
	}
}
customElements.define('ui-accordion', UIAccordion);
