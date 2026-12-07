/**
 * <i0-component name="toolbar" tag="ui-toolbar" version="1.5.3">
 *
 * NAME: toolbar
 * TAG: ui-toolbar
 * VERSION: 1.5.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-toolbar — an in-place action bar, dropped inside page content.
 * Composes `<ui-region-bar>` and renders its `items` config as
 * `renderItem` rows in the centre region. The default row is
 * `<ui-icon-button>`. `variant` `metro` floats each action as a
 * `ui-toolbar-tile`. Maps to ARIA role="toolbar". Pure chrome — no app
 * content baked in. Per-action `hidden` drops an action reactively.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-toolbar
 *   .state.items=${this.state.tools}
 *   @icon-button:click=${this.handleTool}></ui-toolbar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // icon-button:click detail.data is id, icon, active, pressed.
 * static state = {
 *   tools: [
 *     {
 *       id: 'bold',
 *       icon: 'bold',
 *       tooltip: 'Bold',
 *     },
 *     {
 *       id: 'italic',
 *       icon: 'italic',
 *       tooltip: 'Italic',
 *     },
 *   ],
 *   tool: '',
 * };
 * handleTool(domEvent) {
 *   this.state.tool = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/region-bar/index.js';
import { WebComponent } from 'uwc';
import { GlideFollow } from 'uwc/core/indicator/glideFollow.js';
import { GlidePill } from 'uwc/core/indicator/glidePill.js';
import { playTileIntro } from 'uwc/core/metro/tileMotion.js';
import { isCustomElementConstructor } from 'uwc/core/template/list.js';
import { noValue } from 'uwc/core/utilities.js';
import { IconButtonBase } from 'uwc/icon-button/index.js';
import { UIToolbarTile } from 'uwc/toolbar-tile/index.js';
// Only a metro toolbar moves its actions; the default bar patches at once. Runs with the toolbar as this.
function movesInMetro() {
	return this.isMetro();
}
function isShownItem(item) {
	return item?.hidden !== true;
}
// A dropped action shrinks where it stood, and one that returns pops in, while the rest glide to their places.
const METRO_LIST_MOTION = {
	enter: 'pop-in',
	leave: 'zoom-out',
	when: movesInMetro,
};
// `<ui-toolbar>` — an in-place action bar, dropped inside page content. Composes
// `<ui-region-bar>` and renders its `items` config as `renderItem` rows (default
// `<ui-icon-button>`) in the centre region. Maps to ARIA role="toolbar". Pure
// chrome — no app content baked in. Per-action `hidden` drops an action
// reactively.
export class UIToolbar extends WebComponent {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		metro: '../../core/metro/metro.css',
		toolbar: './index.css',
	};
	static state = {
		items: [],
		/*
		 * '' is the bar of icon buttons. metro floats each action as its own
		 * tile, its icon bare on the face and its name in the tooltip: one ring
		 * glides to the tile under the pointer or the keys and presses in with
		 * it, and a pressed toggle fills whole with its bold palette hue. The
		 * actions expand out from the centre when the toolbar first shows.
		 */
		variant: '',
		/*
		 * sm, md or lg: the bar's step. It sizes every action that names no
		 * size of its own, and the bar's padding, the gap between its
		 * actions and a metro tile's range step with it. Empty leaves each
		 * action on its own size and the bar on md.
		 */
		size: '',
		/*
		 * Component class each `items` row renders as. Same duality as
		 * ui-table's renderCell and ui-collection's renderRow — pass a custom
		 * element constructor.
		 *
		 * A toolbar is a bar of ACTIONS, not inherently an iconographic one.
		 * While ui-icon-button was hard-coded here, an app whose page chrome
		 * uses TEXT actions could not use the config path at all and rejected
		 * this component outright; the slot was the only escape, which gives up
		 * config entirely. Default stays ui-icon-button, so every existing
		 * caller is untouched.
		 */
		renderItem: null,
		// Every action's tab index: -1 takes the bar out of the Tab order and leaves it to the pointer.
		tabIndex: 0,
	};
	/*
	 * The ring takes a tile's layout box, which a transform does not move, so a
	 * tile still expanding into place, or pressed in, keeps the ring on its mark.
	 */
	pillGlide = new GlidePill({
		fit: 'box',
	});
	glideFollow = new GlideFollow(this);
	onConnect() {
		this.syncHostFlags();
		this.observe(['variant'], this.syncHostFlags);
		this.observe(['tabIndex', 'size'], this.syncItemFlags);
	}
	onMount() {
		this.enterItems();
	}
	onDisconnect() {
		this.hidePill();
	}
	isMetro() {
		return this.state.variant === 'metro';
	}
	// The bar's step: sm, md or lg, or '' when it names none.
	sizeStep() {
		const size = this.state.size;
		if (size === 'sm' || size === 'md' || size === 'lg') {
			return size;
		}
		return '';
	}
	// The step the sheet reads. A bar with none is the md bar.
	sizeAttribute() {
		return this.sizeStep() || undefined;
	}
	// A metro host fills the width it is given, and its sheet sizes the tiles from it.
	syncHostFlags() {
		this.toggleAttribute('data-metro', this.isMetro());
	}
	// The actions that show, for the metro sheet's tile size.
	tileCountStyle() {
		return `--toolbar-tile-count:${Math.max(1, this.state.items.filter(isShownItem).length)}`;
	}
	/**
	 * Row component for `items`: renderItem, else the metro tile or the icon button.
	 * @returns {Function} A custom element constructor.
	 */
	itemComponent() {
		if (isCustomElementConstructor(this.state.renderItem)) {
			return this.state.renderItem;
		}
		return this.isMetro() ? UIToolbarTile : IconButtonBase;
	}
	/*
	 * Settings laid over every action. The list merges them into the row and
	 * never writes them onto the item. Every action takes the bar's tabIndex.
	 * The bar's size fills an action whose size is unset; one that names a
	 * size keeps its own. A metro tile's place picks its hue when it names none,
	 * and the ring draws its hover.
	 */
	itemFlags(item, index) {
		const flags = {
			tabIndex: this.state.tabIndex,
		};
		const size = this.sizeStep();
		if (size !== '' && noValue(item?.size)) {
			flags.size = size;
		}
		if (this.isMetro()) {
			flags.hueIndex = index;
			flags.glideHover = true;
		}
		return flags;
	}
	// A new tabIndex or size reaches every action in place.
	syncItemFlags() {
		this.list('items')?.reapplyRowState();
	}
	pillHidden() {
		return !this.isMetro();
	}
	// The metro actions expand out from the centre as they fade in.
	enterItems() {
		const actions = this.refs.actions;
		if (!this.isMetro() || !actions) {
			return;
		}
		playTileIntro(Array.from(actions.children), actions, 'expand');
	}
	/**
	 * Glide the ring onto an action. A disabled action is never lit.
	 * @param {HTMLElement} item - The action's row.
	 * @returns {void}
	 */
	lightItem(item) {
		if (item?.state?.disabled === true) {
			return;
		}
		this.pillGlide.light(this.pillBox(), item, [this.refs.actions]);
	}
	/**
	 * The glide pill, or null while it is out of the DOM (not metro): a part
	 * that is out keeps its cached root, so the ref alone would answer a stale one.
	 * @returns {HTMLElement|null} The pill, or null.
	 */
	pillBox() {
		return this.pillHidden() ? null : this.refs.pill ?? null;
	}
	pillPart() {
		if (this.pillHidden()) {
			return '';
		}
		return this.htmlElement`<span #pill class="toolbar-pill metro-ring glide-pill" data-pace="fast" aria-hidden="true"></span>`;
	}
	hidePill() {
		this.pillGlide.hide();
		this.glideFollow.reset();
	}
	actionHolders() {
		return [this.refs.actions];
	}
	handlePointerOver(domEvent) {
		if (this.isMetro()) {
			this.glideFollow.pointerOver(domEvent, this.actionHolders());
		}
	}
	handlePointerLeave() {
		if (this.isMetro()) {
			this.glideFollow.pointerLeave();
		}
	}
	handleFocusIn(domEvent) {
		if (this.isMetro()) {
			this.glideFollow.focusIn(domEvent, this.actionHolders());
		}
	}
	handleFocusOut(domEvent) {
		if (this.isMetro()) {
			this.glideFollow.focusOut(domEvent, this.refs.stage);
		}
	}
	render() {
		this.html`
			<ui-region-bar class="toolbar" role="toolbar" ?data-metro=${this.isMetro} data-size=${this.sizeAttribute}>
				<div
					#stage
					slot="center"
					class="toolbar-stage"
					@pointerover=${this.handlePointerOver}
					@pointerleave=${this.handlePointerLeave}
					@focusin=${this.handleFocusIn}
					@focusout=${this.handleFocusOut}>
					${this.pillPart}
					<div #actions class="toolbar-actions" data-direction="row" data-align="center" style=${this.tileCountStyle}>
						${this.filter('items', this.itemComponent(), 'hidden', {
							rowState: this.itemFlags,
							motion: METRO_LIST_MOTION,
						})}
					</div>
				</div>
				<slot></slot>
			</ui-region-bar>
		`;
	}
}
customElements.define('ui-toolbar', UIToolbar);
