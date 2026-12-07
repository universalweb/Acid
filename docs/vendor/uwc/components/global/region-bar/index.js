/**
 * <i0-component name="region-bar" tag="ui-region-bar" version="1.3.0">
 *
 * NAME: region-bar
 * TAG: ui-region-bar
 * VERSION: 1.3.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-region-bar — The bar every named bar is built on, with start,
 * center and end regions. It is a themed flex container, with a default
 * slot beside the regions. Pure layout with no placement or behaviour;
 * every named bar (app bar, toolbar, dock, status bar) composes it and
 * adds its own role.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-region-bar>
 *     <span slot="start">Title</span>
 *     <span slot="end">Actions</span>
 *   </ui-region-bar>
 *   <ui-region-bar .state.orientation=${'vertical'} .state.cap=${'start'}></ui-region-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIRegionBar } from './index.js';
 *   const host = new UIRegionBar({ orientation: 'horizontal' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-app-bar
 * ui-toolbar
 * ui-dock
 * ui-status-bar
 * ui-window-title-bar
 * ui-panel
 * ui-heading-row
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
// `<ui-region-bar>` — the shared bar primitive: a themed flex container with three
// optional regions (start / center / end) plus a default slot. Pure layout —
// no placement, no fixed-chrome machinery, no behaviour. Every named bar
// (app bar, toolbar, dock, status bar) composes this and adds its own role,
// exactly as `<ui-icon-button>` composes `<ui-button>`.
//
// Theme per composing bar through CSS custom properties: --bar-height,
// --bar-width (vertical), --bar-bg, --bar-border, --bar-padding, --bar-gap.
export class UIRegionBar extends WebComponent {
	static url = import.meta.url;
	static styles = {
		regionBar: './index.css',
	};
	static state = {
		orientation: 'horizontal',
		/*
		 * Corner cap: '' (square) · 'start' (block-start rounded, block-end
		 * square) · 'end' (the inverse).
		 */
		cap: '',
	};
	onConnect() {
		this.observe('cap', this.syncCap);
		this.syncCap();
	}
	syncCap() {
		const cap = this.state.cap;
		if (cap === 'start' || cap === 'end') {
			this.dataset.endCap = cap;
		} else {
			this.removeAttribute('data-end-cap');
		}
	}
	barDirection() {
		return this.state.orientation === 'vertical' ? 'column' : 'row';
	}
	render() {
		this.html`
			<div class="region-bar" data-orientation=${this.state.orientation || 'horizontal'} data-direction=${this.barDirection} data-align="center" data-end-cap=${this.state.cap || ''}>
				<div class="bar-region bar-start" data-direction=${this.barDirection} data-align="center"><slot name="start"></slot></div>
				<div class="bar-region bar-center" data-direction=${this.barDirection} data-align="center"><slot name="center"></slot></div>
				<div class="bar-region bar-end" data-direction=${this.barDirection} data-align="center"><slot name="end"></slot></div>
				<slot></slot>
			</div>
		`;
	}
}
customElements.define('ui-region-bar', UIRegionBar);
