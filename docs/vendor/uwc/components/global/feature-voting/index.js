/**
 * <i0-component name="feature-voting" tag="ui-feature-voting" version="1.0.3">
 *
 * NAME: feature-voting
 * TAG: ui-feature-voting
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A feature vote list. Each row shows a description and an upvote, and
 * the list ranks the rows by their counts.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-feature-voting
 *   .state.heading=${'Next'}
 *   .state.items=${this.state.rows}></ui-feature-voting>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // An upvote toggles voted and votes on that row. The tally handles it and emits nothing.
 * static state = {
 *   rows: [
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
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIVoteTally } from 'uwc/vote-tally/index.js';
export class UIFeatureVoting extends UIVoteTally {
	static url = import.meta.url;
	static state = {
		variant: 'feature',
	};
}
customElements.define('ui-feature-voting', UIFeatureVoting);
