/**
 * <i0-component name="expandable-card" tag="ui-expandable-card" version="1.7.4">
 *
 * NAME: expandable-card
 * TAG: ui-expandable-card
 * VERSION: 1.7.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-expandable-card — A card that opens in place: the expanded view
 * grows out of the card itself and shrinks back into it on close. The
 * collapsed card is the trigger, and the expanded surface morphs out of
 * the card's own rect (not a separate anchor), covering it. The card
 * never moves, so there's no layout shift. The head is the window's own
 * bar (ui-window-title-bar): glass by default, floating over the
 * content, which scrolls in a ui-scroll-area under it; glassHeader
 * false keeps it above the content, clear. maximizable shows the bar's
 * maximize, just inside its close, which lays the open surface over the
 * viewport and back. movable lets the user move the open surface by its
 * head and resizable resize it from its edges and corners, by pointer
 * or keys; a close puts it back over the card.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-expandable-card .state.heading=${'Validator node'} .state.summary=${'3 peers · 12ms'}>
 *   <p>Uptime 99.98%.</p>
 * </ui-expandable-card>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * expandable-card:open { open }
 * expandable-card:close { open }
 * expandable-card:maximize { maximized }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-window-title-bar
 * ui-modal
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-18
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { UIMorph } from 'uwc/morph/index.js';
/*
 * `<ui-expandable-card>` — a card that opens in place: a ui-morph preset whose
 * trigger is the card itself. The window grows out of the card's own box and
 * opens over it, a glass window floating above a dim backdrop, and shrinks
 * back into the card as it closes, so the card never moves and nothing below
 * it shifts. The window is the dialog's: its bar holds the heading and the
 * close (headStyle, showMaximize), its body scrolls (scrollFade), movable and
 * resizable make it a window the user moves and sizes, and every close starts
 * the next open over the card again.
 *
 *   <ui-expandable-card .state.heading=${'Network node'} .state.summary=${'3 peers · 12ms'}>
 *     …expanded detail…
 *   </ui-expandable-card>
 */
export class UIExpandableCard extends UIMorph {
	static url = import.meta.url;
	static styles = {
		expandableCard: './index.css',
	};
	// Merges over ui-morph's state: a glass window over the card, floating above a dim backdrop.
	static state = {
		mode: 'floating',
		placement: 'over',
		backdrop: 'dim',
		style: 'glass',
		// The line under the heading on the card.
		summary: '',
	};
	eventPrefix() {
		return 'expandable-card';
	}
	/*
	 * The trigger is the card: the heading, the chevron and the summary on one
	 * button, which the window grows out of and shrinks back into. It stays in
	 * its column while the window opens from another element (openFrom), so the
	 * card keeps its place.
	 */
	triggerPart() {
		return this.htmlElement`
			<button
				class="expandable-card-card"
				data-direction="column"
				data-gap="xs"
				type="button"
				data-hover=${'glow'}
				#trigger
				tabindex=${this.state.tabIndex}
				aria-haspopup="dialog"
				aria-expanded=${this.triggerExpanded}
				@click=${this.handleTriggerClick}
				@pointerenter=${this.handleTriggerPointerEnter}
				@pointerleave=${this.handleTriggerPointerLeave}>
				<div class="expandable-card-card-head" data-direction="row" data-align="center" data-justify="between" data-gap="sm">
					<span class="expandable-card-card-title">${this.state.heading}</span>
					<ui-icon class="expandable-card-card-chevron" .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
				</div>
				<p class="expandable-card-card-summary">${this.state.summary}</p>
			</button>
		`;
	}
}
customElements.define('ui-expandable-card', UIExpandableCard);
