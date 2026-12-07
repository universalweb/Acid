/**
 * <i0-component name="post" tag="ui-post" version="2.2.3">
 *
 * NAME: post
 * TAG: ui-post
 * VERSION: 2.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-post — one social post. It renders ui-card, and every control in
 * it is its own component: the byline is ui-credit, like is
 * ui-heart-button, reply, repost and share are ui-icon-button in a
 * ui-region-bar strip at the card's foot, and the menu is ui-menu. The
 * owner writes liked, reposted and every count. A press asks through an
 * event and changes nothing here. With showComments the comments are
 * built into the card and the comment button opens and closes them. A
 * press on any count opens the post's analytics. Both open on the
 * framework's collapse. An empty body wrapper stays in the card and
 * hides, so the card body closes.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-post
 *   .state.name=${'Ada Lovelace'}
 *   .state.handle=${'@ada'}
 *   .state.timeLabel=${'2h'}
 *   .state.time=${this.state.posted}
 *   .state.text=${'Mission patch approved.'}
 *   .state.images=${this.state.images}
 *   .state.liked=${this.state.liked}
 *   .state.likeCount=${this.state.likeCount}
 *   @post:like=${this.handleLike}></ui-post>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // post:like detail.data is liked. The post asks; the parent writes the flag and the count.
 * // post:repost detail.data is reposted. post:reply and post:share carry no fields.
 * // post:comments detail.data is commentsOpen. post:analytics detail.data is analyticsOpen.
 * static state = {
 *   posted: 1710000000000,
 *   liked: false,
 *   likeCount: 12,
 *   images: [
 *     {
 *       src: '/images/patch.jpg',
 *       alt: 'A mission patch',
 *     },
 *   ],
 * };
 * handleLike(domEvent) {
 *   const liked = domEvent.detail.data.liked;
 *   this.state.liked = liked;
 *   this.state.likeCount += liked === true ? 1 : -1;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * post:like
 * post:repost
 * post:reply
 * post:share
 * post:comments
 * post:analytics
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-card
 * ui-credit
 * ui-heart-button
 * ui-icon-button
 * ui-image
 * ui-gallery
 * ui-menu
 * ui-region-bar
 * ui-comment-section
 * ui-button
 * ui-metric
 * ui-grid
 * ui-spinner
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/card/index.js';
import 'uwc/comment-section/index.js';
import 'uwc/credit/index.js';
import 'uwc/gallery/index.js';
import 'uwc/grid/index.js';
import 'uwc/heart-button/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/image/index.js';
import 'uwc/menu/index.js';
import 'uwc/region-bar/index.js';
import 'uwc/spinner/index.js';
import 'uwc/text/index.js';
import { isSlotFilled, WebComponent } from 'uwc';
import { formatCompactNumber } from 'uwc/core/format/number.js';
import { blank } from 'uwc/core/format/text.js';
import { formatLocaleStamp } from 'uwc/core/time/locale.js';
import { isArray, isNumber, isString } from 'uwc/core/utilities.js';
import { UIMetric } from 'uwc/metric/index.js';
/* One figure of the analytics, as the ui-metric that draws it: an open cell of the ruled grid, so no frame sits in the post's. */
function figureOf(id, label, value) {
	return {
		id,
		label,
		value,
		variant: 'open',
		density: 'compact',
		tone: 'neutral',
	};
}
/* A count that is not a number is left out. */
function pushFigure(figures, id, label, count) {
	if (!isNumber(count) || !Number.isFinite(count)) {
		return;
	}
	figures.push(figureOf(id, label, formatCompactNumber(count)));
}
/* A figure the owner adds: a number is shortened as the post's own are, and words are shown as given. */
function pushOwnFigure(figures, stat, index) {
	const label = isString(stat?.label) ? stat.label : '';
	if (label === '') {
		return;
	}
	const id = stat.id ?? `stat-${index}`;
	if (isNumber(stat.value)) {
		pushFigure(figures, id, label, stat.value);
		return;
	}
	figures.push(figureOf(id, label, String(stat.value ?? '')));
}
export class UIPost extends WebComponent {
	static url = import.meta.url;
	static styles = {
		post: './index.css',
	};
	static state = {
		name: '',
		handle: '',
		avatar: '',
		href: '',
		timeLabel: '',
		time: 0,
		text: '',
		images: [],
		menu: [],
		liked: false,
		likeCount: 0,
		replyCount: 0,
		reposted: false,
		repostCount: 0,
		// The post's own address. With one, the time is a link to it.
		permalink: '',
		// Only false leaves the action out: a feed with no repost, or nowhere to share to.
		showRepost: true,
		showShare: true,
		// How many people saw the post. null is a post whose views are not counted: no view figure is drawn.
		viewCount: null,
		// True builds the comments into the card: the reply button opens and closes them.
		showComments: false,
		commentsOpen: false,
		// The comments, as ui-comment-section items. The owner writes them.
		comments: [],
		// True while the owner reads the comments: a spinner stands in for them.
		commentsLoading: false,
		// Why the comments could not be read. Words here stand in for the comments.
		commentsError: '',
		commentSort: 'newest',
		showCommentSort: true,
		showCommentVotes: true,
		// The person writing: the face beside the comment box. Empty draws none.
		composerName: '',
		composerAvatar: '',
		// True once the comments have opened: they are built then, and kept.
		commentsBuilt: false,
		// A press on any count opens and closes the analytics.
		analyticsOpen: false,
		// More figures for the analytics, after the post's own: { id, label, value }.
		stats: [],
		// The figures the analytics shows, one ui-metric each, rebuilt from the counts.
		analytics: [],
		// The card's border takes the theme's hover colour while the pointer is over the post or focus is inside it.
		hoverBorder: false,
		// True while light DOM fills the default slot. Written on slotchange.
		bodySlotted: false,
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'viewCount',
			'likeCount',
			'repostCount',
			'replyCount',
			'showRepost',
			'showComments',
			'stats',
		], this.syncAnalytics, {
			immediate: true,
		});
		this.observe([
			'showComments',
			'commentsOpen',
		], this.syncCommentsBuilt, {
			immediate: true,
		});
	}
	/* The post's own figures in reading order, then the owner's. */
	syncAnalytics() {
		const figures = [];
		pushFigure(figures, 'views', 'Views', this.state.viewCount);
		pushFigure(figures, 'likes', 'Likes', this.state.likeCount);
		if (this.state.showRepost !== false) {
			pushFigure(figures, 'reposts', 'Reposts', this.state.repostCount);
		}
		pushFigure(figures, 'comments', this.state.showComments === true ? 'Comments' : 'Replies', this.state.replyCount);
		const stats = isArray(this.state.stats) ? this.state.stats : [];
		const statCount = stats.length;
		for (let index = 0; index < statCount; index += 1) {
			pushOwnFigure(figures, stats[index], index);
		}
		this.state.analytics = figures;
	}
	syncCommentsBuilt() {
		if (this.isCommentsOpen()) {
			this.state.commentsBuilt = true;
		}
	}
	isCommentsOpen() {
		return this.state.showComments === true && this.state.commentsOpen === true;
	}
	/*
	 * A count of 0 is not shown: an empty post reads as icons only. The
	 * caller owns every count, so a press never changes one here.
	 */
	countText(key) {
		const count = this.state[key];
		if (!isNumber(count) || !(count > 0)) {
			return '';
		}
		return formatCompactNumber(count);
	}
	// The full date and time behind the short label. No time is no tooltip.
	timeStamp() {
		return formatLocaleStamp(this.state.time);
	}
	onRendered() {
		this.syncBodySlot();
	}
	syncBodySlot() {
		const slotted = isSlotFilled(this.refs.body_slot);
		if (this.state.bodySlotted !== slotted) {
			this.state.bodySlotted = slotted;
		}
	}
	/*
	 * No words, nothing slotted and no pictures hide the body, and a hidden
	 * element does not fill ui-card's body slot, so the card draws no empty band.
	 */
	bodyHidden() {
		return blank(this.state.text) && this.state.bodySlotted !== true && this.imageCount() === 0;
	}
	imageCount() {
		const images = this.state.images;
		if (!isArray(images)) {
			return 0;
		}
		return images.length;
	}
	repostTone() {
		if (this.state.reposted === true) {
			return 'success';
		}
		return 'neutral';
	}
	handleLike(domEvent) {
		this.emit('post:like', {
			liked: domEvent.detail.data.pressed === true,
		});
	}
	handleRepost() {
		this.emit('post:repost', {
			reposted: this.state.reposted !== true,
		});
	}
	/* With the comments built in, the button opens and closes them. Without, it only asks. */
	handleReply() {
		if (this.state.showComments !== true) {
			this.emit('post:reply', {});
			return;
		}
		const commentsOpen = this.state.commentsOpen !== true;
		this.state.commentsOpen = commentsOpen;
		this.emit('post:comments', {
			commentsOpen,
		});
	}
	handleShare() {
		this.emit('post:share', {});
	}
	toggleAnalytics() {
		const analyticsOpen = this.state.analyticsOpen !== true;
		this.state.analyticsOpen = analyticsOpen;
		this.emit('post:analytics', {
			analyticsOpen,
		});
	}
	/**
	 * Empties the box a comment was sent from, once its owner has saved the
	 * comment: the reply box under parentId, or the comment box.
	 * @param {string} [parentId] - The comment that was answered. Empty is the comment box.
	 */
	clearCommentDraft(parentId) {
		this.findComponent('ui-comment-section')?.clearDraft(parentId);
	}
	replyLabel() {
		if (this.state.showComments === true) {
			return 'Comments';
		}
		return 'Reply';
	}
	/* '' leaves aria-expanded off a reply button that opens nothing. */
	commentsExpanded() {
		if (this.state.showComments !== true) {
			return '';
		}
		return this.state.commentsOpen === true ? 'true' : 'false';
	}
	analyticsExpanded() {
		return this.state.analyticsOpen === true ? 'true' : 'false';
	}
	/* A count reads as a bare number, so its button says what the number counts and what a press opens. */
	countLabel(key, one, many) {
		const count = this.state[key];
		if (!isNumber(count) || !(count > 0)) {
			return '';
		}
		return `${count} ${count === 1 ? one : many}. Post analytics`;
	}
	repliesLabel() {
		if (this.state.showComments === true) {
			return this.countLabel('replyCount', 'comment', 'comments');
		}
		return this.countLabel('replyCount', 'reply', 'replies');
	}
	likeCountTone() {
		if (this.state.liked === true) {
			return 'danger';
		}
		return 'neutral';
	}
	repostCountTone() {
		if (this.state.reposted === true) {
			return 'success';
		}
		return 'neutral';
	}
	loadingPart() {
		if (this.state.commentsLoading !== true) {
			return '';
		}
		return this.htmlElement`<div class="post-comments-loading" data-direction="row" data-justify="center">
			<ui-spinner></ui-spinner>
		</div>`;
	}
	/*
	 * The comments, built the first time they open and kept after that, so a
	 * half-written comment survives closing them. The section's own events
	 * (comment-section:submit, comment-section:remove) pass through the post.
	 * The error keeps ?hidden (live): it is a role=alert region. The section
	 * keeps ?hidden (ref): clearCommentDraft finds it while it waits.
	 */
	commentsRegion() {
		if (this.state.commentsBuilt !== true) {
			return '';
		}
		return this.htmlElement`
			<div class="post-region post-comments" data-direction="column" data-gap="md">
				${this.loadingPart}
				<p class="post-comments-error" role="alert" ?hidden=${blank(this.state.commentsError)}>${this.state.commentsError}</p>
				<ui-comment-section ?hidden=${this.state.commentsLoading === true || !blank(this.state.commentsError)}
					.state.items=${this.state.comments}
					.state.sort=${this.state.commentSort}
					.state.showSort=${this.state.showCommentSort}
					.state.showVotes=${this.state.showCommentVotes}
					.state.composerName=${this.state.composerName}
					.state.composerAvatar=${this.state.composerAvatar}></ui-comment-section>
			</div>
		`;
	}
	/* The short time: plain words, or a link to the post's own page when it has one. */
	timeWords() {
		if (blank(this.state.permalink)) {
			return this.state.timeLabel;
		}
		return this.htmlElement`<a class="post-permalink" href=${this.state.permalink}>${this.state.timeLabel}</a>`;
	}
	menu() {
		if (!isArray(this.state.menu) || this.state.menu.length === 0) {
			return '';
		}
		return this.htmlElement`
			<ui-menu part="menu" .state.items=${this.state.menu} .state.icon=${'ellipsis'} .state.text=${'More'} .state.variant=${'ghost'} .state.size=${'sm'}></ui-menu>
		`;
	}
	/*
	 * The pictures sit under the words, inside the body, as in a feed. One
	 * picture takes the full measure, cropped to 4/3, and opens whole in its
	 * lightbox. More than one is a pair of gallery tiles with no tile marked.
	 */
	media() {
		const count = this.imageCount();
		if (count === 0) {
			return '';
		}
		if (count === 1) {
			return this.htmlElement`
				<ui-image class="post-media" part="media" .state.src=${this.state.images[0].src} .state.alt=${this.state.images[0].alt} .state.aspect=${'4/3'} .state.radius=${'lg'} .state.preview=${true}></ui-image>
			`;
		}
		return this.htmlElement`
			<ui-gallery class="post-media" part="media" .state.items=${this.state.images} .state.layout=${'grid'} .state.columns=${2} .state.radius=${'lg'} .state.activeIndex=${-1}></ui-gallery>
		`;
	}
	timePart() {
		if (blank(this.state.timeLabel)) {
			return '';
		}
		return this.htmlElement`<time class="post-time" part="time" tooltip=${this.timeStamp}>${this.timeWords}</time>`;
	}
	textPart() {
		if (blank(this.state.text)) {
			return '';
		}
		return this.htmlElement`<ui-text class="post-text" part="text" .state.text=${this.state.text}></ui-text>`;
	}
	replyCountPart() {
		if (this.countText('replyCount') === '') {
			return '';
		}
		return this.htmlElement`<ui-button class="post-count" .state.text=${this.countText('replyCount')} .state.variant=${'link'} .state.size=${'xs'} .state.tone=${'neutral'} .state.expanded=${this.analyticsExpanded()} .state.aria.label=${this.repliesLabel()} @button:click=${this.toggleAnalytics}></ui-button>`;
	}
	repostCountPart() {
		if (this.countText('repostCount') === '') {
			return '';
		}
		return this.htmlElement`<ui-button class="post-count" .state.text=${this.countText('repostCount')} .state.variant=${'link'} .state.size=${'xs'} .state.tone=${this.repostCountTone()} .state.expanded=${this.analyticsExpanded()} .state.aria.label=${this.countLabel('repostCount', 'repost', 'reposts')} @button:click=${this.toggleAnalytics}></ui-button>`;
	}
	likeCountPart() {
		if (this.countText('likeCount') === '') {
			return '';
		}
		return this.htmlElement`<ui-button class="post-count" .state.text=${this.countText('likeCount')} .state.variant=${'link'} .state.size=${'xs'} .state.tone=${this.likeCountTone()} .state.expanded=${this.analyticsExpanded()} .state.aria.label=${this.countLabel('likeCount', 'like', 'likes')} @button:click=${this.toggleAnalytics}></ui-button>`;
	}
	viewCountPart() {
		if (this.countText('viewCount') === '') {
			return '';
		}
		return this.htmlElement`<ui-button class="post-count" .state.text=${this.countText('viewCount')} .state.variant=${'link'} .state.size=${'xs'} .state.tone=${'neutral'} .state.expanded=${this.analyticsExpanded()} .state.aria.label=${this.countLabel('viewCount', 'view', 'views')} @button:click=${this.toggleAnalytics}></ui-button>`;
	}
	repostStatPart() {
		if (this.state.showRepost === false) {
			return '';
		}
		return this.htmlElement`<span class="post-stat" slot="start" data-direction="row" data-align="center" data-gap="2xs">
			<ui-icon-button .state.icon=${'repeat-2'} .state.tooltip=${'Repost'} .state.size=${'sm'} .state.pressed=${this.state.reposted === true} .state.tone=${this.repostTone()} @icon-button:click=${this.handleRepost}></ui-icon-button>
			${this.repostCountPart}
		</span>`;
	}
	viewStatPart() {
		if (!isNumber(this.state.viewCount)) {
			return '';
		}
		return this.htmlElement`<span class="post-stat" slot="start" data-direction="row" data-align="center" data-gap="2xs">
			<ui-icon-button .state.icon=${'chart-no-axes-column'} .state.tooltip=${'Post analytics'} .state.size=${'sm'} .state.expanded=${this.analyticsExpanded()} @icon-button:click=${this.toggleAnalytics}></ui-icon-button>
			${this.viewCountPart}
		</span>`;
	}
	sharePart() {
		if (this.state.showShare === false) {
			return '';
		}
		return this.htmlElement`<ui-icon-button slot="end" .state.icon=${'share-2'} .state.tooltip=${'Share'} .state.size=${'sm'} @icon-button:click=${this.handleShare}></ui-icon-button>`;
	}
	// The body keeps ?hidden (slot): bodyHidden reads bodySlotted, which the body slot's slotchange writes.
	render() {
		this.html`
			<ui-card class="post" .state.hoverBorder=${this.state.hoverBorder}>
				<ui-credit slot="header" part="byline" .state.name=${this.state.name} .state.secondary=${this.state.handle} .state.src=${this.state.avatar} .state.href=${this.state.href}></ui-credit>
				<div class="post-meta" slot="header-action" data-direction="row" data-align="center" data-gap="xs">
					${this.timePart}
					${this.menu}
				</div>
				<div class="post-body" data-direction="column" data-gap="md" ?hidden=${this.bodyHidden}>
					${this.textPart}
					<slot #body_slot @slotchange=${this.syncBodySlot}></slot>
					${this.media}
				</div>
				<ui-region-bar class="post-actions" slot="actions" part="actions" role="toolbar" aria-label="Post actions">
					<span class="post-stat" slot="start" data-direction="row" data-align="center" data-gap="2xs">
						<ui-icon-button .state.icon=${'message-circle'} .state.tooltip=${this.replyLabel()} .state.size=${'sm'} .state.expanded=${this.commentsExpanded()} @icon-button:click=${this.handleReply}></ui-icon-button>
						${this.replyCountPart}
					</span>
					${this.repostStatPart}
					<span class="post-stat" slot="start" data-direction="row" data-align="center" data-gap="2xs">
						<ui-heart-button .state.pressed=${this.state.liked === true} .state.tooltip=${'Like'} .state.size=${'sm'} @heart-button:toggle=${this.handleLike}></ui-heart-button>
						${this.likeCountPart}
					</span>
					${this.viewStatPart}
					${this.sharePart}
				</ui-region-bar>
				<div class="post-fold" slot="actions" part="analytics" data-collapse data-collapse-fade ?data-open=${this.state.analyticsOpen === true} ?inert=${this.state.analyticsOpen !== true}>
					<div data-collapse-inner>
						<div class="post-region post-analytics" role="group" aria-label="Post analytics" data-direction="column" data-gap="sm">
							<ui-text .state.text=${'Post analytics'} .state.variant=${'overline'} .state.tone=${'muted'}></ui-text>
							<ui-grid .state.columns=${0} .state.minimumColumnWidth=${'8rem'} .state.rules=${true}>${this.list('analytics', UIMetric)}</ui-grid>
						</div>
					</div>
				</div>
				<div class="post-fold" slot="actions" part="comments" data-collapse data-collapse-fade ?data-open=${this.isCommentsOpen()} ?inert=${!this.isCommentsOpen()}>
					<div data-collapse-inner>${this.commentsRegion}</div>
				</div>
			</ui-card>
		`;
	}
}
customElements.define('ui-post', UIPost);
