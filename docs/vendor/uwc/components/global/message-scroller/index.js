/**
 * <i0-component name="message-scroller" tag="ui-message-scroller" version="1.1.3">
 *
 * NAME: message-scroller
 * TAG: ui-message-scroller
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-message-scroller — a thread of ui-message rows in a bounded box
 * that follows its end. A new message, or a last one that grows, stays
 * in view while the reader is at the end; scrolling up to read back
 * lets go.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-message-scroller
 *   .state.items=${this.state.items}
 *   .state.maxHeight=${'12rem'}></ui-message-scroller>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // A new items array is a new message. The thread follows the end.
 * // scrollToEnd() is the scroller's own method.
 * static state = {
 *   items: [
 *     {
 *       id: 'm1',
 *       author: 'user',
 *       text: 'Ship it.',
 *     },
 *     {
 *       id: 'm2',
 *       author: 'assistant',
 *       text: 'Done.',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-scroll-area
 * ui-message
 * ui-text-message
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/scroll-area/index.js';
import { isTrue, WebComponent } from 'uwc';
import { UIMessage } from 'uwc/message/index.js';
/*
 * `<ui-message-scroller>` — a thread of ui-message rows in a ui-scroll-area
 * that follows its end. The scroll area owns the scrolling and the follow;
 * this component owns the list.
 */
export class UIMessageScroller extends WebComponent {
	static url = import.meta.url;
	static styles = {
		messageScroller: './index.css',
	};
	static state = {
		items: [],
		// Follow a new message, and a last one that grows, while the reader is at the end.
		stick: true,
		maxHeight: '18rem',
	};
	// The rows have mounted by now, so this is the real end. A thread that does not follow starts there too.
	onMount() {
		this.scrollToEnd();
	}
	/**
	 * Jump to the latest message. A thread that follows takes its end back.
	 * @returns {void}
	 */
	scrollToEnd() {
		this.refs.area?.scrollToEnd();
	}
	itemKey(item) {
		return item.id ?? item.key;
	}
	render() {
		this.html`
			<ui-scroll-area #area .state.maxHeight=${this.state.maxHeight || '18rem'} .state.fade=${'none'} .state.stickEnd=${isTrue(this.state.stick)}>
				<div class="message-scroller" data-direction="column" data-gap="sm">
					${this.list('items', UIMessage, this.itemKey)}
				</div>
			</ui-scroll-area>
		`;
	}
}
customElements.define('ui-message-scroller', UIMessageScroller);
