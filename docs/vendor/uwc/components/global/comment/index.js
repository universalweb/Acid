/**
 * <i0-component name="comment" tag="ui-comment" version="2.0.3">
 *
 * NAME: comment
 * TAG: ui-comment
 * VERSION: 2.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-comment — one row in a comment thread: the author's face, then the
 * name, the handle and how long ago over the words, with the actions
 * under them. A reply is indented under the comment it answers and
 * joined to it by a thread line. Reply opens a box under the comment.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-comment
 *   .state.id=${'c1'}
 *   .state.author=${'Ada Lovelace'}
 *   .state.handle=${'@ada'}
 *   .state.href=${'/@ada/'}
 *   .state.text=${'The overlay sits too low.'}
 *   .state.time=${this.state.time}
 *   .state.votes=${this.state.votes}
 *   .state.replyCount=${2}
 *   @comment:vote=${this.handleVote}
 *   @comment:reply=${this.handleReply}></ui-comment>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // comment:vote detail.data is id, value, votes.
 * // comment:reply detail.data is id.
 * static state = {
 *   time: 1760342400000,
 *   votes: 4,
 *   replyTo: '',
 * };
 * handleVote(domEvent) {
 *   this.state.votes = domEvent.detail.data.votes;
 * }
 * handleReply(domEvent) {
 *   this.state.replyTo = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * comment:vote
 * comment:reply
 * comment:submit
 * comment:cancel
 * comment:collapse
 * comment:remove
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-comment-section
 * ui-comment-composer
 * ui-avatar
 * ui-post
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/button/index.js';
import 'uwc/comment-composer/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/text/index.js';
import { componentHTML, WebComponent } from 'uwc';
import { blank } from 'uwc/core/format/text.js';
import { linkHref } from 'uwc/core/net/url.js';
import { formatLocaleAge, formatLocaleStamp } from 'uwc/core/time/locale.js';
import { isFalse, isTrue } from 'uwc/core/utilities.js';
// The indent stops here: a deeper reply keeps the indent of this level.
const MAX_RAILS = 8;
/*
 * One cell for each level above the comment, the nearest levels when there
 * are more than the indent holds. A cell is a line passing by on its way to a
 * later reply (line), the bend into this comment (elbow), the bend with the
 * line running on (tee), or an empty step (none). A comment with no rails
 * stamped does not know where its thread ends, so it draws the bend alone.
 */
