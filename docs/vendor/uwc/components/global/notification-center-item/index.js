/**
 * <i0-component name="notification-center-item" tag="ui-notification-center-item" version="1.4.1">
 *
 * NAME: notification-center-item
 * TAG: ui-notification-center-item
 * VERSION: 1.4.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One row in the notification center. A press emits
 * notification:activate. The row's actions end in a slim vertical-dots
 * trigger: a press builds a small card with Dismiss, which emits
 * notification:remove. readToggle adds a mark read or mark unread
 * control first in that card, which emits notification:toggle and
 * leaves seen to the host. copy adds the copy icon just before the
 * trigger, and it copies the heading and the message. createdAt paints
 * how long ago the row landed, as a link to link that acts as the row
 * (a press emits notification:activate), or to timeLink when the row
 * gives a different one, which the router follows. avatar and user
 * paint the social variant: a face ahead of the text and the name
 * before the heading; neither keeps the general row. kind is the group
 * the panel's kind filter sorts the row under. progress paints a bar
 * under the message while something runs: its fill and percent follow
 * value, and a value that is not a number sweeps.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-notification-center-item
 *   .state.itemId=${'note-1'}
 *   .state.heading=${'Quote'}
 *   .state.message=${'The quote settled.'}
 *   .state.itemType=${'success'}
 *   @notification:activate=${this.handleOpen}></ui-notification-center-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // notification:activate detail.data is id.
 * static state = {
 *   opened: '',
 * };
 * handleOpen(domEvent) {
 *   this.state.opened = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * notification:activate { id:string }
 * notification:remove { id:string }
 * notification:toggle { id:string, seen }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-01
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/copy-button/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/item/index.js';
import 'uwc/popover/index.js';
import 'uwc/progress-bar/index.js';
import { Router } from 'uwc';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { mergeWords } from 'uwc/core/format/text.js';
import { formatLocaleAge, formatLocaleStamp } from 'uwc/core/time/locale.js';
import { isPlainObject, isString } from 'uwc/core/utilities.js';
import { NotificationRow } from 'uwc/notification-item/notificationRow.js';
/* The bar's high end when progress names none. */
const PROGRESS_MAX = 100;
/* The names the row paints. A host's words replace them key by key. */
const ROW_WORDS = Object.freeze({
	markRead: 'Mark as read',
	markUnread: 'Mark as unread',
	more: 'More',
	dismiss: 'Dismiss',
});
/*
 * The address a link names. A string is the address. An object gives href, or
 * a route id with its params and query, which the router turns into its
 * address. A route the router does not know, or no router, names no address.
 */
function linkHref(link) {
	if (isString(link)) {
		return link.trim();
	}
	if (!isPlainObject(link)) {
		return '';
	}
	const href = String(link.href ?? '').trim();
	if (href !== '') {
		return href;
	}
	const route = String(link.route ?? '').trim();
	const router = Router.primary;
	if (route === '' || !router?.findById(route)) {
		return '';
	}
	return router.urlFor(route, link.params ?? {}, link.query ?? {});
}
/* A click with the primary button and no modifier key. */
function isPlainPrimaryPress(domEvent) {
	return domEvent.button === 0 && !domEvent.metaKey && !domEvent.ctrlKey && !domEvent.shiftKey && !domEvent.altKey;
}
/*
 * Center-pane row — self-painted chrome (same fill+border+type accent pattern as
 * ui-notification-item) + a more menu. Body click activates; dismiss removes.
 * Do not wrap in <ui-surface>: host accents paint behind surface fill.
 */
