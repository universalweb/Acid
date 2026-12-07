/**
 * <i0-component name="poll" tag="ui-poll" version="1.0.5">
 *
 * NAME: poll
 * TAG: ui-poll
 * VERSION: 1.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A question and its choices. One pick, or several. Vote locks the
 * tally and shows each share.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-poll
 *   .state.question=${'Which should we build first?'}
 *   .state.items=${this.state.choices}
 *   @poll:vote=${this.handleVote}></ui-poll>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // poll:vote detail.data is totalVotes.
 * // Each item is one ui-poll-option. The poll draws the rows.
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
import 'uwc/button/index.js';
import { WebComponent } from 'uwc';
import { UIPollOption } from 'uwc/poll-option/index.js';
export class UIPoll extends WebComponent {
	static url = import.meta.url;
	static styles = {
		poll: './index.css',
	};
	static state = {
		items: [],
		question: '',
		multiple: false,
		instant: false,
		variant: 'default',
		locked: false,
		showResults: false,
		hasSelection: false,
		totalVotes: 0,
		buttonText: 'Vote',
		votedLabel: 'Voted ✓',
	};
	optionKey(item) {
		return item.id;
	}
	handleSelect(domEvent) {
		if (this.state.locked) {
			return;
		}
		const id = domEvent.detail?.data?.id;
		if (id === undefined || id === null) {
			return;
		}
		const options = this.state.items;
		let anySelected = false;
		for (let index = 0; index < options.length; index += 1) {
			const option = options[index];
			if (this.state.multiple) {
				if (option.id === id) {
					option.selected = !option.selected;
				}
			} else {
				option.selected = option.id === id;
			}
			if (option.selected) {
				anySelected = true;
			}
		}
		this.state.hasSelection = anySelected;
		// Single-select instant mode skips the Vote button entirely.
		if (this.state.instant && !this.state.multiple) {
			this.lockIn();
		}
	}
	lockIn() {
		if (this.state.locked) {
			return;
		}
		const options = this.state.items;
		let anySelected = false;
		for (let index = 0; index < options.length; index += 1) {
			if (options[index].selected) {
				anySelected = true;
				break;
			}
		}
		if (!anySelected) {
			return;
		}
		// Tally the user's +1 onto each picked option, then total.
		let total = 0;
		for (let index = 0; index < options.length; index += 1) {
			const option = options[index];
			const base = Number(option.votes) || 0;
			const tallied = option.selected ? base + 1 : base;
			option.votes = tallied;
			total += tallied;
		}
		// Deep-write the group-relative percentage onto each option (event-time,
		// not per render) and reveal — the child's bar animates to it.
		for (let index = 0; index < options.length; index += 1) {
			const option = options[index];
			option.percentage = total > 0 ? Math.round((Number(option.votes) / total) * 100) : 0;
			option.revealed = true;
		}
		this.assignState({
			locked: true,
			showResults: true,
			totalVotes: total,
		});
		this.emit('poll:vote', {
			totalVotes: total,
		});
	}
	handleVoteClick() {
		this.lockIn();
	}
	voteDisabled() {
		return Boolean(this.state.locked || !this.state.hasSelection);
	}
	voteText() {
		return this.state.locked ? this.state.votedLabel : this.state.buttonText;
	}
	get pollGap() {
		if (this.state.variant === 'feature') {
			return 'md';
		}
		return 'sm';
	}
	questionPart() {
		if (!this.state.question) {
			return '';
		}
		return this.htmlElement`<p class="poll-q">${this.state.question}</p>`;
	}
	totalPart() {
		if (!this.state.showResults) {
			return '';
		}
		return this.htmlElement`<span class="poll-total">${this.state.totalVotes} votes</span>`;
	}
	footPart() {
		if (this.state.instant) {
			return '';
		}
		return this.htmlElement`
			<div class="poll-foot" data-direction="row" data-align="center" data-gap="sm">
				<ui-button class="poll-vote" .state.text=${this.voteText} .state.variant=${'solid'} .state.tone=${'primary'} .state.size=${'sm'} .state.disabled=${this.voteDisabled} @button:click=${this.handleVoteClick}></ui-button>
				${this.totalPart}
			</div>`;
	}
	render() {
		this.html`
			<div
				class="poll"
				data-direction="column"
				data-gap=${this.pollGap}
				data-variant=${this.state.variant}
				?data-locked=${this.state.locked}
				?data-multiple=${this.state.multiple}>
				${this.questionPart}
				<div class="poll-opts" data-direction="column" data-gap="xs" @poll:select=${this.handleSelect}>
					${this.list('items', UIPollOption, this.optionKey)}
				</div>
				${this.footPart}
			</div>
		`;
	}
}
customElements.define('ui-poll', UIPoll);
