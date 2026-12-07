/**
 * <i0-component name="poll-widget" tag="ui-poll-widget" version="1.0.4">
 *
 * NAME: poll-widget
 * TAG: ui-poll-widget
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A compact poll for a sidebar or a card. The button reads Submit.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-poll-widget
 *   .state.question=${'Wanted surfaces'}
 *   .state.items=${this.state.choices}
 *   @poll:vote=${this.handleVote}></ui-poll-widget>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // poll:vote detail.data is totalVotes.
 * // A pick writes selected. Submit writes votes, percentage, and revealed, then locks.
 * static state = {
 *   choices: [
 *     {
 *       id: 'mobile',
 *       label: 'Mobile',
 *       votes: 12,
 *     },
 *     {
 *       id: 'desktop',
 *       label: 'Desktop',
 *       votes: 9,
 *     },
 *   ],
 *   total: 0,
 * };
 * handleVote(domEvent) {
 *   this.state.total = domEvent.detail.data.totalVotes;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * poll:vote { totalVotes:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIPoll } from 'uwc/poll/index.js';
export class UIPollWidget extends UIPoll {
	static url = import.meta.url;
	static state = {
		variant: 'widget',
		buttonText: 'Submit',
	};
}
customElements.define('ui-poll-widget', UIPollWidget);