export class NotificationCenterItem extends NotificationRow {
	static url = import.meta.url;
	static styles = {
		notificationCenterItem: './index.css',
	};
	static defaultWords = ROW_WORDS;
	static state = {
		// Epoch ms. 0 paints no time.
		createdAt: 0,
		// The host's own short label wins. Blank derives Now, 12m, 5h, 3d, then the day.
		timeLabel: '',
		// Opt-in. The read toggle sits first among the more menu's buttons.
		readToggle: false,
		// True from the press on the more trigger until its popover has closed. Only then is a popover in the row.
		moreOpen: false,
		// Opt-in social variant. avatar is the photo address and user the name. Either paints it; neither keeps the general row.
		avatar: '',
		user: '',
		// The group the panel's kind filter sorts the row under. Blank falls back to itemType.
		kind: '',
		// Where the notification goes: an address, { href } or { route, params, query }. null has none.
		link: null,
		// Where the time goes. null follows link. An empty string leaves the time plain.
		timeLink: null,
		// Opt-in. { value, max, label } paints a bar under the message. null paints none.
		progress: null,
		words: {},
	};
	/* A press in the more menu is done with it: the menu closes behind it. */
	closeMore() {
		if (this.refs.more?.state.open) {
			this.refs.more.close();
		}
	}
	// The popover has finished its leave: it goes out of the row.
	handleMoreClose() {
		this.state.moreOpen = false;
	}
	// The first button in the card: the read toggle when the row has one, else dismiss.
	moreFirstButton() {
		if (this.state.readToggle === true && this.refs.more_read) {
			return this.refs.more_read;
		}
		return this.refs.more_dismiss;
	}
	/*
	 * A press on the trigger builds the popover, waits for it to mount and
	 * opens it from the trigger. The dialog hands focus back to that anchor on
	 * close. A press while it shows closes it.
	 */
	async handleMoreClick() {
		if (this.refs.more?.state.open) {
			this.closeMore();
			return;
		}
		this.state.moreOpen = true;
		await this.nextFrame();
		const popover = this.refs.more;
		if (!popover) {
			return;
		}
		// Placed once it and all it holds have mounted, so the card measures its own size.
		await popover.lifecycle.whenMounted;
		popover.state.autoFocus = this.moreFirstButton();
		popover.openFrom(this.refs.more_trigger);
	}
	handleCloseClick() {
		this.emit('notification:remove', {
			id: this.STATE.itemId,
		});
		this.closeMore();
	}
	/*
	 * The toggle asks for the other read state and changes nothing itself:
	 * the host owns seen and writes it back.
	 */
	handleReadToggle() {
		this.emit('notification:toggle', {
			id: this.STATE.itemId,
			seen: this.state.seen !== true,
		});
		this.closeMore();
	}
	words() {
		return mergeWords(this.constructor.defaultWords, this.state.words);
	}
	readIcon() {
		if (this.state.seen === true) {
			return 'mail';
		}
		return 'mail-open';
	}
	readWords() {
		const words = this.words();
		if (this.state.seen === true) {
			return words.markUnread;
		}
		return words.markRead;
	}
	moreWords() {
		return this.words().more;
	}
	dismissWords() {
		return this.words().dismiss;
	}
	readFace() {
		if (this.state.readToggle !== true) {
			return '';
		}
		return this.htmlElement`<ui-icon-button
			#more_read
			class="notification-center-item-read"
			.state.icon=${this.readIcon}
			.state.tooltip=${this.readWords}
			.state.variant=${'ghost'}
			.state.size=${'sm'}
			.state.tone=${'neutral'}
			.state.circle=${true}
			@icon-button:click=${this.handleReadToggle}></ui-icon-button>`;
	}
	moreExpanded() {
		return String(this.state.moreOpen === true);
	}
	/*
	 * The more menu's trigger: a slim vertical ellipsis. It is all the row
	 * holds of the menu at rest. The click is kept from the row, whose own
	 * press activates it.
	 */
	moreTrigger() {
		return this.htmlElement`<ui-icon-button
			#more_trigger
			slot="actions"
			class="notification-center-item-more-trigger"
			.state.icon=${'ellipsis-vertical'}
			.state.variant=${'ghost'}
			.state.size=${'xs'}
			.state.tone=${'neutral'}
			.state.circle=${true}
			.state.tooltip=${this.moreWords}
			.state.aria.label=${this.moreWords}
			.state.hasPopup=${'dialog'}
			.state.expanded=${this.moreExpanded}
			@click=${stopEvent}
			@icon-button:click=${this.handleMoreClick}></ui-icon-button>`;
	}
	/*
	 * The more menu's card, in the DOM only from the press on the trigger until
	 * it has closed, so at most one row holds a popover. It holds icon-only
	 * buttons in one row, opens from the trigger, and keeps a press from the
	 * row. Escape is not stopped here: the layer stack owns it.
	 */
	morePart() {
		if (this.state.moreOpen !== true) {
			return '';
		}
		return this.htmlElement`<ui-popover
			#more
			slot="actions"
			class="notification-center-item-more"
			.state.text=${this.moreWords}
			.state.anchor=${this.refs.more_trigger}
			.state.align=${'end'}
			@click=${stopEvent}
			@popover:close=${this.handleMoreClose}>
			<div class="notification-center-item-more-row" data-direction="row" data-align="center" data-gap="2xs">
				${this.readFace}
				<ui-icon-button
					#more_dismiss
					class="notification-center-item-dismiss"
					.state.icon=${'x'}
					.state.tooltip=${this.dismissWords}
					.state.variant=${'ghost'}
					.state.size=${'sm'}
					.state.tone=${'neutral'}
					.state.circle=${true}
					@icon-button:click=${this.handleCloseClick}></ui-icon-button>
			</div>
		</ui-popover>`;
	}
	// The social variant: a photo or a name is given.
	isSocial() {
		return String(this.state.avatar ?? '').trim() !== '' || String(this.state.user ?? '').trim() !== '';
	}
	avatarFace() {
		if (!this.isSocial()) {
			return '';
		}
		return this.htmlElement`<ui-avatar
			slot="media"
			class="notification-center-item-avatar"
			.state.src=${this.state.avatar}
			.state.name=${this.state.user}
			.state.size=${'sm'}></ui-avatar>`;
	}
	// The name leads the heading in the social variant.
	userFace() {
		if (String(this.state.user ?? '').trim() === '') {
			return '';
		}
		return this.htmlElement`<span class="notification-center-item-item-user">${this.state.user}</span>`;
	}
	timeWords() {
		const label = String(this.state.timeLabel ?? '').trim();
		if (label !== '') {
			return label;
		}
		return formatLocaleAge(this.state.createdAt);
	}
	timeHidden() {
		return this.timeWords() === '';
	}
	// The full date and time behind the short label. No time is no tooltip.
	timeStamp() {
		return formatLocaleStamp(this.state.createdAt);
	}
	timeValue() {
		const value = Number(this.state.createdAt);
		if (!Number.isFinite(value) || value <= 0) {
			return '';
		}
		return new Date(value).toISOString();
	}
	// The address the time links to: its own link, else the row's.
	timeHref() {
		return linkHref(this.state.timeLink ?? this.state.link);
	}
	hasTimeHref() {
		return this.timeHref() !== '';
	}
	// No address leaves href off, which makes the anchor a plain box.
	timeAnchorHref() {
		return this.timeHref() || null;
	}
	// With no timeLink the time follows the row's link as the row: the host navigates on notification:activate.
	timeActsAsRow() {
		return this.hasTimeHref() && this.state.timeLink == null;
	}
	/*
	 * No link leaves the press to the row. A given timeLink is the router's to
	 * follow, and the press stays off the row. The row's own link is the row's:
	 * a plain primary press is cancelled and reaches the row, which emits
	 * notification:activate, and a modified press keeps the browser's default
	 * (a new tab) and stays off the row.
	 */
	handleTimeClick(domEvent) {
		if (!this.hasTimeHref()) {
			return;
		}
		if (this.timeActsAsRow() && isPlainPrimaryPress(domEvent)) {
			domEvent.preventDefault();
			return;
		}
		stopEvent(domEvent);
	}
	/*
	 * The age is in the DOM only while the row has a time to say. It sits in an
	 * anchor that is a link while the row has an address for it.
	 */
	timeFace() {
		if (this.timeHidden()) {
			return '';
		}
		return this.htmlElement`<a
			class="notification-center-item-item-time-link"
			?data-interactive=${this.hasTimeHref}
			?data-route-passthrough=${this.timeActsAsRow}
			href=${this.timeAnchorHref}
			@click=${this.handleTimeClick}><time
				class="notification-center-item-item-time"
				datetime=${this.timeValue}
				title=${this.timeStamp}>${this.timeWords}</time></a>`;
	}
	copyFace() {
		if (this.state.copy !== true) {
			return '';
		}
		// Stop the native click from also activating the row.
		return this.htmlElement`<ui-copy-button
			slot="actions"
			class="notification-center-item-copy"
			.state.value=${this.copyWords}
			.state.display=${'icon'}
			.state.variant=${'ghost'}
			.state.size=${'sm'}
			.state.text=${'Copy notification'}
			@click=${stopEvent}></ui-copy-button>`;
	}
	isUnseen() {
		return !this.state.seen;
	}
	// A plain object paints the bar. Anything else paints none.
	hasProgress() {
		return isPlainObject(this.state.progress);
	}
	// The fill. A value that is not a finite number is null, which the bar sweeps.
	progressValue() {
		const value = this.state.progress?.value;
		return Number.isFinite(value) ? value : null;
	}
	progressMax() {
		const max = this.state.progress?.max;
		return Number.isFinite(max) && max > 0 ? max : PROGRESS_MAX;
	}
	// The percent beside the bar, unless the host's message already says it.
	progressShowsValue() {
		return this.state.progress?.showValue !== false;
	}
	// The bar's name for a screen reader: the host's label, else the heading.
	progressName() {
		const label = String(this.state.progress?.label ?? '').trim();
		if (label !== '') {
			return label;
		}
		return String(this.state.heading ?? '');
	}
	// The bar is in the DOM only while the row has progress to show.
	progressFace() {
		if (!this.hasProgress()) {
			return '';
		}
		return this.htmlElement`<ui-progress-bar
			class="notification-center-item-progress"
			.state.value=${this.progressValue}
			.state.max=${this.progressMax}
			.state.size=${'sm'}
			.state.showValue=${this.progressShowsValue}
			.state.aria.label=${this.progressName}></ui-progress-bar>`;
	}
	// Stop the native click from also activating the row.
	render() {
		this.html`
			<div
				class="notification-center-item-item"
				data-type=${this.state.itemType}
				?data-muted=${this.state.muted}
				?data-unseen=${this.isUnseen}
				role="button"
				tabindex="0"
				@click=${this.handleActivate}
				@keydown=${this.handleActivate}>
				<ui-item
					.state.size=${'xs'}
					.state.align=${'start'}>
					${this.avatarFace}
					<span slot="title" class="notification-center-item-item-title">${this.userFace}${this.state.heading}</span>
					<span slot="description" class="notification-center-item-item-message">${this.state.message}</span>
					${this.progressFace}
					${this.timeFace}
					${this.copyFace()}
					${this.moreTrigger}
					${this.morePart}
				</ui-item>
			</div>
		`;
	}
}
customElements.define('ui-notification-center-item', NotificationCenterItem);
