/**
 * <i0-component name="credit" tag="ui-credit" version="1.0.5">
 *
 * NAME: credit
 * TAG: ui-credit
 * VERSION: 1.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-credit — one person: a face, a primary line, and a secondary line.
 * layout row is a post or review byline. layout stack is a cast or
 * liner-note cell. href, when set, is a real link. The face is
 * ui-avatar and the lines are ui-text.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-credit .state.name=${'Ada Lovelace'} .state.secondary=${'@ada'} .state.href=${'#ada'}></ui-credit>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UICredit } from './index.js';
 *   const credit = new UICredit({
 *     name: 'Ada Lovelace',
 *     secondary: '@ada',
 *     href: '#ada',
 *   });
 *   document.body.append(credit);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-avatar
 * ui-text
 * ui-card
 * ui-profile-card
 * ui-scroll-area
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-25
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { blank } from 'uwc/core/format/text.js';
import { linkHref } from 'uwc/core/net/url.js';
const LAYOUTS = new Set(['row', 'stack']);
const SIZES = new Set([
	'sm', 'md', 'lg',
]);
export class UICredit extends WebComponent {
	static url = import.meta.url;
	static styles = {
		credit: './index.css',
	};
	static state = {
		layout: 'row',
		size: 'md',
		name: '',
		secondary: '',
		href: '',
		src: '',
	};
	layoutValue() {
		const layout = this.state.layout;
		if (LAYOUTS.has(layout)) {
			return layout;
		}
		return 'row';
	}
	sizeValue() {
		const size = this.state.size;
		if (SIZES.has(size)) {
			return size;
		}
		return 'md';
	}
	// An anchor with no href is not a link, and a script URL is not navigation.
	hrefValue() {
		return linkHref(this.state.href);
	}
	alignValue() {
		if (this.layoutValue() === 'stack') {
			return 'center';
		}
		return 'start';
	}
	nameVariant() {
		if (this.sizeValue() === 'sm') {
			return 'caption';
		}
		return 'body';
	}
	nameWeight() {
		if (this.sizeValue() === 'lg') {
			return 'bold';
		}
		return 'semibold';
	}
	truncateRow() {
		return this.layoutValue() === 'row';
	}
	/*
	 * data-size on an anchor is the button size scale. The credit's own size
	 * stays on the avatar. The host carries layout so a stack can drop its box
	 * and join the rail grid.
	 */
	onConnect() {
		super.onConnect();
		this.observe('layout', this.syncLayout, {
			immediate: true,
		});
	}
	syncLayout() {
		this.dataset.layout = this.layoutValue();
	}
	nameHidden() {
		return blank(this.state.name);
	}
	secondaryHidden() {
		return blank(this.state.secondary);
	}
	/*
	 * The name is already text. Hiding the face keeps a screen reader from
	 * reading that name twice. A credit with no name leaves the face exposed
	 * so the initials or the photo stay the identity.
	 */
	faceAria() {
		if (this.nameHidden()) {
			return {
				hidden: null,
			};
		}
		return {
			hidden: 'true',
		};
	}
	face() {
		return this.htmlElement`
			<span class="credit-face" part="face" data-inline data-direction="row" data-shrink="0">
				<ui-avatar aria=${this.faceAria} .state.name=${this.state.name} .state.src=${this.state.src} .state.size=${this.sizeValue()}></ui-avatar>
			</span>
		`;
	}
	// The name line is in the DOM only while the credit has a name.
	nameLine() {
		if (this.nameHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-text class="credit-name" part="name" .state.text=${this.state.name} .state.variant=${this.nameVariant()} .state.weight=${this.nameWeight()} .state.align=${this.alignValue()} .state.truncate=${this.truncateRow()}></ui-text>
		`;
	}
	// The secondary line is in the DOM only while the credit has one.
	roleLine() {
		if (this.secondaryHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-text class="credit-secondary" part="secondary" .state.text=${this.state.secondary} .state.variant=${'caption'} .state.tone=${'muted'} .state.align=${this.alignValue()} .state.truncate=${true}></ui-text>
		`;
	}
	/*
	 * Row keeps the lines in a column beside the face. Stack is three grid
	 * rows: the face, a flexible middle for the name, and the role. The role
	 * stays one line so a wrapped name does not shove the others off centre.
	 */
	body() {
		if (this.layoutValue() === 'stack') {
			return this.htmlElement`
				<span class="credit-body">
					${this.face}
					${this.nameLine}
					${this.roleLine}
				</span>
			`;
		}
		return this.htmlElement`
			<span class="credit-body">
				${this.face}
				<span class="credit-copy" part="copy" data-direction="column" data-gap="2xs" data-align="start">
					${this.nameLine}
					${this.roleLine}
				</span>
			</span>
		`;
	}
	frame() {
		const href = this.hrefValue();
		if (this.layoutValue() === 'stack') {
			if (href !== '') {
				return this.htmlElement`
					<a class="credit" data-interactive part="link" href=${href} data-layout="stack" data-grid data-align="center" data-justify-items="center" data-row-gap="xs" data-align-self="stretch" data-justify-self="center">
						${this.body}
					</a>
				`;
			}
			return this.htmlElement`
				<div class="credit" part="link" data-layout="stack" data-grid data-align="center" data-justify-items="center" data-row-gap="xs" data-align-self="stretch" data-justify-self="center">
					${this.body}
				</div>
			`;
		}
		if (href !== '') {
			return this.htmlElement`
				<a class="credit" data-interactive part="link" href=${href} data-layout="row" data-inline data-direction="row" data-align="center" data-gap="sm">
					${this.body}
				</a>
			`;
		}
		return this.htmlElement`
			<div class="credit" part="link" data-layout="row" data-inline data-direction="row" data-align="center" data-gap="sm">
				${this.body}
			</div>
		`;
	}
	render() {
		this.html`${this.frame}`;
	}
}
customElements.define('ui-credit', UICredit);
