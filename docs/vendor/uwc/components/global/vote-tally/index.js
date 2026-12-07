/**
 * <i0-component name="vote-tally" tag="ui-vote-tally" version="1.1.3">
 *
 * NAME: vote-tally
 * TAG: ui-vote-tally
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * An upvote list. Each row shows a count, and the list ranks the rows.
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
 * // An upvote toggles voted and votes on that row. The tally emits nothing.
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
import 'uwc/icon-button/index.js';
import { captureRects, playFlip, WebComponent } from 'uwc';
import { UIVoteItem } from 'uwc/vote-item/index.js';
const TALLY_FLIP_MS = 380;
const TALLY_FLIP_EASE = 'cubic-bezier(0.34, 1.3, 0.64, 1)';
export class UIVoteTally extends WebComponent {
	static url = import.meta.url;
	static styles = {
		voteTally: './index.css',
	};
	static state = {
		items: [],
		sortBy: 'desc',
		heading: '',
		variant: 'default',
	};
	onConnect() {
		// Seed + maintain the ranking the moment `items` is bound (and re-seed if a
		// parent re-applies an unsorted array). `immediate` covers the case where
		// items is already set before connect; the change-guard in applySort stops
		// the reassign from re-triggering this into a loop.
		this.observe('items', () => {
			this.applySort();
		}, {
			immediate: true,
		});
	}
	itemKey(item) {
		return item.id;
	}
	handleVote(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id === undefined || id === null) {
			return;
		}
		const items = this.state.items;
		for (let index = 0; index < items.length; index += 1) {
			const item = items[index];
			if (item.id === id) {
				const wasVoted = Boolean(item.voted);
				item.voted = !wasVoted;
				item.votes = Math.max(0, (Number(item.votes) || 0) + (wasVoted ? -1 : 1));
				break;
			}
		}
		this.reorderWithFlip();
	}
	toggleSort() {
		this.state.sortBy = this.state.sortBy === 'desc' ? 'asc' : 'desc';
		this.reorderWithFlip();
	}
	sortIcon() {
		return this.state.sortBy === 'asc' ? 'arrow-up-narrow-wide' : 'arrow-down-wide-narrow';
	}
	applySort() {
		const direction = this.state.sortBy;
		if (direction === 'none') {
			return;
		}
		const current = this.state.items;
		const sorted = current.slice().sort((first, second) => {
			const firstVotes = Number(first.votes) || 0;
			const secondVotes = Number(second.votes) || 0;
			return direction === 'asc' ? (firstVotes - secondVotes) : (secondVotes - firstVotes);
		});
		// Only write when the order actually changes — this both avoids needless
		// reorders and breaks the observe → applySort → reassign feedback loop.
		let changed = false;
		for (let index = 0; index < sorted.length; index += 1) {
			if (sorted[index] !== current[index]) {
				changed = true;
				break;
			}
		}
		if (changed) {
			this.state.items = sorted;
		}
	}
	async reorderWithFlip() {
		const listEl = this.refs.votelist;
		if (!listEl || this.state.sortBy === 'none') {
			this.applySort();
			return;
		}
		// FIRST: measure every row before the reorder.
		const first = captureRects(listEl.children);
		// LAST: re-rank — the keyed list relocates the SAME nodes via moveBefore.
		this.applySort();
		// INVERT + PLAY on the next frame, once the patch has moved the nodes.
		await this.nextFrame();
		if (this.isDisconnected) {
			return;
		}
		const listAfter = this.refs.votelist;
		if (!listAfter) {
			return;
		}
		playFlip(listAfter.children, first, {
			durationMs: TALLY_FLIP_MS,
			easing: TALLY_FLIP_EASE,
		});
	}
	tallyListGap() {
		return this.state.variant === 'feature' ? 'sm' : 'xs';
	}
	// A press writes asc or desc, never none, so the press never takes its own button out.
	sortPart() {
		if (this.state.sortBy === 'none') {
			return '';
		}
		return this.htmlElement`<ui-icon-button
			class="tally-sort"
			.state.icon=${this.sortIcon}
			.state.variant=${'outline'}
			.state.tone=${'muted'}
			.state.size=${'xs'}
			.state.tooltip=${'Toggle sort order'}
			@icon-button:click=${this.toggleSort}></ui-icon-button>`;
	}
	headPart() {
		if (!this.state.heading) {
			return '';
		}
		return this.htmlElement`
			<div class="tally-head" data-direction="row" data-align="center" data-justify="between" data-gap="xs">
				<span class="tally-title">${this.state.heading}</span>
				${this.sortPart}
			</div>`;
	}
	render() {
		this.html`
			<div class="tally" data-direction="column" data-gap="sm" data-variant=${this.state.variant}>
				${this.headPart}
				<div class="tally-list" data-direction="column" data-gap=${this.tallyListGap} #votelist @vote-tally:toggle=${this.handleVote}>
					${this.list('items', UIVoteItem, this.itemKey)}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-vote-tally', UIVoteTally);
