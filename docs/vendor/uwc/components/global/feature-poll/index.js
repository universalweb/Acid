/**
 * <i0-component name="feature-poll" tag="ui-feature-poll" version="1.0.4">
 *
 * NAME: feature-poll
 * TAG: ui-feature-poll
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A feature poll with a description on each choice and a Cast vote
 * button. A vote locks the choices and shows the tally.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-feature-poll
 *   .state.question=${'Which should we build first?'}
 *   .state.items=${this.state.choices}
 *   @poll:vote=${this.handleVote}></ui-feature-poll>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // poll:vote detail.data is totalVotes.
 * static state = {
 *   choices: [
 *     {
 *       id: 'wallet',
 *       label: 'Wallet',
 *       description: 'Send and hold.',
 *       votes: 12,
 *     },
 *     {
 *       id: 'stake',
 *       label: 'Staking',
 *       description: 'Lock a balance.',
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
export class UIFeaturePoll extends UIPoll {
	static url = import.meta.url;
	static state = {
		variant: 'feature',
		buttonText: 'Cast vote',
	};
}
customElements.define('ui-feature-poll', UIFeaturePoll);
