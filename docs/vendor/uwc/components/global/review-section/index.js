/**
 * <i0-component name="review-section" tag="ui-review-section" version="1.1.4">
 *
 * NAME: review-section
 * TAG: ui-review-section
 * CATEGORY: library>sections
 * TAGS: reviews, ratings, stars, critics, score, library, media
 * VERSION: 1.1.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-review-section — what readers thought of a work: the average score
 * and how the stars fall, beside the written reviews. An empty review
 * text hides that block.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-review-section .state.reviews=${this.state.reviews}></ui-review-section>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   reviews: [
 *     {
 *       id: 'grace',
 *       name: 'Grace Hopper',
 *       date: '12 Mar 2026',
 *       rating: 5,
 *       text: 'Two seasons in and the toll still stings.',
 *       src: '/images/grace.jpg',
 *     },
 *     {
 *       id: 'alan',
 *       name: 'Alan Turing',
 *       date: '2 Feb 2026',
 *       rating: 3.5,
 *       text: 'A slow first season. It earns its ending.',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * review-section:more { href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-rating
 * ui-bar-list
 * ui-card
 * ui-credit
 * ui-section-header
 * ui-episode-section
 * ui-track-section
 * ui-comment-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/bar-list/index.js';
import 'uwc/card/index.js';
import 'uwc/credit/index.js';
import 'uwc/rating/index.js';
import 'uwc/section-header/index.js';
import 'uwc/text/index.js';
import {
	componentPartial,
	isArray,
	isSlotFilled,
	WebComponent,
} from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
const DEFAULT_MAX = 5;
// The most stars a scale may have, so a bad max cannot build a thousand bars.
const MAX_STARS = 10;
// A whole number of stars from 1 to max, or 0 for a score that is not one.
function wholeStars(rating, max) {
	const score = Number(rating);
	if (!Number.isFinite(score) || score <= 0) {
		return 0;
	}
	return Math.min(max, Math.max(1, Math.round(score)));
}
export class UIReviewSection extends WebComponent {
	static url = import.meta.url;
	static styles = {
		reviewSection: './index.css',
	};
	static state = {
		heading: 'Reviews',
		// A muted line beside the heading: a source, a date range.
		caption: '',
		// Written from the actions slot, so the head stays shown for slotted actions alone.
		actionsSlotted: false,
		// { id, name, date?, rating, text, src? }. src is the reviewer's photo.
		reviews: [],
		/*
		 * How many readers gave each score, from max stars down to one. Empty
		 * counts the reviews themselves. Pass it when the score covers more
		 * readers than the reviews shown.
		 */
		distribution: [],
		// The top of the scale.
		max: DEFAULT_MAX,
		// How many reviews show. 0 shows every one.
		limit: 0,
		// The bars beside the score: how the stars fall.
		showDistribution: true,
		// The head's link to every review: See all. Empty hides it.
		actionLabel: '',
		actionHref: '',
		emptyMessage: 'No reviews yet.',
		// Each review card's border takes the theme's hover colour while the pointer is over it or focus is inside it.
		hoverBorder: false,
		// Derived from the reviews or the distribution. Written by syncSummary.
		average: 0,
		count: 0,
		bars: [],
		// The shown reviews as plain rows. Written by syncSummary.
		rows: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'reviews',
			'distribution',
			'max',
			'limit',
			'hoverBorder',
		], this.syncSummary, {
			immediate: true,
		});
	}
	maxValue() {
		const max = Math.round(Number(this.state.max));
		if (!Number.isFinite(max) || max < 1) {
			return DEFAULT_MAX;
		}
		return Math.min(max, MAX_STARS);
	}
	reviewList() {
		return isArray(this.state.reviews) ? this.state.reviews : [];
	}
	/*
	 * Readers per score, from max stars down to one: the distribution when it
	 * is given, else each review's score rounded to whole stars.
	 */
	tally(max) {
		const counts = new Array(max).fill(0);
		const distribution = this.state.distribution;
		if (isArray(distribution) && distribution.length > 0) {
			for (let index = 0; index < max; index += 1) {
				counts[index] = Math.max(0, Math.round(Number(distribution[index]) || 0));
			}
			return counts;
		}
		const reviews = this.reviewList();
		const reviewCount = reviews.length;
		for (let index = 0; index < reviewCount; index += 1) {
			const stars = wholeStars(reviews[index]?.rating, max);
			if (stars > 0) {
				counts[max - stars] += 1;
			}
		}
		return counts;
	}
	syncSummary() {
		const max = this.maxValue();
		const counts = this.tally(max);
		const bars = [];
		let count = 0;
		let total = 0;
		for (let index = 0; index < max; index += 1) {
			const stars = max - index;
			count += counts[index];
			total += counts[index] * stars;
			bars.push({
				id: `stars-${stars}`,
				label: stars === 1 ? '1 star' : `${stars} stars`,
				value: counts[index],
			});
		}
		this.assignState({
			average: count > 0 ? Math.round((total / count) * 10) / 10 : 0,
			count,
			bars,
			rows: this.reviewRows(max),
		});
	}
	reviewRows(max) {
		const reviews = this.reviewList();
		const limit = Math.round(Number(this.state.limit));
		const shown = limit > 0 ? Math.min(limit, reviews.length) : reviews.length;
		const rows = [];
		for (let index = 0; index < shown; index += 1) {
			const item = reviews[index];
			const key = item?.id ?? index;
			const rating = Math.min(max, Math.max(0, Number(item?.rating) || 0));
			rows.push({
				key,
				id: String(key),
				name: textOf(item?.name),
				date: textOf(item?.date),
				src: textOf(item?.src),
				text: textOf(item?.text),
				rating,
				max,
				unrated: rating === 0,
				hoverBorder: this.state.hoverBorder === true,
			});
		}
		return rows;
	}
	empty() {
		return this.state.count === 0 && this.state.rows.length === 0;
	}
	/*
	 * The head stays a hidden attribute (keep:slot): it holds the actions slot
	 * whose slotchange writes actionsSlotted, which this condition reads, so an
	 * absent head could never return for slotted actions.
	 */
	headHidden() {
		return blank(this.state.heading) && blank(this.state.caption) && blank(this.state.actionLabel) && !this.state.actionsSlotted;
	}
	onRendered() {
		this.syncActionsSlot();
	}
	syncActionsSlot() {
		this.state.actionsSlotted = isSlotFilled(this.refs.actions_slot);
	}
	averageText() {
		return this.state.average.toFixed(1);
	}
	countText() {
		return this.state.count === 1 ? '1 rating' : `${this.state.count.toLocaleString()} ratings`;
	}
	handleMore(domEvent) {
		domEvent.stopPropagation();
		this.emit('review-section:more', {
			href: textOf(this.state.actionHref),
		});
	}
	// One review: who wrote it and when, their score, and what they said. The rating and the text stay hidden attributes (keep:light): a row function takes no part, and each flag is the row's own value.
	reviewCard(row) {
		return componentPartial`
			<ui-card class="review-section-card" part="review" .state.hoverBorder=${row.hoverBorder}>
				<ui-credit slot="header" .state.size=${'sm'} .state.name=${row.name} .state.secondary=${row.date} .state.src=${row.src}></ui-credit>
				<ui-rating slot="header-action" ?hidden=${row.unrated} .state.value=${row.rating} .state.max=${row.max} .state.variant=${'medallion'} .state.size=${'sm'}></ui-rating>
				<ui-text class="review-section-text" ?hidden=${row.text === ''} .state.text=${row.text} .state.tone=${'muted'}></ui-text>
			</ui-card>
		`;
	}
	hideSummary() {
		return this.state.count === 0;
	}
	hideBars() {
		return this.state.showDistribution !== true;
	}
	hideList() {
		return this.state.rows.length === 0;
	}
	barsPart() {
		if (this.hideBars()) {
			return '';
		}
		return this.htmlElement`<ui-bar-list class="review-section-bars" part="bars" data-basis="16rem" data-grow .state.items=${this.state.bars}></ui-bar-list>`;
	}
	summaryPart() {
		if (this.hideSummary()) {
			return '';
		}
		return this.htmlElement`
			<div class="review-section-summary" part="summary" data-direction="row" data-wrap data-align="center" data-gap="lg">
				<div class="review-section-score" data-direction="column" data-align="start" data-gap="2xs" data-flex="none">
					<ui-text class="review-section-average" part="average" .state.text=${this.averageText} .state.variant=${'h1'}></ui-text>
					<ui-rating .state.value=${this.state.average} .state.max=${this.maxValue} .state.showValue=${false} .state.label=${'Average rating'}></ui-rating>
					<ui-text .state.text=${this.countText} .state.variant=${'caption'} .state.tone=${'muted'}></ui-text>
				</div>
				${this.barsPart}
			</div>`;
	}
	listPart() {
		if (this.hideList()) {
			return '';
		}
		return this.htmlElement`
			<div class="review-section-list" part="list" data-grid data-minimum-column-width="18rem" data-gap="md">
				${this.list('rows', this.reviewCard)}
			</div>`;
	}
	emptyPart() {
		if (!this.empty()) {
			return '';
		}
		return this.htmlElement`<ui-text class="review-section-empty" part="empty" .state.text=${this.state.emptyMessage} .state.tone=${'muted'}></ui-text>`;
	}
	/*
	 * The summary is the average, its stars and the count, beside the bars when
	 * there is room and over them when there is not. The reviews fill a grid
	 * that is one column in an aside and more in a wide column.
	 */
	render() {
		this.html`
			<section class="review-section" part="section" data-direction="column" data-gap="md">
				<ui-section-header class="review-section-head" part="head" exportparts="heading, caption, action" ?hidden=${this.headHidden} .state.heading=${this.state.heading} .state.caption=${this.state.caption} .state.actionLabel=${this.state.actionLabel} .state.actionHref=${this.state.actionHref} @section-header:action=${this.handleMore}>
					<slot #actions_slot name="actions" slot="end" @slotchange=${this.syncActionsSlot}></slot>
				</ui-section-header>
				${this.summaryPart}
				${this.listPart}
				${this.emptyPart}
			</section>
		`;
	}
}
customElements.define('ui-review-section', UIReviewSection);
