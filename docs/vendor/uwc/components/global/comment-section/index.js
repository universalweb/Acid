/**
 * <i0-component name="comment-section" tag="ui-comment-section" version="2.1.5">
 *
 * NAME: comment-section
 * TAG: ui-comment-section
 * VERSION: 2.1.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-comment-section — threaded comments. A flat `items` array with
 * `parentId` is drawn as a thread of ui-comment rows: a reply stands
 * under the comment it answers, joined by a thread line. A
 * ui-comment-composer above the thread writes a new comment, and Reply
 * opens one under the comment being answered. Sort is sibling-local
 * (newest / oldest / top).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-comment-section .state.items=${this.state.comments} .state.sort=${'oldest'}
 *     .state.composerName=${'Ada Lovelace'} .state.composerAvatar=${'/images/robot-frien.jpg'}
 *     @comment-section:submit=${this.handleSubmit}></ui-comment-section>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UICommentSection } from './index.js';
 *   const section = new UICommentSection({
 *     items: [
 *       { id: 'c1', author: 'Ada Lovelace', handle: '@ada', href: '/@ada/', text: 'The overlay sits too low.', time: 1700000000000, votes: 4 },
 *       { id: 'c2', parentId: 'c1', author: 'Tom Marchi', handle: '@tom', text: 'Raised the track height.', time: 1700000001000 },
 *     ],
 *   });
 *   section.addEventListener('comment-section:submit', (domEvent) => {
 *     console.log(domEvent.detail.data.text, domEvent.detail.data.parentId);
 *   });
 *   document.body.append(section);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * comment-section:submit
 * comment-section:reply
 * comment-section:vote
 * comment-section:collapse
 * comment-section:remove
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-comment
 * ui-comment-composer
 * ui-post
 * ui-empty-state
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/comment-composer/index.js';
import 'uwc/empty-state/index.js';
import { WebComponent } from 'uwc';
import { UIComment } from 'uwc/comment/index.js';
import { isArray, isEmpty, isTrue } from 'uwc/core/utilities.js';
function parentKey(item) {
	const key = item?.parentId;
	if (key === undefined || key === null || key === '') {
		return '';
	}
	return String(key);
}
function compareComments(first, second, sortMode) {
	if (sortMode === 'top') {
		const voteDelta = (Number(second.votes) || 0) - (Number(first.votes) || 0);
		if (voteDelta !== 0) {
			return voteDelta;
		}
	}
	const firstTime = Number(first.time) || 0;
	const secondTime = Number(second.time) || 0;
	if (sortMode === 'oldest') {
		return firstTime - secondTime;
	}
	return secondTime - firstTime;
}
function sortCommentBucket(bucket, sortMode) {
	const count = bucket.length;
	if (count < 2) {
		return;
	}
	bucket.sort((first, second) => {
		return compareComments(first, second, sortMode);
	});
}
/*
 * Walks one comment's replies in order and stamps what each row draws: its
 * depth, its count of direct replies, and its rails. `trail` is the rails of
 * the comment being answered. A reply adds one character to it: 1 when a
 * later reply to the same comment follows, so the line runs on past this row.
 */
