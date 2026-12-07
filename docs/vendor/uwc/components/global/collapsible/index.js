/**
 * <i0-component name="collapsible" tag="ui-collapsible" version="1.3.7">
 *
 * NAME: collapsible
 * TAG: ui-collapsible
 * VERSION: 1.3.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-collapsible — inline disclosure on native <details>/<summary>. The
 * body is the default slot. The row takes its heading, icon and count
 * from state, or nodes slotted into heading, start and end; trigger
 * replaces the whole row. group keeps same-group siblings one-open.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-collapsible .state.heading=${'Details'}>
 *     <p>Body content goes in the default slot.</p>
 *   </ui-collapsible>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UICollapsible } from './index.js';
 *   const fold = new UICollapsible({ heading: 'Details' });
 *   fold.addEventListener('collapsible:toggle', (domEvent) => {
 *     console.log(domEvent.detail.data.open);
 *   });
 *   document.body.append(fold);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * collapsible:toggle
 * collapsible:group-open
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-accordion
 * ui-nav-group
 * ui-panel
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import { composeAria, WebComponent } from 'uwc';
import { formatCount } from 'uwc/core/format/number.js';
export class UICollapsible extends WebComponent {
	static url = import.meta.url;
	static styles = {
		collapsible: './index.css',
	};
	static state = {
		open: false,
		heading: '',
		icon: '',
		count: 0,
		disabled: false,
		group: '',
		aria: {},
	};
	hideCount() {
		return (Number(this.state.count) || 0) <= 0;
	}
	/**
	 * Description of the row. The count, unless aria.description replaces it.
	 * @returns {object} Normalized aria suffix map.
	 */
	summaryAria() {
		const amount = Number(this.state.count) || 0;
		return composeAria({
			description: amount > 0 ? String(amount) : undefined,
		}, this.state.aria, null);
	}
	countLabel() {
		return formatCount(this.state.count);
	}
	// The count badge is in the DOM only while there is a count.
	countPart() {
		if (this.hideCount()) {
			return '';
		}
		return this.htmlElement`<ui-badge class="collapsible-count" aria-hidden="true"
			.state.label=${this.countLabel}
			.state.size=${'sm'}
			.state.tone=${'neutral'}></ui-badge>`;
	}
	eventFeature() {
		return 'collapsible';
	}
	onConnect() {
		this.delegate('collapsible:group-open', this.handleGroupOpen);
	}
	handleGroupOpen(domEvent) {
		const {
			data,
			source,
		} = domEvent.detail;
		if (source === this || !this.state.group || data.group !== this.state.group) {
			return;
		}
		this.state.open = false;
	}
	emitDisclosure(nextOpen) {
		this.emit(`${this.eventFeature()}:toggle`, {
			open: nextOpen,
		});
		if (nextOpen && this.state.group) {
			this.emit('collapsible:group-open', {
				group: this.state.group,
			});
		}
	}
	toggle() {
		if (this.state.disabled) {
			return;
		}
		const nextOpen = !this.state.open;
		this.state.open = nextOpen;
		this.emitDisclosure(nextOpen);
	}
	handleToggle(domEvent) {
		if (this.state.disabled) {
			domEvent.target.open = this.state.open;
			return;
		}
		const nextOpen = Boolean(domEvent.target.open);
		if (nextOpen === this.state.open) {
			return;
		}
		this.state.open = nextOpen;
		this.emitDisclosure(nextOpen);
	}
	render() {
		this.html`
			<details class="collapsible" ?open=${this.state.open} ?data-disabled=${this.state.disabled}
				name=${this.state.group || null}
				@toggle=${this.handleToggle}>
				<summary class="collapsible-trigger" data-direction="row" data-align="center" data-justify="between" data-gap="md" ?inert=${this.state.disabled} aria=${this.summaryAria()}>
					<slot name="trigger">
						<span class="collapsible-lead" data-direction="row" data-align="center" data-gap="sm">
							<slot name="start">${() => {
								return this.state.icon ? this.htmlElement`<ui-icon class="collapsible-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>` : '';
							}}</slot>
							<span class="collapsible-heading"><slot name="heading">${this.state.heading}</slot></span>
							${this.countPart}
							<slot name="end"></slot>
						</span>
						<ui-icon class="collapsible-chevron" .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
					</slot>
				</summary>
				<div class="collapsible-body"><slot></slot></div>
			</details>
		`;
	}
}
customElements.define('ui-collapsible', UICollapsible);
