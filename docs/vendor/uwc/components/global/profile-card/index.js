/**
 * <i0-component name="profile-card" tag="ui-profile-card" version="1.8.6">
 *
 * NAME: profile-card
 * TAG: ui-profile-card
 * VERSION: 1.8.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-profile-card — A small social profile: a banner, an avatar, the
 * name and handle, a bio, stats, and a Follow button. The avatar is
 * ringed, the name carries a verified mark, and it also shows Follows
 * you, location / link / joined, a More button beside Follow, and a
 * Followed by line. Composes ui-card, ui-image, ui-avatar, ui-badge,
 * ui-button, ui-menu, ui-avatar-group and ui-skeleton. The consumer
 * owns following: the card asks through profile-card:follow. An empty
 * bio, meta, stats and mutuals line hides the card body.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-profile-card
 *   .state.name=${this.state.name}
 *   .state.handle=${this.state.handle}
 *   .state.verified=${this.state.verified}
 *   .state.bio=${this.state.bio}
 *   .state.stats=${this.state.stats}
 *   .state.following=${this.state.following}
 *   @profile-card:follow=${this.handleFollow}></ui-profile-card>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // profile-card:follow detail.data is following, the state the viewer asked for.
 * static state = {
 *   name: 'Ada Lovelace',
 *   handle: 'ada',
 *   verified: true,
 *   bio: 'Analyst of the Analytical Engine.',
 *   stats: [
 *     { id: 'following', label: 'Following', value: 128 },
 *     { id: 'followers', label: 'Followers', value: 45120 },
 *   ],
 *   following: false,
 * };
 * handleFollow(domEvent) {
 *   this.state.following = domEvent.detail.data.following;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * profile-card:follow { following }
 * profile-card:stat { id:string, item:object }
 * profile-card:menu { value:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-card
 * ui-hover-card
 * ui-avatar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/avatar-group/index.js';
import 'uwc/badge/index.js';
import 'uwc/button/index.js';
import 'uwc/card/index.js';
import 'uwc/gallery/index.js';
import 'uwc/icon/index.js';
import 'uwc/image/index.js';
import 'uwc/menu/index.js';
import 'uwc/skeleton/index.js';
import {
	componentPartial,
	WebComponent,
} from 'uwc';
import { formatCompactNumber, formatMeasure } from 'uwc/core/format/number.js';
import { linkHref } from 'uwc/core/net/url.js';
import {
	isArray,
	isDate,
	isEmpty,
	isNumber,
} from 'uwc/core/utilities.js';
// A date-only string ('2020-03-01') is UTC midnight, so the month is read in UTC.
const JOINED_DATE = new Intl.DateTimeFormat(undefined, {
	month: 'long',
	year: 'numeric',
	timeZone: 'UTC',
});
// Ada, Grace and 3 others: a long conjunction list (the default list type).
const NAME_LIST = new Intl.ListFormat(undefined, {
	style: 'long',
});
const PLURAL = new Intl.PluralRules();
const LINK_PROTOCOLS = new Set([
	'http:',
	'https:',
]);
// A year and month or a full ISO date, optionally with a time: what an API sends.
const ISO_DATE = /^\d{4}-\d{2}(?:-\d{2})?(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
// Following and Followers lead with a person; a stat that names its own icon wins.
const STAT_ICONS = new Map([
	[
		'following',
		'user-check',
	],
	[
		'followers',
		'users',
	],
]);
// badge-check's own check, in the same 24 box, drawn over the badge shape.
const VERIFIED_CHECK = 'm9 12 2 2 4-4';
const VERIFIED_TONES = new Set([
	'blue',
	'gold',
]);
function trimmed(value) {
	return String(value ?? '').trim();
}
function statValue(value) {
	return isNumber(value) && Number.isFinite(value) ? formatCompactNumber(value) : trimmed(value);
}
// An own icon key, even '', wins over the default for the id.
function statIcon(item) {
	if (item && Object.hasOwn(item, 'icon')) {
		return trimmed(item.icon);
	}
	return STAT_ICONS.get(trimmed(item?.id)) ?? '';
}
/*
 * The words under the pointer are never repeated. A compact face (45.1K)
 * gains the exact count; a hidden label is named; a shown one needs nothing.
 */