function railCellsFor(depth, rails) {
	const levels = Math.max(0, Math.floor(Number(depth) || 0));
	const flags = String(rails ?? '');
	const cells = [];
	for (let level = Math.max(0, levels - MAX_RAILS); level < levels; level += 1) {
		const runsOn = flags[level] === '1';
		if (level === levels - 1) {
			cells.push(runsOn ? 'tee' : 'elbow');
		} else {
			cells.push(runsOn ? 'line' : 'none');
		}
	}
	return cells;
}
export class UIComment extends WebComponent {
	static url = import.meta.url;
	static styles = {
		comment: './index.css',
	};
	static state = {
		id: '',
		parentId: '',
		author: '',
		// Shown muted after the name, as written: '@ada'.
		handle: '',
		// The author's page. With one, the name and the face are links to it.
		href: '',
		avatar: '',
		text: '',
		time: 0,
		// The short time beside the name. Empty says how long ago `time` was.
		timeLabel: '',
		votes: 0,
		vote: 0,
		depth: 0,
		replyCount: 0,
		expanded: true,
		muted: false,
		/*
		 * One character for each level above the comment: 1 where that level's
		 * line runs on past this row to a later reply. ui-comment-section stamps it.
		 */
		rails: '',
		// Derived from depth and rails: what each step of the indent draws.
		railCells: [],
		// Only false leaves the score and its two arrows out, for a thread nobody votes in.
		showVotes: true,
		// True adds Delete. The owner says who may remove which comment.
		removable: false,
		// True opens the reply box under the comment. The owner writes it; ui-comment-section does.
		replying: false,
		// The reply being written. It is emptied when the box closes.
		replyText: '',
	};
	onConnect() {
		super.onConnect();
		this.setAttribute('role', 'listitem');
		this.observe([
			'depth',
			'rails',
		], this.syncRails, {
			immediate: true,
		});
		this.observe('replying', this.syncReplyDraft);
	}
	syncRails() {
		this.state.railCells = railCellsFor(this.state.depth, this.state.rails);
	}
	/* The box is kept between openings, so a draft left in it would come back under the next Reply. */
	syncReplyDraft() {
		if (this.state.replying !== true && this.state.replyText !== '') {
			this.state.replyText = '';
		}
	}
	displayName() {
		const label = String(this.state.author ?? '').trim();
		if (label === '') {
			return 'Anonymous';
		}
		return label;
	}
	// An anchor with no href is not a link, and a script URL is not navigation.
	hrefValue() {
		return linkHref(this.state.href);
	}
	handleHidden() {
		return blank(this.state.handle);
	}
	/* The owner's own short label wins. Without one the comment says how long ago it was written. */
	timeWords() {
		if (!blank(this.state.timeLabel)) {
			return this.state.timeLabel;
		}
		return formatLocaleAge(this.state.time);
	}
	timeHidden() {
		return this.timeWords() === '';
	}
	// The full date and time behind the short label. No time is no tooltip.
	timeStamp() {
		return formatLocaleStamp(this.state.time);
	}
	depthValue() {
		return Number(this.state.depth) || 0;
	}
	isCollapsed() {
		return isFalse(this.state.expanded);
	}
	repliesExpanded() {
		return !isFalse(this.state.expanded);
	}
	hasReplies() {
		return (Number(this.state.replyCount) || 0) > 0;
	}
	// The line down from the face to the replies. A comment with none, or with them hidden, ends at its face.
	stemHidden() {
		return !this.hasReplies() || this.isCollapsed();
	}
	isUpvoted() {
		return Number(this.state.vote) === 1;
	}
	isDownvoted() {
		return Number(this.state.vote) === -1;
	}
	upTone() {
		return this.isUpvoted() ? 'primary' : 'neutral';
	}
	downTone() {
		return this.isDownvoted() ? 'primary' : 'neutral';
	}
	collapseLabel() {
		if (this.isCollapsed()) {
			return 'Show replies';
		}
		return 'Hide replies';
	}
	expandedFlag() {
		return this.repliesExpanded() ? 'true' : 'false';
	}
	hideCollapse() {
		return !this.hasReplies();
	}
	replyPlaceholder() {
		return `Reply to ${this.displayName()}`;
	}
	applyVote(nextVote) {
		const current = Number(this.state.vote) || 0;
		const next = current === nextVote ? 0 : nextVote;
		this.state.vote = next;
		this.state.votes = (Number(this.state.votes) || 0) + (next - current);
		this.emit('comment:vote', {
			id: this.state.id,
			value: next,
			votes: this.state.votes,
		});
	}
	handleUp() {
		this.applyVote(1);
	}
	handleDown() {
		this.applyVote(-1);
	}
	/* Asks; the owner opens the reply box by writing replying, or does not. */
	handleReply() {
		this.emit('comment:reply', {
			id: this.state.id,
		});
	}
	/* Asks; the owner removes the comment from its items, or refuses. */
	handleRemove() {
		this.emit('comment:remove', {
			id: this.state.id,
		});
	}
	handleCollapse() {
		this.state.expanded = isFalse(this.state.expanded);
		this.emit('comment:collapse', {
			id: this.state.id,
			expanded: isTrue(this.state.expanded),
		});
	}
	/* The box's own events stop here: a thread speaks through comment events only. */
	handleReplyInput(domEvent) {
		domEvent.stopPropagation();
		this.state.replyText = domEvent.detail?.data?.value ?? '';
	}
	/* Asks; the owner keeps the reply and closes the box, or leaves the words to be sent again. */
	handleReplySubmit(domEvent) {
		domEvent.stopPropagation();
		this.emit('comment:submit', {
			id: this.state.id,
			text: domEvent.detail?.data?.value ?? '',
		});
	}
	handleReplyCancel(domEvent) {
		domEvent.stopPropagation();
		this.emit('comment:cancel', {
			id: this.state.id,
		});
	}
	railCell(kind) {
		return componentHTML`<span class="comment-rail" data-rail=${kind}></span>`;
	}
	/* The face is a link for the pointer only: the name beside it is the link a keyboard and a screen reader meet. */
	face() {
		const href = this.hrefValue();
		if (href !== '') {
			return this.htmlElement`
				<a class="comment-face" href=${href} tabindex="-1" aria-hidden="true" data-direction="row">
					<ui-avatar .state.name=${this.displayName} .state.src=${this.state.avatar} .state.size=${'sm'}></ui-avatar>
				</a>
			`;
		}
		return this.htmlElement`
			<span class="comment-face" aria-hidden="true" data-direction="row">
				<ui-avatar .state.name=${this.displayName} .state.src=${this.state.avatar} .state.size=${'sm'}></ui-avatar>
			</span>
		`;
	}
	nameView() {
		const href = this.hrefValue();
		if (href !== '') {
			return this.htmlElement`
				<a class="comment-author" part="author" href=${href}><ui-text .state.text=${this.displayName} .state.weight=${'semibold'}></ui-text></a>
			`;
		}
		return this.htmlElement`
			<span class="comment-author" part="author"><ui-text .state.text=${this.displayName} .state.weight=${'semibold'}></ui-text></span>
		`;
	}
	/* Built the first time Reply opens it, then kept, so the field is there at once on the next opening. */
	replyBox() {
		if (this.state.replying !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-comment-composer class="comment-reply-box animation-fade-in animation-fast"
				.state.value=${this.state.replyText}
				.state.placeholder=${this.replyPlaceholder}
				.state.submitText=${'Reply'}
				.state.showCancel=${true}
				.state.autoFocus=${true}
				@comment-composer:input=${this.handleReplyInput}
				@comment-composer:submit=${this.handleReplySubmit}
				@comment-composer:cancel=${this.handleReplyCancel}></ui-comment-composer>
		`;
	}
	// Each optional part is in the DOM only while it shows.
	stemPart() {
		if (this.stemHidden()) {
			return '';
		}
		return this.htmlElement`<span class="comment-stem"></span>`;
	}
	handlePart() {
		if (this.handleHidden()) {
			return '';
		}
		return this.htmlElement`<ui-text class="comment-handle" part="handle" .state.text=${this.state.handle} .state.variant=${'caption'} .state.tone=${'muted'}></ui-text>`;
	}
	timePart() {
		if (this.timeHidden()) {
			return '';
		}
		return this.htmlElement`<time class="comment-time" part="time" tooltip=${this.timeStamp()}><ui-text .state.text=${this.timeWords} .state.variant=${'caption'} .state.tone=${'muted'}></ui-text></time>`;
	}
	scorePart() {
		if (this.state.showVotes === false) {
			return '';
		}
		return this.htmlElement`
			<div class="comment-score" data-direction="row" data-inline data-align="center" data-gap="2xs">
				<ui-icon-button class="comment-up"
					.state.icon=${'chevron-up'}
					.state.size=${'sm'}
					.state.tone=${this.upTone}
					.state.pressed=${this.isUpvoted}
					.state.tooltip=${'Upvote'}
					@icon-button:click=${this.handleUp}></ui-icon-button>
				<span class="comment-votes" aria-live="polite">${this.state.votes}</span>
				<ui-icon-button class="comment-down"
					.state.icon=${'chevron-down'}
					.state.size=${'sm'}
					.state.tone=${this.downTone}
					.state.pressed=${this.isDownvoted}
					.state.tooltip=${'Downvote'}
					@icon-button:click=${this.handleDown}></ui-icon-button>
			</div>
		`;
	}
	collapsePart() {
		if (this.hideCollapse()) {
			return '';
		}
		return this.htmlElement`<ui-button class="comment-collapse"
			.state.variant=${'ghost'}
			.state.tone=${'muted'}
			.state.size=${'xs'}
			.state.text=${this.collapseLabel}
			.state.expanded=${this.expandedFlag}
			@button:click=${this.handleCollapse}></ui-button>`;
	}
	removePart() {
		if (this.state.removable !== true) {
			return '';
		}
		return this.htmlElement`<ui-button class="comment-remove"
			.state.variant=${'ghost'}
			.state.tone=${'muted'}
			.state.size=${'xs'}
			.state.text=${'Delete'}
			@button:click=${this.handleRemove}></ui-button>`;
	}
	/*
	 * The indent box is in the DOM only at depth 1 and deeper. It reads state
	 * alone (depth, and the railCells the observer derives from depth and
	 * rails), so it stands as a bare spot.
	 */
	railsPart() {
		if (this.depthValue() === 0) {
			return '';
		}
		return this.htmlElement`<div class="comment-rails" data-direction="row" data-shrink="0" aria-hidden="true">${this.list('railCells', this.railCell)}</div>`;
	}
	render() {
		this.html`
			<article class="comment"
				data-direction="row"
				data-depth=${this.depthValue}
				?data-collapsed=${this.isCollapsed}>
				${this.railsPart}
				<div class="comment-gutter" data-direction="column" data-align="center" data-shrink="0">
					${this.face}
					${this.stemPart}
				</div>
				<div class="comment-main" data-direction="column" data-gap="2xs" data-flex="1">
					<header class="comment-head" data-direction="row" data-wrap data-align="baseline" data-column-gap="xs">
						${this.nameView}
						${this.handlePart}
						${this.timePart}
					</header>
					<ui-text class="comment-text" part="text" .state.text=${this.state.text}></ui-text>
					<div class="comment-actions" data-direction="row" data-wrap data-align="center" data-gap="xs">
						${this.scorePart}
						<ui-button class="comment-reply"
							.state.variant=${'ghost'}
							.state.tone=${'muted'}
							.state.size=${'xs'}
							.state.text=${'Reply'}
							.state.pressed=${this.state.replying === true}
							@button:click=${this.handleReply}></ui-button>
						${this.collapsePart}
						${this.removePart}
					</div>
					${this.replyBox}
				</div>
			</article>
		`;
	}
}
customElements.define('ui-comment', UIComment);
