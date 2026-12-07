/**
 * <i0-component name="vote-item" tag="ui-vote-item" version="1.1.1">
 *
 * NAME: vote-item
 * TAG: ui-vote-item
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One row of a vote tally: a label, a description, and an upvote. The
 * tally holds this row.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-vote-tally
 *   .state.heading=${'Next'}
 *   .state.items=${this.state.rows}></ui-vote-tally>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The tally holds each row. An upvote emits vote-tally:toggle with id. The tally writes voted and votes and emits nothing.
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
 *       votes: 9,
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * vote-tally:toggle { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import { WebComponent } from 'uwc';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
const COUNT_MS = 500;
export class UIVoteItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		voteItem: './index.css',
	};
	static state = {
		id: '',
		label: '',
		description: '',
		votes: 0,
		shownVotes: 0,
		voted: false,
	};
	onConnect() {
		this.counting = false;
		// Roll the displayed count whenever the real vote count changes.
		this.observe('votes', () => {
			this.countTo(Number(this.state.votes) || 0);
		});
	}
	onMount() {
		this.countTo(Number(this.state.votes) || 0);
	}
	countTo(target) {
		this.countTarget = target;
		if (prefersReducedMotion()) {
			this.state.shownVotes = target;
			return;
		}
		this.countFrom = Number(this.state.shownVotes) || 0;
		this.countStart = globalThis.performance.now();
		if (!this.counting) {
			this.counting = true;
			this.countStep();
		}
	}
	countStep() {
		if (this.isDisconnected) {
			this.counting = false;
			return;
		}
		const elapsed = globalThis.performance.now() - this.countStart;
		const fraction = Math.min(1, elapsed / COUNT_MS);
		const eased = 1 - ((1 - fraction) ** 3);
		this.state.shownVotes = Math.round(this.countFrom + ((this.countTarget - this.countFrom) * eased));
		if (fraction < 1) {
			this.nextFrame().then(() => {
				this.countStep();
			});
			return;
		}
		this.state.shownVotes = this.countTarget;
		this.counting = false;
	}
	handleUp() {
		this.emit('vote-tally:toggle', {
			id: this.state.id,
		});
	}
	hideDescription() {
		return !this.state.description;
	}
	descriptionPart() {
		if (this.hideDescription()) {
			return '';
		}
		return this.htmlElement`<span class="vote-description">${this.state.description}</span>`;
	}
	/*
	 * The upvote is a ui-button toggle: an outline face with the chevron in its
	 * lead slot over the count. Voted, it takes the primary tone and pressed, so
	 * it says aria-pressed true; unvoted it says false. The tally writes voted.
	 */
	render() {
		this.html`
			<div class="vote" data-direction="row" data-align="stretch" data-gap="sm" ?data-voted=${this.state.voted}>
				<ui-button class="vote-up" .state.variant=${'outline'} .state.tone=${this.state.voted === true ? 'primary' : 'muted'} .state.size=${'xs'} .state.pressed=${this.state.voted === true} .state.aria.label=${'Upvote'} @button:click=${this.handleUp}>
					<ui-icon slot="lead" class="vote-chevron" .state.name=${'chevron-up'} .state.size=${'sm'}></ui-icon>
					<span class="vote-count">${this.state.shownVotes}</span>
				</ui-button>
				<span class="vote-text" data-direction="column" data-justify="center" data-gap="2xs">
					<span class="vote-label">${this.state.label}</span>
					${this.descriptionPart}
				</span>
			</div>
		`;
	}
}
customElements.define('ui-vote-item', UIVoteItem);
