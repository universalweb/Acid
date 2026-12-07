/**
 * <i0-component name="empty-state" tag="ui-empty-state" version="1.2.2">
 *
 * NAME: empty-state
 * TAG: ui-empty-state
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-empty-state — the placeholder for a view with no content: an icon,
 * a heading ('Nothing here yet' by default), a hint, and an optional
 * action. The action is a ui-button (primary, small) that emits
 * empty-state:action. Each optional part is in the DOM only while its
 * text is set.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-empty-state
 *     .state.heading=${'No results'}
 *     .state.hint=${'Try a different search.'}
 *     .state.actionLabel=${'Reset filters'}
 *     @empty-state:action=${this.onReset}></ui-empty-state>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIEmptyState } from './index.js';
 *   const host = new UIEmptyState({ heading: 'No results', actionLabel: 'Reset filters' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * empty-state:action { label:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-button
 * ui-icon
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
/*
 * Every name in the icon set is lowercase kebab: inbox, message-circle,
 * brand-github. Any other text, such as an emoji or a sign, is a glyph.
 */
const ICON_NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
export class UIEmptyState extends WebComponent {
	static url = import.meta.url;
	static styles = {
		emptyState: './index.css',
	};
	static state = {
		actionLabel: '',
		hint: '',
		icon: '',
		heading: 'Nothing here yet',
	};
	handleAction() {
		this.emit('empty-state:action', {
			label: this.state.actionLabel,
		});
	}
	/*
	 * Optional parts are METHOD spots, not inline ternaries in the template.
	 * An inline `${cond ? this.htmlElement`…` : ''}` is evaluated once while the
	 * template is being built, which is before the spot exists to own it — so a
	 * branch that is already true on the FIRST render mounts its element with
	 * its @click never wired. The button appeared, looked right, and did
	 * nothing; only a branch that flipped on LATER got a working listener.
	 * `${this.renderAction}` hands the framework a function it can call per
	 * render instead, which is the same contract ui-panel documents for
	 * renderBody.
	 */
	/* A name is drawn by ui-icon at the glyph's size; a glyph is painted as text. */
	renderIcon() {
		if (!this.state.icon) {
			return '';
		}
		if (ICON_NAME.test(this.state.icon)) {
			return this.htmlElement`<div class="empty-icon" aria-hidden="true"><ui-icon .state.name=${this.state.icon}></ui-icon></div>`;
		}
		return this.htmlElement`<div class="empty-icon" aria-hidden="true">${this.state.icon}</div>`;
	}
	renderHint() {
		if (!this.state.hint) {
			return '';
		}
		return this.htmlElement`<div class="empty-hint">${this.state.hint}</div>`;
	}
	renderAction() {
		if (!this.state.actionLabel) {
			return '';
		}
		return this.htmlElement`<ui-button class="empty-action" .state.text=${this.state.actionLabel} .state.tone=${'primary'} .state.size=${'sm'} @button:click=${this.handleAction}></ui-button>`;
	}
	render() {
		this.html`
			<div class="empty" data-direction="column" data-align="center" data-gap="sm">
				${this.renderIcon}
				<div class="empty-title">${this.state.heading}</div>
				${this.renderHint}
				${this.renderAction}
			</div>
		`;
	}
}
customElements.define('ui-empty-state', UIEmptyState);
