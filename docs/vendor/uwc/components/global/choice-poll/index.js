/**
 * <i0-component name="choice-poll" tag="ui-choice-poll" version="1.0.4">
 *
 * NAME: choice-poll
 * TAG: ui-choice-poll
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A single-choice poll that locks on the pick and shows the tally.
 * There is no Vote button.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-choice-poll
 *   .state.question=${'Which should we build first?'}
 *   .state.items=${this.state.choices}
 *   @poll:vote=${this.handleVote}></ui-choice-poll>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // poll:vote detail.data is totalVotes.
 * // A pick writes selected, votes, percentage, and revealed on the choice objects, then locks.
 * static state = {
 *   choices: [
 *     {
 *       id: 'wallet',
 *       label: 'Wallet',
 *       votes: 12,
 *     },
 *     {
 *       id: 'stake',
 *       label: 'Staking',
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
export class UIChoicePoll extends UIPoll {
	static url = import.meta.url;
	static state = {
		instant: true,
	};
}
customElements.define('ui-choice-poll', UIChoicePoll);