function flattenComments(childrenOf, ancestorId, depth, trail, ordered) {
	const bucket = childrenOf.get(ancestorId);
	if (!bucket) {
		return;
	}
	const bucketCount = bucket.length;
	for (let index = 0; index < bucketCount; index += 1) {
		const item = bucket[index];
		let rails = '';
		if (depth > 0) {
			rails = `${trail}${index < bucketCount - 1 ? '1' : '0'}`;
		}
		item.depth = depth;
		item.rails = rails;
		const replies = childrenOf.get(item.id);
		item.replyCount = replies ? replies.length : 0;
		ordered.push(item);
		flattenComments(childrenOf, item.id, depth + 1, rails, ordered);
	}
}
function isUnderCollapsed(item, byId) {
	let key = parentKey(item);
	while (key) {
		const ancestor = byId.get(key);
		if (!ancestor) {
			return false;
		}
		if (ancestor.expanded === false) {
			return true;
		}
		key = parentKey(ancestor);
	}
	return false;
}
function stampCommentThread(items, sortMode) {
	if (!isArray(items)) {
		return [];
	}
	const count = items.length;
	const byId = new Map();
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item?.id) {
			continue;
		}
		byId.set(item.id, item);
	}
	const childrenOf = new Map();
	const groupIds = [];
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item?.id) {
			continue;
		}
		let key = parentKey(item);
		if (key !== '' && !byId.has(key)) {
			key = '';
		}
		let bucket = childrenOf.get(key);
		if (!bucket) {
			bucket = [];
			childrenOf.set(key, bucket);
			groupIds.push(key);
		}
		bucket.push(item);
	}
	const groupCount = groupIds.length;
	for (let index = 0; index < groupCount; index += 1) {
		sortCommentBucket(childrenOf.get(groupIds[index]), sortMode);
	}
	const ordered = [];
	flattenComments(childrenOf, '', 0, '', ordered);
	const orderedCount = ordered.length;
	for (let index = 0; index < orderedCount; index += 1) {
		const item = ordered[index];
		item.muted = isUnderCollapsed(item, byId);
	}
	return ordered;
}
export class UICommentSection extends WebComponent {
	static url = import.meta.url;
	static styles = {
		commentSection: './index.css',
	};
	static state = {
		items: [],
		/* Derived view of `items` (sibling sort + muted). Callers write `items`. */
		thread: [],
		sort: 'newest',
		// The draft of a new top-level comment. A reply's draft is the comment's own.
		composerText: '',
		// The writer: the author of a comment added here, and the face beside the composer. Empty draws no face.
		composerName: 'You',
		composerAvatar: '',
		// The id of the comment whose reply box is open, or '' for none.
		replyTo: '',
		showComposer: true,
		showSort: true,
		// Only false leaves the score and its arrows out of every comment.
		showVotes: true,
	};
	nextId = 0;
	onConnect() {
		super.onConnect();
		this.observe([
			'items',
			'sort',
		], this.handleItemsChange, {
			immediate: true,
		});
		this.observe([
			'showVotes',
			'replyTo',
		], this.reapplyRowFlags);
		this.on('comment:vote', this.handleVote);
		this.on('comment:reply', this.handleReply);
		this.on('comment:collapse', this.handleCollapse);
		this.on('comment:remove', this.handleRemove);
		this.on('comment:submit', this.handleReplySubmit);
		this.on('comment:cancel', this.handleCancelReply);
	}
	/* What every comment takes from the section. It rides the list's rowState, never the caller's items. */
	rowFlags(item) {
		const replyTo = this.state.replyTo;
		return {
			showVotes: this.state.showVotes !== false,
			replying: Boolean(replyTo) && String(item?.id) === String(replyTo),
		};
	}
	reapplyRowFlags() {
		this.list('thread')?.reapplyRowState();
	}
	sortFlag() {
		switch (this.state.sort) {
			case 'oldest': {
				return 'oldest';
			}
			case 'top': {
				return 'top';
			}
			default: {
				return 'newest';
			}
		}
	}
	itemKey(item) {
		return item.id ?? item.key;
	}
	hasNoComments() {
		return !isArray(this.state.items) || isEmpty(this.state.items);
	}
	handleItemsChange() {
		/*
		 * Visible-only `thread`. A same-membership list patch does not re-run a
		 * keep-predicate, so muted descendants must leave the array.
		 */
		const source = isArray(this.state.items) ? this.state.items : [];
		const ordered = stampCommentThread(source, this.sortFlag());
		const visible = [];
		const count = ordered.length;
		for (let index = 0; index < count; index += 1) {
			if (!ordered[index].muted) {
				visible.push(ordered[index]);
			}
		}
		this.state.thread = visible;
	}
	findItem(id) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (items[index]?.id === id) {
				return items[index];
			}
		}
		return null;
	}
	nextCommentId() {
		this.nextId += 1;
		return `c-${this.nextId}`;
	}
	handleComposerInput(domEvent) {
		domEvent.stopPropagation();
		this.state.composerText = domEvent.detail?.data?.value ?? '';
	}
	/* Reply opens the box under that comment, and a second press on the same comment closes it. One box is open at a time. */
	handleReply(domEvent) {
		const id = domEvent.detail?.data?.id || '';
		if (id !== '' && String(this.state.replyTo) === String(id)) {
			this.state.replyTo = '';
			return;
		}
		this.state.replyTo = id;
		this.emit('comment-section:reply', {
			id,
		});
	}
	handleCancelReply() {
		this.state.replyTo = '';
	}
	handleVote(domEvent) {
		const data = domEvent.detail?.data;
		const item = this.findItem(data?.id);
		if (item && data) {
			item.vote = data.value;
			if (data.votes !== undefined) {
				item.votes = data.votes;
			}
		}
		this.handleItemsChange();
		this.emit('comment-section:vote', data);
	}
	handleCollapse(domEvent) {
		const data = domEvent.detail?.data;
		const item = this.findItem(data?.id);
		if (item && data) {
			item.expanded = isTrue(data.expanded);
		}
		this.handleItemsChange();
		this.emit('comment-section:collapse', data);
	}
	/*
	 * A comment asked to be removed. Left alone, the comment goes and its
	 * replies go with it. A caller that must ask a server first cancels the
	 * event and writes items itself.
	 */
	handleRemove(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!this.findItem(id)) {
			return;
		}
		const proceeded = this.emit('comment-section:remove', {
			id,
		}, {
			cancelable: true,
		});
		if (proceeded === false) {
			return;
		}
		const gone = new Set([String(id)]);
		const ordered = stampCommentThread(this.state.items.slice(), 'oldest');
		const orderedCount = ordered.length;
		/* The thread lists a parent before its replies, so one pass finds every descendant. */
		for (let index = 0; index < orderedCount; index += 1) {
			if (gone.has(parentKey(ordered[index]))) {
				gone.add(String(ordered[index].id));
			}
		}
		/* The caller's order is kept: only the removed comments leave it. */
		const items = this.state.items;
		const kept = [];
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			if (!gone.has(String(items[index]?.id))) {
				kept.push(items[index]);
			}
		}
		if (this.state.replyTo && gone.has(String(this.state.replyTo))) {
			this.state.replyTo = '';
		}
		this.state.items = kept;
	}
	handleSortNewest() {
		this.state.sort = 'newest';
	}
	handleSortOldest() {
		this.state.sort = 'oldest';
	}
	handleSortTop() {
		this.state.sort = 'top';
	}
	isSortNewest() {
		return this.sortFlag() === 'newest';
	}
	isSortOldest() {
		return this.sortFlag() === 'oldest';
	}
	isSortTop() {
		return this.sortFlag() === 'top';
	}
	// The chosen option takes the accent ink; the others stay neutral.
	sortTone(mode) {
		return this.sortFlag() === mode ? 'primary' : 'neutral';
	}
	/* The composer above the thread sent a new top-level comment. */
	handleSubmit(domEvent) {
		domEvent?.stopPropagation();
		this.submitComment(this.state.composerText, '');
	}
	/* A comment's reply box sent a reply to that comment. */
	handleReplySubmit(domEvent) {
		const data = domEvent.detail?.data;
		this.submitComment(data?.text, data?.id);
	}
	/*
	 * Asks before it adds. Left alone, the comment joins the thread and the
	 * box that sent it is emptied. A caller that must ask a server first
	 * cancels the event: the draft and an open reply box stay as they are
	 * until the caller empties composerText or replyTo, so a comment that
	 * could not be saved is still there to send again.
	 */
	submitComment(draft, replyId) {
		const text = String(draft ?? '').trim();
		if (text === '') {
			return;
		}
		let parentId = replyId || '';
		if (parentId && !this.findItem(parentId)) {
			parentId = '';
		}
		const id = this.nextCommentId();
		const proceeded = this.emit('comment-section:submit', {
			id,
			text,
			parentId,
		}, {
			cancelable: true,
		});
		if (proceeded === false) {
			return;
		}
		const items = isArray(this.state.items) ? this.state.items.slice() : [];
		items.push({
			id,
			parentId,
			author: String(this.state.composerName ?? '').trim() || 'You',
			avatar: this.state.composerAvatar,
			text,
			time: Date.now(),
			votes: 0,
			vote: 0,
			expanded: true,
		});
		this.clearDraft(replyId);
		this.state.items = items;
	}
	/**
	 * Empties the box a comment was sent from: the reply box under a comment,
	 * or the composer. An owner that cancelled comment-section:submit calls
	 * it once it has saved the comment.
	 * @param {string} [replyId] - The comment that was answered. Empty is the composer.
	 */
	clearDraft(replyId) {
		if (replyId) {
			this.state.replyTo = '';
			return;
		}
		this.state.composerText = '';
	}
	renderSort() {
		if (!isTrue(this.state.showSort)) {
			return '';
		}
		return this.htmlElement`
			<div class="comment-sort" data-direction="row" data-wrap data-align="center" data-gap="xs" role="group" aria-label="Sort comments">
				<ui-button class="comment-sort-option"
					.state.variant=${'ghost'}
					.state.size=${'xs'}
					.state.text=${'Newest'}
					.state.tone=${() => {
						return this.sortTone('newest');
					}}
					.state.pressed=${this.isSortNewest}
					@button:click=${this.handleSortNewest}></ui-button>
				<ui-button class="comment-sort-option"
					.state.variant=${'ghost'}
					.state.size=${'xs'}
					.state.text=${'Oldest'}
					.state.tone=${() => {
						return this.sortTone('oldest');
					}}
					.state.pressed=${this.isSortOldest}
					@button:click=${this.handleSortOldest}></ui-button>
				<ui-button class="comment-sort-option"
					.state.variant=${'ghost'}
					.state.size=${'xs'}
					.state.text=${'Top'}
					.state.tone=${() => {
						return this.sortTone('top');
					}}
					.state.pressed=${this.isSortTop}
					@button:click=${this.handleSortTop}></ui-button>
			</div>
		`;
	}
	renderEmpty() {
		if (!this.hasNoComments()) {
			return '';
		}
		return this.htmlElement`<ui-empty-state
			.state.heading=${'No comments'}
			.state.hint=${'Be the first to write one.'}></ui-empty-state>`;
	}
	// The thread box is in the DOM only while there are comments.
	listPart() {
		if (this.hasNoComments()) {
			return '';
		}
		return this.htmlElement`
			<div class="comment-list" data-direction="column" data-gap="none" role="list">
				${this.list('thread', UIComment, {
					keyFn: this.itemKey,
					rowState: this.rowFlags,
				})}
			</div>
		`;
	}
	renderComposer() {
		if (!isTrue(this.state.showComposer)) {
			return '';
		}
		return this.htmlElement`
			<ui-comment-composer class="comment-composer"
				.state.value=${this.state.composerText}
				.state.name=${this.state.composerName}
				.state.avatar=${this.state.composerAvatar}
				@comment-composer:input=${this.handleComposerInput}
				@comment-composer:submit=${this.handleSubmit}></ui-comment-composer>
		`;
	}
	render() {
		this.html`
			<section class="comment-section" data-direction="column" data-gap="md">
				${this.renderSort}
				${this.renderComposer}
				${this.renderEmpty}
				${this.listPart}
			</section>
		`;
	}
}
customElements.define('ui-comment-section', UICommentSection);
