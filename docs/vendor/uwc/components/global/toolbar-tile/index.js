/**
 * <i0-component name="toolbar-tile" tag="ui-toolbar-tile" version="1.1.4">
 *
 * NAME: toolbar-tile
 * TAG: ui-toolbar-tile
 * VERSION: 1.1.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-toolbar-tile — One action in a tiled toolbar: a square with its
 * icon bare on the face, that fills with a bold colour when pressed. It
 * floats on its own fill, with the action's name in its tooltip. It is
 * the icon button's contract drawn as a Metro part: icon, tooltip,
 * pressed, active, disabled, and icon-button:click. A pressed or active
 * tile fills with its bold palette hue and the glyph takes the
 * palette's dark ink.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-toolbar-tile
 *   .state.icon=${'pin'}
 *   .state.tooltip=${'Pin'}
 *   .state.hue=${'amber'}
 *   .state.pressed=${this.state.pinned}
 *   @icon-button:click=${this.handlePin}></ui-toolbar-tile>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // icon-button:click detail.data is id, icon, active, pressed.
 * static state = {
 *   pinned: true,
 * };
 * handlePin(domEvent) {
 *   this.state.pinned = domEvent.detail.data.pressed !== true;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * icon-button:click { id:string, icon:string, active, pressed }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-toolbar
 * ui-icon-button
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { composeAria } from 'uwc';
import { pressedAttribute } from 'uwc/button/index.js';
import {
	metroHue,
	SERIES_INK,
} from 'uwc/core/styles/palette.js';
import { tooltipName } from 'uwc/core/tooltips/tooltip-service.js';
import { IconButtonBase } from 'uwc/icon-button/index.js';
/*
 * One action in a Metro toolbar: a small square that floats on its own fill,
 * its icon bare on the face, the action's name in its tooltip. It is the icon
 * button's contract (icon, tooltip, pressed, active, disabled, the
 * icon-button:click event) drawn as a Metro part, so ui-toolbar's items
 * render as either. A pressed or active tile is lit: the whole tile fills
 * with its bold palette hue and the glyph takes the palette's dark ink.
 */
export class UIToolbarTile extends IconButtonBase {
	static url = import.meta.url;
	static styles = {
		iconButton: null,
		metro: '../../core/metro/metro.css',
		toolbarTile: './index.css',
	};
	static state = {
		/*
		 * A Metro hue by name: violet, emerald, amber, sky, rose, blue, lime,
		 * magenta, coral, teal, gold, orchid or green. Empty takes the tile's place.
		 */
		hue: '',
		// The tile's place in its toolbar, which picks the hue when the tile names none. The toolbar sets it.
		hueIndex: 0,
		// The owner draws the hover (a glide ring), so the tile keeps its rest rim under the pointer.
		glideHover: false,
	};
	isLit() {
		return pressedAttribute(this.state.pressed) === 'true' || this.state.active === true;
	}
	// A lit tile fills whole with its hue; an unlit one has no data-lit.
	litLook() {
		return this.isLit() ? 'solid' : undefined;
	}
	pressedValue() {
		return pressedAttribute(this.state.pressed);
	}
	// The hue and the ink drawn on it. Text on a palette fill takes the palette's one dark ink.
	hueStyle() {
		return `--metro-hue:${metroHue(this.state.hue, this.state.hueIndex)};--metro-ink:${SERIES_INK}`;
	}
	// A text tooltip names the tile; a rich one is a card, so the icon name stands in.
	tileName() {
		return tooltipName(this.state.tooltip, this.state.icon);
	}
	tileAria() {
		return composeAria({}, this.state.aria, null);
	}
	render() {
		this.html`
			<button
				#button
				type="button"
				class="toolbar-tile metro-part"
				data-direction="row"
				data-align="center"
				data-justify="center"
				style=${this.hueStyle}
				tooltip=${this.state.tooltip}
				tooltipPlacement=${this.state.tooltipPlacement}
				?tooltipArrow=${this.state.tooltipArrow}
				tabindex=${this.state.tabIndex}
				aria-pressed=${this.pressedValue}
				aria=${this.tileAria}
				data-lit=${this.litLook}
				?data-glide-hover=${this.state.glideHover}
				?disabled=${this.state.disabled}
				@click=${this.handleActivate}>
				<ui-icon class="toolbar-tile-glyph" aria-hidden="true" .state.name=${this.state.icon} .state.size=${this.glyphSize} .state.filled=${this.state.iconFilled === true}></ui-icon>
				<span class="visually-hidden">${this.tileName}</span>
			</button>
		`;
	}
}
customElements.define('ui-toolbar-tile', UIToolbarTile);
