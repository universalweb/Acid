/**
 * <i0-component name="history-buttons" tag="ui-history-buttons" version="2.0.1">
 *
 * NAME: history-buttons
 * TAG: ui-history-buttons
 * CATEGORY: base>overlays>dialogs
 * TAGS: back, forward, history, navigation, router
 * VERSION: 2.0.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Back and Forward buttons for the app's own history. Both are always
 * drawn, so nothing around them shifts as history grows: a button with
 * nowhere to go is disabled.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-history-buttons .state.size=${'sm'} .state.words=${this.state.words}></ui-history-buttons>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   // The buttons ask the app to step. The router answers router:back and router:forward.
 *   static state = {
 *     words: {
 *       back: 'Earlier',
 *       forward: 'Later',
 *     },
 *   };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * router:back
 * router:forward
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-arrow-button
 * ui-dialog
 * ui-window-title-bar
 * ui-icon-button
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { ROUTER_EVENTS, routerStore, WebComponent } from 'uwc';
import { routeArrowStep } from 'uwc/arrow-button/index.js';
import { mergeWords } from 'uwc/core/format/text.js';
// The words the two buttons are named by. A host replaces either through words.
const HISTORY_WORDS = Object.freeze({
	back: 'Back',
	forward: 'Forward',
});
/*
 * <ui-history-buttons> — Back and Forward through the app's own history, as
 * the house step arrows (ui-arrow-button), which point the way the page
 * reads. A press asks the router through a reserved, cancelable event
 * (router:back, router:forward) that bubbles to the document, so the buttons
 * hold no router: the router answers, or anything nearer that wants the
 * request. The router's store says where history can go. Both buttons are
 * always drawn, so nothing around them moves as history grows: a button
 * with nowhere to go is disabled.
 *
 *   <ui-history-buttons .state.size=${'sm'}></ui-history-buttons>
 *
 * Author: Thomas Marchi
 */
export class UIHistoryButtons extends WebComponent {
	static url = import.meta.url;
	static styles = {
		historyButtons: './index.css',
	};
	static stores = {
		router: routerStore,
	};
	static defaultWords = HISTORY_WORDS;
	static state = {
		// The buttons' size, an icon button's: xs, sm, md or lg.
		size: 'sm',
		// The buttons' face, an icon button's. Over a scrim, solid, circle and blur give a round frosted face.
		variant: 'ghost',
		circle: false,
		blur: false,
		// The host's words over HISTORY_WORDS, by key: back, forward.
		words: {},
	};
	word(key) {
		return mergeWords(this.constructor.defaultWords, this.state.words)[key];
	}
	backWord() {
		return this.word('back');
	}
	forwardWord() {
		return this.word('forward');
	}
	// A step arrow's press stops here: start asks for Back, end for Forward.
	handleStep(domEvent) {
		routeArrowStep(this, domEvent);
	}
	/**
	 * Ask the app to step back. The request is cancelable: whoever answers it
	 * calls preventDefault, the router once it has moved.
	 * @returns {boolean} False when something answered the request.
	 */
	handlePrev() {
		return this.emit(ROUTER_EVENTS.back, {}, {
			cancelable: true,
		});
	}
	/**
	 * Ask the app to step forward, the same way.
	 * @returns {boolean} False when something answered the request.
	 */
	handleNext() {
		return this.emit(ROUTER_EVENTS.forward, {}, {
			cancelable: true,
		});
	}
	// A button with nowhere to go keeps its place, disabled.
	backDisabled() {
		return this.stores.router.canGoBack !== true;
	}
	forwardDisabled() {
		return this.stores.router.canGoForward !== true;
	}
	render() {
		this.html`
			<div class="history-buttons" data-direction="row" data-align="center" data-gap="xs">
				<ui-arrow-button class="history-button"
					.state.direction=${'start'}
					.state.size=${this.state.size}
					.state.iconSize=${'sm'}
					.state.variant=${this.state.variant}
					.state.circle=${this.state.circle === true}
					.state.blur=${this.state.blur === true}
					.state.disabled=${this.backDisabled}
					.state.tooltip=${this.backWord}
					@arrow-button:step=${this.handleStep}></ui-arrow-button>
				<ui-arrow-button class="history-button"
					.state.direction=${'end'}
					.state.size=${this.state.size}
					.state.iconSize=${'sm'}
					.state.variant=${this.state.variant}
					.state.circle=${this.state.circle === true}
					.state.blur=${this.state.blur === true}
					.state.disabled=${this.forwardDisabled}
					.state.tooltip=${this.forwardWord}
					@arrow-button:step=${this.handleStep}></ui-arrow-button>
			</div>
		`;
	}
}
customElements.define('ui-history-buttons', UIHistoryButtons);
