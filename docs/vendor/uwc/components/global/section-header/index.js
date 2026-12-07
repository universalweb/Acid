/**
 * <i0-component name="section-header" tag="ui-section-header" version="1.0.1">
 *
 * NAME: section-header
 * TAG: ui-section-header
 * CATEGORY: base>typography>text
 * TAGS: heading, title, section, header, caption, see all, link
 * VERSION: 1.0.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-section-header — the title row of a page section: a heading with a
 * muted caption beside it, room for controls at the end, and a link to
 * the whole list.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-section-header
 *   .state.heading=${'Continue watching'}
 *   .state.caption=${'4 titles'}
 *   .state.actionLabel=${'See all'}
 *   .state.actionHref=${'/library/continue'}></ui-section-header>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * section-header:action { href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-media-shelf
 * ui-episode-section
 * ui-track-section
 * ui-review-section
 * ui-heading-row
 * ui-text
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
// The heading's place in the page outline. The hero holds the h1, so a section starts at 2.
const LEVELS = new Set([
	2,
	3,
	4,
	5,
	6,
]);
const DEFAULT_LEVEL = 2;
export class UISectionHeader extends WebComponent {
	static url = import.meta.url;
	static styles = {
		frame: '../../core/dom/frame.css',
		sectionHeader: './index.css',
	};
	static state = {
		heading: '',
		// A muted line beside the heading: a count, a hint.
		caption: '',
		// 2 to 6, read by assistive technology. The look is the same at every level.
		level: DEFAULT_LEVEL,
		// The link to the whole list at the end: See all. Empty leaves it out.
		actionLabel: '',
		actionHref: '',
		actionIcon: 'arrow-right',
		// The row's own frame over a picture: glass is the popup frost, solid the panel colour. Empty draws none.
		surface: '',
	};
	levelValue() {
		const level = Number(this.state.level);
		if (LEVELS.has(level)) {
			return level;
		}
		return DEFAULT_LEVEL;
	}
	handleAction(domEvent) {
		domEvent.stopPropagation();
		this.emit('section-header:action', {
			href: textOf(this.state.actionHref),
		});
	}
	/*
	 * The titles take the room and give way: a long heading is cut, and the
	 * caption drops under it when the two do not fit one line. The end keeps
	 * the width of its controls.
	 */
	hideHeading() {
		return blank(this.state.heading);
	}
	hideCaption() {
		return blank(this.state.caption);
	}
	hideAction() {
		return blank(this.state.actionLabel);
	}
	headingPart() {
		if (this.hideHeading()) {
			return '';
		}
		return this.htmlElement`<ui-text class="section-header-heading" part="heading" role="heading" aria-level=${this.levelValue} .state.text=${this.state.heading} .state.variant=${'h4'} .state.truncate=${true}></ui-text>`;
	}
	captionPart() {
		if (this.hideCaption()) {
			return '';
		}
		return this.htmlElement`<ui-text class="section-header-caption" part="caption" .state.text=${this.state.caption} .state.variant=${'caption'} .state.tone=${'muted'}></ui-text>`;
	}
	actionPart() {
		if (this.hideAction()) {
			return '';
		}
		return this.htmlElement`<ui-button class="section-header-action" part="action" .state.text=${this.state.actionLabel} .state.href=${this.state.actionHref} .state.variant=${'link'} .state.size=${'sm'} .state.trailicon=${this.state.actionIcon} @button:click=${this.handleAction}></ui-button>`;
	}
	render() {
		this.html`
			<header class="section-header frame" part="header" data-surface=${this.state.surface} data-direction="row" data-align="center" data-gap="md">
				<div class="section-header-titles" data-direction="row" data-wrap data-align="baseline" data-row-gap="2xs" data-column-gap="sm" data-flex="1">
					${this.headingPart}
					${this.captionPart}
				</div>
				<div class="section-header-end" data-direction="row" data-align="center" data-gap="sm" data-flex="none">
					<slot name="end"></slot>
					${this.actionPart}
				</div>
			</header>
		`;
	}
}
customElements.define('ui-section-header', UISectionHeader);
