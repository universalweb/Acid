/**
 * <i0-component name="marquee-item" tag="ui-marquee-item" version="1.0.3">
 *
 * NAME: marquee-item
 * TAG: ui-marquee-item
 * CATEGORY: base>media>carousels
 * TAGS: marquee, ticker, item
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One item of a marquee strip: a logo, a glyph, a label, words, a
 * figure and its change, or a link. Each part is in the DOM only when
 * its field is set, and a number shows as written. A change is drawn by
 * ui-metric-delta in its text form, and a time by ui-time-ago in its
 * short form. A clone is aria-hidden and its link's tabindex is -1, and
 * it is inert only when it holds component content. The marquee writes
 * item, id, clone and component.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-marquee-item .state.item=${{ label: 'NVDA', value: '138.92', delta: 3.81 }}></ui-marquee-item>
 * <ui-marquee-item .state.item=${{ label: 'Latency', value: '84 ms', delta: -12, invert: true }}></ui-marquee-item>
 * <ui-marquee-item .state.item=${{ badge: 'Live', tone: 'danger', text: 'Release 4.2 ships today', time: Date.now(), href: '/news' }}></ui-marquee-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The marquee writes item, id, clone and component on each of its rows.
 * // A row shows only the parts whose fields are set:
 * // src + alt (a picture), icon, label, badge + tone, text,
 * // value, delta + suffix + invert, time, and href (a link).
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-marquee
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import 'uwc/metric-delta/index.js';
import 'uwc/time-ago/index.js';
import { WebComponent } from 'uwc';
import { appContentRows, mountAppContent } from 'uwc/core/board/appExtensions.js';
import { textOf } from 'uwc/core/format/text.js';
import { linkHref } from 'uwc/core/net/url.js';
export class UIMarqueeItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		marqueeItem: './index.css',
	};
	static state = {
		/*
		 * { id, src, alt, icon, label, badge, tone, text, value, delta, suffix,
		 * invert, time, href }. Each part shows only when its field is set.
		 */
		item: {},
		// The item's id, which the marquee keys every copy of the row by.
		id: '',
		// A copy that only fills the loop: hidden from screen readers and out of the tab order.
		clone: false,
		// An app's own element class, drawn in place of the face with the item as its state.
		component: null,
		contentRows: [],
	};
	onConnect() {
		super.onConnect();
		this.setAttribute('role', 'listitem');
		this.observe(['component', 'item'], this.syncContent, {
			immediate: true,
		});
		this.observe(['clone', 'contentRows'], this.reflectClone, {
			immediate: true,
		});
	}
	/*
	 * A copy stays clickable, since it is the one on screen half the time, but
	 * the reader never meets it: aria-hidden, and its link leaves the tab order.
	 * An app's content may hold controls the marquee cannot reach, so a copy of
	 * it is inert.
	 */
	reflectClone() {
		const clone = this.state.clone === true;
		if (clone) {
			this.setAttribute('aria-hidden', 'true');
		} else {
			this.removeAttribute('aria-hidden');
		}
		this.setInert(clone && this.hasContent());
	}
	syncContent() {
		const item = this.state.item ?? {};
		this.state.contentRows = this.state.component ? appContentRows(this.state.component, {
			...item,
			id: String(item.id ?? ''),
		}) : [];
	}
	contentRow(row) {
		return mountAppContent(this.state.component, row);
	}
	hasContent() {
		return this.state.contentRows.length > 0;
	}
	// A field's words. A finite number shows as written, so a price or a count may be a number.
	field(key) {
		const value = this.state.item?.[key];
		return Number.isFinite(value) ? String(value) : textOf(value);
	}
	itemHref() {
		return linkHref(this.state.item?.href);
	}
	isLink() {
		return this.itemHref() !== '';
	}
	linkTabIndex() {
		return this.state.clone === true && this.isLink() ? '-1' : '';
	}
	logoSource() {
		return this.field('src');
	}
	logoAlt() {
		return this.field('alt');
	}
	logoHidden() {
		return this.logoSource() === '';
	}
	iconName() {
		return this.field('icon');
	}
	iconHidden() {
		return this.iconName() === '';
	}
	labelText() {
		return this.field('label');
	}
	labelHidden() {
		return this.labelText() === '';
	}
	badgeText() {
		return this.field('badge');
	}
	badgeHidden() {
		return this.badgeText() === '';
	}
	badgeTone() {
		return this.field('tone') || 'neutral';
	}
	wordsText() {
		return this.field('text');
	}
	wordsHidden() {
		return this.wordsText() === '';
	}
	valueText() {
		return this.field('value');
	}
	valueHidden() {
		return this.valueText() === '';
	}
	// A signed change, or null: ui-metric-delta draws nothing for null or 0.
	deltaValue() {
		const delta = this.state.item?.delta;
		return delta === null || delta === undefined || delta === '' || !Number.isFinite(Number(delta)) ? null : Number(delta);
	}
	deltaHidden() {
		return !this.deltaValue();
	}
	deltaSuffix() {
		const suffix = this.state.item?.suffix;
		return suffix === undefined || suffix === null ? '%' : textOf(suffix);
	}
	deltaInvert() {
		return this.state.item?.invert === true;
	}
	timeValue() {
		return this.state.item?.time ?? 0;
	}
	timeHidden() {
		return !this.timeValue();
	}
	contentHidden() {
		return !this.hasContent();
	}
	/*
	 * The face link stays a hidden attribute (keep:focus): it takes keyboard
	 * focus, and the marquee's focusInside hold clears only on a focusout, which a
	 * removed link may not send when component flips hasContent under it.
	 */
	render() {
		this.html`
			<a
				class="marquee-item"
				href=${this.itemHref}
				tabindex=${this.linkTabIndex}
				draggable="false"
				data-direction="row"
				data-align="center"
				data-gap="sm"
				?data-link=${this.isLink}
				?hidden=${this.hasContent}>
				${this.logoPart}
				${this.iconPart}
				${this.labelPart}
				${this.badgePart}
				${this.wordsPart}
				${this.valuePart}
				${this.deltaPart}
				${this.timePart}
			</a>
			${this.contentPart}
		`;
	}
	// Each part of the face is in the DOM only while its field is set.
	logoPart() {
		if (this.logoHidden()) {
			return '';
		}
		return this.htmlElement`
			<img
				class="marquee-item-logo"
				loading="lazy"
				decoding="async"
				draggable="false"
				src=${this.logoSource}
				alt=${this.logoAlt}>
		`;
	}
	iconPart() {
		if (this.iconHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon class="marquee-item-icon" .state.name=${this.iconName}></ui-icon>
		`;
	}
	labelPart() {
		if (this.labelHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="marquee-item-label">${this.labelText}</span>
		`;
	}
	badgePart() {
		if (this.badgeHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-badge class="marquee-item-badge" .state.label=${this.badgeText} .state.tone=${this.badgeTone} .state.size=${'sm'}></ui-badge>
		`;
	}
	wordsPart() {
		if (this.wordsHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="marquee-item-text">${this.wordsText}</span>
		`;
	}
	valuePart() {
		if (this.valueHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="marquee-item-value">${this.valueText}</span>
		`;
	}
	deltaPart() {
		if (this.deltaHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-metric-delta
				class="marquee-item-delta"
				.state.delta=${this.deltaValue}
				.state.suffix=${this.deltaSuffix}
				.state.invert=${this.deltaInvert}
				.state.variant=${'text'}></ui-metric-delta>
		`;
	}
	timePart() {
		if (this.timeHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-time-ago class="marquee-item-time" .state.time=${this.timeValue} .state.style=${'short'}></ui-time-ago>
		`;
	}
	// The app's own content is in the DOM only while the item draws a component.
	contentPart() {
		if (this.contentHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="marquee-item-content">${this.list('contentRows', this.contentRow)}</span>
		`;
	}
}
customElements.define('ui-marquee-item', UIMarqueeItem);