function statTooltip(item, labelShown) {
	const label = trimmed(item?.label);
	if (isNumber(item?.value) && Number.isFinite(item.value)) {
		const exact = formatMeasure(item.value);
		if (exact !== statValue(item.value)) {
			return `${exact} ${label}`.trim();
		}
	}
	return labelShown ? '' : label;
}
/*
 * The profile URL is user content, so only an http(s) address becomes a link.
 * Anything else (javascript:, data:, a bare word) shows no link at all.
 */
function safeLink(value) {
	const text = trimmed(value);
	if (text === '' || !URL.canParse(text)) {
		return '';
	}
	const parsed = new URL(text);
	return LINK_PROTOCOLS.has(parsed.protocol) ? parsed.href : '';
}
// ada.dev rather than https://ada.dev/ for the visible words.
function linkLabel(href) {
	return href.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
/*
 * Only a Date, a timestamp or an ISO string is read as a date. The engine's
 * lenient parser turns free text into a date too ('Spring 2020' is January),
 * so any other string is already display text and is shown as given.
 */
function joinedDate(value) {
	if (isDate(value)) {
		return value;
	}
	if (isNumber(value)) {
		return new Date(value);
	}
	const text = trimmed(value);
	return ISO_DATE.test(text) ? new Date(text) : null;
}
function joinedLabel(value) {
	const date = joinedDate(value);
	if (date && !Number.isNaN(date.getTime())) {
		return JOINED_DATE.format(date);
	}
	return isDate(value) || isNumber(value) ? '' : trimmed(value);
}
export class UIProfileCard extends WebComponent {
	static url = import.meta.url;
	static styles = {
		profileCard: './index.css',
	};
	static state = {
		name: '',
		// With or without the leading @.
		handle: '',
		// The person's own page. With one the name is a link and a press anywhere on the card that is not a control follows it.
		href: '',
		// The border takes the theme's hover colour while the pointer is over the card or focus is inside it.
		// A linked card always has it, in the link colour.
		hoverBorder: false,
		avatarSrc: '',
		bannerSrc: '',
		bio: '',
		verified: false,
		// The mark's colour: '' is the accent, 'blue' or 'gold'. --profile-verified-color paints any other.
		verifiedTone: '',
		// 'outline' draws the badge; 'solid' fills it and draws the check in --profile-verified-ink.
		verifiedVariant: 'outline',
		location: '',
		// The person's site. Only an http(s) address is shown, as a link.
		url: '',
		// A Date, a timestamp or an ISO string: Joined March 2020. Other text
		// is shown as given.
		joined: '',
		// { id, label, value, href?, icon? }. A number value is shown compact.
		stats: [],
		// False shows a stat that has an icon as its icon and count; a screen reader still hears the label and the tooltip names it.
		statLabels: true,
		// The consumer owns these: the card asks through profile-card:follow.
		following: false,
		followLoading: false,
		followsYou: false,
		// False leaves the Follow button out: the viewer's own profile, or an app with nobody to follow.
		showFollow: true,
		// { name, src? } faces for the Followed by line.
		mutuals: [],
		// Every mutual, including those not in mutuals; the rest read "N others".
		mutualCount: 0,
		// ui-menu items for the More menu. Empty shows no menu.
		moreItems: [],
		// Skeleton in place of the content while the profile loads.
		loading: false,
		headingLevel: 3,
		followText: 'Follow',
		followingText: 'Following',
		unfollowText: 'Unfollow',
		// The Follow glyphs: to follow, while following, and Unfollow under a pointer.
		followIcon: 'user-plus',
		followingIcon: 'user-check',
		unfollowIcon: 'user-minus',
		// auto shows the glyph and the word, and the glyph alone once the card is compact. label always shows both, icon always the glyph alone.
		followFace: 'auto',
		followsYouText: 'Follows you',
		verifiedText: 'Verified account',
		joinedText: 'Joined',
		moreText: 'More',
		followedByText: 'Followed by',
		otherText: 'other',
		othersText: 'others',
		// True while light DOM fills the banner slot. Written on slotchange.
		bannerSlotted: false,
		// True while light DOM fills the bio slot. Written on slotchange.
		bioSlotted: false,
		// { src, alt? } rows. Empty hides the gallery. slideshow advances them.
		gallery: [],
		slideshow: false,
	};
	onConnect() {
		super.onConnect();
		this.observe('statLabels', this.syncStatRows);
	}
	onRendered() {
		this.syncSlotFlags();
	}
	// The rows read statLabels through statFlags, so a flip repaints them in place.
	syncStatRows() {
		this.list('stats')?.reapplyRowState();
	}
	// A banner the consumer slots replaces the bannerSrc image; a slotted bio replaces the bio text.
	syncSlotFlags() {
		this.writeSlotted(this.refs.banner_slot, 'bannerSlotted');
		this.writeSlotted(this.refs.bio_slot, 'bioSlotted');
	}
	// Assigned elements only: a flattened read of an empty slot returns its fallback.
	writeSlotted(slot, key) {
		const slotted = Boolean(slot?.assignedElements().length);
		if (this.state[key] !== slotted) {
			this.state[key] = slotted;
		}
	}
	// The avatar rides up over a banner; with none it sits at the top.
	avatarOverlaps() {
		return trimmed(this.state.bannerSrc) !== '' || this.state.bannerSlotted === true;
	}
	// '' leaves the anchor without an href: plain words, and no cover over the card.
	profileHref() {
		return linkHref(this.state.href);
	}
	cardHoverBorder() {
		return this.state.hoverBorder === true || this.profileHref() !== '';
	}
	handleLabel() {
		const handle = trimmed(this.state.handle).replace(/^@+/, '');
		return handle === '' ? '' : `@${handle}`;
	}
	handleHidden() {
		return this.handleLabel() === '';
	}
	followWord() {
		return this.state.following === true ? this.state.followingText : this.state.followText;
	}
	followGlyph() {
		return this.state.following === true ? this.state.followingIcon : this.state.followIcon;
	}
	// The glyph face names what a press does: Unfollow while following.
	followTip() {
		return this.state.following === true ? this.state.unfollowText : this.state.followText;
	}
	// Both faces are built, and the card's width shows one of them.
	followAuto() {
		return this.state.followFace !== 'label' && this.state.followFace !== 'icon';
	}
	// The spinner takes the glyph's place while the follow is on its way.
	followGlyphHidden() {
		return this.state.followLoading === true;
	}
	/**
	 * Several cards can share a page, so the button names whom it follows.
	 * The visible word is part of the name: Follow @ada, Following @ada.
	 * @returns {object} Aria map for the Follow button.
	 */
	followAria() {
		return {
			label: `${this.followWord()} ${this.handleLabel() || trimmed(this.state.name)}`.trim(),
		};
	}
	handleFollowClick() {
		if (this.state.followLoading === true || this.state.showFollow === false) {
			return;
		}
		this.emit('profile-card:follow', {
			following: this.state.following !== true,
		});
	}
	safeUrl() {
		return safeLink(this.state.url);
	}
	urlText() {
		return linkLabel(this.safeUrl());
	}
	urlHidden() {
		return this.safeUrl() === '';
	}
	joinedLine() {
		const label = joinedLabel(this.state.joined);
		return label === '' ? '' : `${this.state.joinedText} ${label}`;
	}
	joinedHidden() {
		return this.joinedLine() === '';
	}
	locationHidden() {
		return trimmed(this.state.location) === '';
	}
	metaHidden() {
		return this.locationHidden() && this.urlHidden() && this.joinedHidden();
	}
	statsHidden() {
		return isEmpty(this.state.stats);
	}
	/*
	 * What a stat row shows beside its item: the icon, the label class and the
	 * tooltip. statLabels lives on the card, so it reaches the light rows here,
	 * merged over a copy; the consumer's item is never written. A stat with no
	 * icon keeps its words, or its count would name nothing.
	 */
	statFlags(item) {
		const icon = statIcon(item);
		const labelShown = this.state.statLabels !== false || icon === '';
		return {
			statIcon: icon,
			statLabelClass: labelShown ? 'profile-stat-label' : 'profile-stat-label visually-hidden',
			statTooltip: statTooltip(item, labelShown),
		};
	}
	/*
	 * Every stat is a ui-button in the link variant. With an href it renders a
	 * real link; without one it is a button the consumer answers through
	 * profile-card:stat. componentPartial, not componentHTML: the row has a
	 * listener. It is the native click, because cancelling profile-card:stat
	 * has to keep the browser off the href, and only that click's default does.
	 * A hidden label stays in the button, so its name is still the count and the word.
	 */
	statRow(item) {
		return componentPartial`<ui-button class="profile-stat" .state.variant=${'link'} .state.tone=${'neutral'} .state.href=${trimmed(item?.href)} .state.leadicon=${item.statIcon} .state.tooltip=${item.statTooltip} @click=${this.handleStatClick}><strong class="profile-stat-value">${statValue(item.value)}</strong> <span class=${item.statLabelClass}>${item.label}</span></ui-button>`;
	}
	/*
	 * Cancelable, so an app router can take a linked stat: preventDefault on
	 * the event keeps the browser from following the href.
	 */
	handleStatClick(domEvent, item) {
		const allowed = this.emit('profile-card:stat', {
			id: item.id,
			item,
		}, {
			cancelable: true,
		});
		if (allowed === false) {
			domEvent.preventDefault();
		}
	}
	// menu:select stops here: profile-card:menu is the card's one menu event.
	handleMoreSelect(domEvent) {
		domEvent.stopPropagation();
		this.emit('profile-card:menu', {
			value: domEvent.detail?.data?.value,
			item: domEvent.detail?.data?.item,
		});
	}
	/*
	 * Followed by Ada, Grace and 3 others. Two names at most, then a count of
	 * the rest; mutualCount may exceed the faces passed in mutuals.
	 */
	mutualsLine() {
		const mutuals = isArray(this.state.mutuals) ? this.state.mutuals : [];
		const parts = [];
		const shown = Math.min(mutuals.length, 2);
		for (let index = 0; index < shown; index += 1) {
			const mutualName = trimmed(mutuals[index]?.name);
			if (mutualName !== '') {
				parts.push(mutualName);
			}
		}
		const total = Math.max(Number(this.state.mutualCount) || 0, mutuals.length);
		const others = total - parts.length;
		if (others > 0) {
			const word = PLURAL.select(others) === 'one' ? this.state.otherText : this.state.othersText;
			parts.push(`${others} ${word}`);
		}
		if (parts.length === 0) {
			return '';
		}
		return `${this.state.followedByText} ${NAME_LIST.format(parts)}`;
	}
	mutualsHidden() {
		return this.mutualsLine() === '';
	}
	// The skeleton stands in for the avatar, the identity, the actions and the corner.
	loadingHidden() {
		return this.state.loading === true;
	}
	/*
	 * With nothing to show the body is hidden, and a hidden element does not
	 * fill ui-card's body slot, so the card draws no empty band under the header.
	 */
	bodyHidden() {
		if (this.loadingHidden()) {
			return true;
		}
		const bio = trimmed(this.state.bio) !== '' || this.state.bioSlotted === true;
		return !bio && this.metaHidden() && this.statsHidden() && this.mutualsHidden();
	}
	/*
	 * Each optional control is created the first time it is needed and is its
	 * own literal, because htmlElement caches one element per call site.
	 */
	/*
	 * A direct media child, not the banner slot's fallback: ui-card counts its
	 * slots on slotchange, and a fallback swap fires none.
	 */
	renderBanner() {
		if (trimmed(this.state.bannerSrc) === '' || this.state.bannerSlotted === true) {
			return '';
		}
		return this.htmlElement`<ui-image slot="media" class="profile-banner" .state.src=${this.state.bannerSrc} .state.alt=${''} .state.aspect=${'3/1'} .state.radius=${'none'}></ui-image>`;
	}
	// A preset name, or no attribute: the accent, or --profile-verified-color.
	verifiedToneValue() {
		return VERIFIED_TONES.has(this.state.verifiedTone) ? this.state.verifiedTone : false;
	}
	verifiedSolid() {
		return this.state.verifiedVariant === 'solid';
	}
	verifiedVariantValue() {
		return this.verifiedSolid() ? 'solid' : 'outline';
	}
	/*
	 * The mark is the badge shape with the check drawn over it, one box. Outline
	 * strokes both in the mark's colour, as badge-check does; solid fills the
	 * shape and the check takes the ink. The pair is one image to a screen reader.
	 */
	renderVerified() {
		if (this.state.verified !== true) {
			return '';
		}
		return this.htmlElement`<span class="profile-verified" role="img" aria-label=${this.state.verifiedText} tooltip=${this.state.verifiedText} data-tone=${this.verifiedToneValue} data-variant=${this.verifiedVariantValue}>
			<ui-icon class="profile-verified-shape" .state.name=${'badge'} .state.size=${'sm'} .state.filled=${this.verifiedSolid}></ui-icon>
			<ui-icon class="profile-verified-check" .state.path=${VERIFIED_CHECK} .state.size=${'sm'}></ui-icon>
		</span>`;
	}
	renderFollowsYou() {
		if (this.state.followsYou !== true) {
			return '';
		}
		return this.htmlElement`<ui-badge class="profile-follows-you" .state.label=${this.state.followsYouText} .state.size=${'sm'}></ui-badge>`;
	}
	renderMore() {
		if (isEmpty(this.state.moreItems)) {
			return '';
		}
		return this.htmlElement`<ui-menu class="profile-more" .state.icon=${'ellipsis'} .state.text=${this.state.moreText} .state.size=${'sm'} .state.align=${'end'} .state.items=${this.state.moreItems} @menu:select=${this.handleMoreSelect}></ui-menu>`;
	}
	/*
	 * The two faces of Follow, each its own literal because htmlElement keeps
	 * one element per call site. The glyphs ride the lead slot: the default
	 * slot sits in the label, which an icon-only face hides.
	 */
	renderFollow() {
		if (this.state.showFollow === false || this.state.followFace === 'icon') {
			return '';
		}
		return this.htmlElement`
			<ui-button class="profile-follow" data-face="label" ?data-auto=${this.followAuto} ?data-following=${this.state.following === true}
				.state.variant=${this.state.following === true ? 'outline' : 'solid'}
				.state.tone=${this.state.following === true ? 'neutral' : 'primary'}
				.state.size=${'sm'}
				.state.loading=${this.state.followLoading === true}
				.state.aria=${this.followAria}
				@click=${this.handleFollowClick}>
				${this.renderFollowGlyph}
				${this.renderFollowHover}
				<span class="profile-follow-word">${this.followWord}</span>
				<span class="profile-follow-hover">${this.state.unfollowText}</span>
			</ui-button>`;
	}
	renderFollowIcon() {
		if (this.state.showFollow === false || this.state.followFace === 'label') {
			return '';
		}
		return this.htmlElement`
			<ui-button class="profile-follow" data-face="icon" ?data-auto=${this.followAuto} ?data-following=${this.state.following === true}
				.state.variant=${this.state.following === true ? 'outline' : 'solid'}
				.state.tone=${this.state.following === true ? 'neutral' : 'primary'}
				.state.size=${'sm'}
				.state.loading=${this.state.followLoading === true}
				.state.aria=${this.followAria}
				.state.tooltip=${this.followTip}
				@click=${this.handleFollowClick}>
				${this.renderFollowIconGlyph}
				${this.renderFollowIconHover}
			</ui-button>`;
	}
	renderFollowGlyph() {
		if (this.followGlyphHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon slot="lead" class="profile-follow-glyph" .state.name=${this.followGlyph} .state.size=${'sm'}></ui-icon>`;
	}
	renderFollowHover() {
		if (this.followGlyphHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon slot="lead" class="profile-follow-hover" .state.name=${this.state.unfollowIcon} .state.size=${'sm'}></ui-icon>`;
	}
	renderFollowIconGlyph() {
		if (this.followGlyphHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon slot="lead" class="profile-follow-glyph" .state.name=${this.followGlyph}></ui-icon>`;
	}
	renderFollowIconHover() {
		if (this.followGlyphHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon slot="lead" class="profile-follow-hover" .state.name=${this.state.unfollowIcon}></ui-icon>`;
	}
	renderAvatar() {
		if (this.loadingHidden()) {
			return '';
		}
		return this.htmlElement`<ui-avatar slot="avatar" class="profile-avatar" ?data-overlap=${this.avatarOverlaps}
			.state.src=${this.state.avatarSrc}
			.state.name=${this.state.name}
			.state.size=${'xl'}
			.state.ring=${true}></ui-avatar>`;
	}
	renderHandle() {
		if (this.handleHidden()) {
			return '';
		}
		return this.htmlElement`<span class="profile-handle">${this.handleLabel}</span>`;
	}
	renderIdentity() {
		if (this.loadingHidden()) {
			return '';
		}
		return this.htmlElement`
			<div slot="header" class="profile-identity" data-direction="column" data-gap="2xs">
				<span class="profile-name-line">
					<span class="profile-name" role="heading" aria-level=${this.state.headingLevel}><a class="profile-link stretched-link" data-interactive href=${this.profileHref}>^text${this.state.name}</a></span>${this.renderVerified}
				</span>
				<span class="profile-handle-line" data-direction="row" data-wrap data-align="center" data-gap="sm">
					${this.renderHandle}
					${this.renderFollowsYou}
				</span>
			</div>`;
	}
	renderActions() {
		if (this.loadingHidden()) {
			return '';
		}
		return this.htmlElement`
			<div slot="header-action" class="profile-actions" data-direction="row" data-align="center" data-gap="sm">
				<slot name="actions"></slot>
				${this.renderMore}
				${this.renderFollow}
				${this.renderFollowIcon}
			</div>`;
	}
	// The bio text is the slot's fallback: a slotted bio replaces it.
	renderBio() {
		if (!this.state.bio) {
			return '';
		}
		return this.htmlElement`<p class="profile-bio">${this.state.bio}</p>`;
	}
	renderLocation() {
		if (this.locationHidden()) {
			return '';
		}
		return this.htmlElement`
			<li class="profile-meta-item" data-direction="row" data-align="center" data-gap="sm">
				<ui-icon .state.name=${'map-pin'} .state.size=${'sm'}></ui-icon>
				<span>${this.state.location}</span>
			</li>`;
	}
	renderUrl() {
		if (this.urlHidden()) {
			return '';
		}
		return this.htmlElement`
			<li class="profile-meta-item" data-direction="row" data-align="center" data-gap="sm">
				<ui-icon .state.name=${'link'} .state.size=${'sm'}></ui-icon>
				<a class="profile-url" href=${this.safeUrl} target="_blank" rel="noopener noreferrer nofollow" data-variant="link" data-tone="primary">${this.urlText}</a>
			</li>`;
	}
	renderJoined() {
		if (this.joinedHidden()) {
			return '';
		}
		return this.htmlElement`
			<li class="profile-meta-item" data-direction="row" data-align="center" data-gap="sm">
				<ui-icon .state.name=${'calendar'} .state.size=${'sm'}></ui-icon>
				<span>${this.joinedLine}</span>
			</li>`;
	}
	renderMeta() {
		if (this.metaHidden()) {
			return '';
		}
		return this.htmlElement`
			<ul class="profile-meta" data-direction="row" data-wrap data-align="center" data-column-gap="md" data-row-gap="sm">
				${this.renderLocation}
				${this.renderUrl}
				${this.renderJoined}
			</ul>`;
	}
	renderStats() {
		if (this.statsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="profile-stats" data-direction="row" data-wrap data-align="center" data-column-gap="md" data-row-gap="sm">
				${this.list('stats', this.statRow, {
					rowState: this.statFlags,
				})}
			</div>`;
	}
	renderMutuals() {
		if (this.mutualsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="profile-mutuals" data-direction="row" data-align="center" data-gap="sm">
				<ui-avatar-group .state.items=${this.state.mutuals} .state.max=${3} .state.size=${'xs'}></ui-avatar-group>
				<span class="profile-mutuals-text">${this.mutualsLine}</span>
			</div>`;
	}
	renderCorner() {
		if (this.loadingHidden()) {
			return '';
		}
		return this.htmlElement`<div class="profile-corner glass" part="corner" data-direction="row" data-align="center" data-gap="sm"><slot name="corner"></slot></div>`;
	}
	renderAvatarSkeleton() {
		if (this.state.loading !== true) {
			return '';
		}
		return this.htmlElement`<ui-skeleton slot="avatar" class="profile-avatar-skeleton" .state.variant=${'circle'} .state.width=${'var(--profile-avatar-size)'} .state.height=${'var(--profile-avatar-size)'} .state.radius=${'50%'}></ui-skeleton>`;
	}
	renderLoading() {
		if (this.state.loading !== true) {
			return '';
		}
		return this.htmlElement`
			<div class="profile-loading" data-direction="column" data-gap="sm">
				<ui-skeleton .state.width=${'55%'} .state.height=${'1.1em'}></ui-skeleton>
				<ui-skeleton .state.width=${'35%'}></ui-skeleton>
				<ui-skeleton .state.lines=${3}></ui-skeleton>
			</div>`;
	}
	galleryView() {
		const items = this.state.gallery;
		if (!isArray(items) || items.length === 0) {
			return '';
		}
		return this.htmlElement`<ui-gallery class="profile-gallery" .state.items=${items} .state.lightbox=${true} .state.slideshow=${this.state.slideshow === true}></ui-gallery>`;
	}
	/*
	 * The body keeps ?hidden (keep:slot): the bio slot's slotchange writes the
	 * bioSlotted flag that bodyHidden reads, so the slot has to stay in the tree.
	 */
	render() {
		this.html`
			<ui-card class="profile-card" .state.headerLayout=${'stacked'} .state.hoverBorder=${this.cardHoverBorder}>
				<slot name="banner" slot="media" #banner_slot @slotchange=${this.syncSlotFlags}></slot>
				${this.renderBanner}
				${this.renderAvatar}
				${this.renderAvatarSkeleton}
				${this.renderIdentity}
				${this.renderActions}
				${this.renderLoading}
				${this.galleryView}
				<div class="profile-body" data-direction="column" data-gap="md" ?hidden=${this.bodyHidden}>
					<slot name="bio" #bio_slot @slotchange=${this.syncSlotFlags}>${this.renderBio}</slot>
					${this.renderMeta}
					${this.renderStats}
					${this.renderMutuals}
				</div>
				<slot name="footer" slot="actions"></slot>
			</ui-card>
			${this.renderCorner}
		`;
	}
}
customElements.define('ui-profile-card', UIProfileCard);
