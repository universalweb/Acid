/**
 * <i0-component name="ai-scroll-bottom" tag="ui-ai-scroll-bottom" version="1.2.2">
 *
 * NAME: ai-scroll-bottom
 * TAG: ui-ai-scroll-bottom
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A jump control for a log that has scrolled up: ui-scroll-to's chat
 * preset, a size smaller. Every ui-scroll-to option is its own, the
 * glass face and the animated enter and exit included. sticky parks it
 * at its parent's bottom end and hides it until the log leaves the
 * bottom; static always shows it. A press emits ai-scroll-bottom:click,
 * then scroll-to:click.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-scroll-bottom
 *   .state.position=${'static'}
 *   @ai-scroll-bottom:click=${this.handleJump}></ui-ai-scroll-bottom>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-scroll-bottom:click detail.data is direction.
 * // visible is not read. ui-scroll-to's scroll gate decides when a sticky button shows.
 * static state = {
 *   jumped: false,
 * };
 * handleJump(domEvent) {
 *   this.state.jumped = true;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-scroll-bottom:click { direction:string }
 * scroll-to:click { direction:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIScrollTo } from 'uwc/scroll-to/index.js';
/*
 * `<ui-ai-scroll-bottom>` is ui-scroll-to's chat preset: a compact jump to a
 * log's newest row. Every ui-scroll-to option is its own, so the two never
 * drift apart: the glass face, the enter and exit, adaptive, shape, tooltips.
 * A position other than static parks the button in its parent, not the
 * viewport: the host becomes the containing block of the fixed park, and
 * sticky is the parent's bottom end.
 */
export class UIAiScrollBottom extends UIScrollTo {
	static url = import.meta.url;
	static styles = {
		scrollBottom: './index.css',
	};
	static state = {
		direction: 'bottom',
		text: 'Jump to latest',
		// A size under ui-scroll-to's, for a log's corner.
		size: 'sm',
		// sticky parks at the parent's bottom end. Any ui-scroll-to park works in the parent the same way; static is inline.
		position: 'sticky',
		// Pixels from the bottom before the button appears.
		threshold: 48,
		// The button leaves on its own exit at the threshold rather than fading out toward the end.
		edgeFade: false,
	};
	onConnect() {
		super.onConnect();
		this.observe('position', this.syncHostMode, {
			immediate: true,
		});
	}
	syncHostMode() {
		this.dataset.mode = this.state.position === 'static' ? 'static' : 'sticky';
	}
	// The chat's own name for the press rides ahead of ui-scroll-to's, which still scrolls the log.
	goDirection(domEvent, direction) {
		this.emit('ai-scroll-bottom:click', {
			direction,
		});
		super.goDirection(domEvent, direction);
	}
}
customElements.define('ui-ai-scroll-bottom', UIAiScrollBottom);
