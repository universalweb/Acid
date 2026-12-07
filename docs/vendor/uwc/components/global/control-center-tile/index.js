/**
 * <i0-component name="control-center-tile" tag="ui-control-center-tile" version="1.2.2">
 *
 * NAME: control-center-tile
 * TAG: ui-control-center-tile
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One toggle tile in ui-control-center. The control is a metro part
 * (core/metro/metro.css): the fill, the rim, the drop and the disc come
 * from that sheet. A press flips checked and emits
 * control-center-tile:toggle. A checked tile wears data-lit. A disabled
 * tile fades to its dim.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-control-center-tile
 *   .state.itemId=${'wifi'}
 *   .state.label=${'Wi-Fi'}
 *   .state.icon=${'wifi'}
 *   .state.checked=${this.state.on}
 *   @control-center-tile:toggle=${this.handleToggle}></ui-control-center-tile>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // control-center-tile:toggle detail.data is id, item, and checked.
 * // The center holds each tile.
 * static state = {
 *   on: false,
 * };
 * handleToggle(domEvent) {
 *   this.state.on = domEvent.detail.data.checked;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * control-center-tile:toggle { id:string, item:object, checked }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { classList, WebComponent } from 'uwc';
import {
	metroHue,
	SERIES_INK,
} from 'uwc/core/styles/palette.js';
/*
 * Tile row for the control-center grid. Raw item → state; emits
 * `control-center-tile:toggle` with { id, item, checked }.
 */
export class ControlCenterTile extends WebComponent {
	static url = import.meta.url;
	static styles = {
		metro: '../../core/metro/metro.css',
		controlCenterTile: './index.css',
	};
	static state = {
		itemId: '',
		label: '',
		icon: '',
		description: '',
		checked: false,
		disabled: false,
		tone: 'neutral',
		/*
		 * A Metro hue by name: violet, emerald, amber, sky, rose, blue, lime,
		 * magenta, coral, teal, gold, orchid or green. Empty takes the tile's place.
		 */
		hue: '',
		// The tile's place in its grid, which picks the hue when the tile names none. The panel sets it.
		hueIndex: 0,
		// The owner draws the hover (a glide pill), so the tile keeps its rest border under the pointer.
		glideHover: false,
		// Set by the panel in its open floor plan: the tile floats in a grid of square cells.
		floor: false,
		// small: one cell in the open floor plan, the icon alone in a disc and the label as its tooltip.
		size: '',
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'floor',
			'size',
		], this.syncFloorFace, {
			immediate: true,
		});
	}
	// The face in the open floor plan: large or small, or empty outside it.
	floorFace() {
		if (this.state.floor !== true) {
			return '';
		}
		return this.state.size === 'small' ? 'small' : 'large';
	}
	isSmall() {
		return this.floorFace() === 'small';
	}
	// The host is the grid item, so the owner's grid reads the face on it to span the cells.
	syncFloorFace() {
		const face = this.floorFace();
		if (face === '') {
			this.removeAttribute('data-floor');
			return;
		}
		this.setAttribute('data-floor', face);
	}
	// A small tile centres its disc, with no gap to push it off centre.
	faceAlign() {
		return this.isSmall() ? 'center' : 'start';
	}
	faceJustify() {
		return this.isSmall() ? 'center' : 'between';
	}
	faceGap() {
		return this.isSmall() ? 'none' : 'base';
	}
	// A small tile shows no label, so its words leave the view and stay the control's name, and the label is its tooltip.
	hiddenWhenSmall() {
		return this.isSmall() && 'visually-hidden';
	}
	smallTip() {
		return this.isSmall() ? this.state.label : '';
	}
	/**
	 * The tile's bold colour: its named hue, or the palette slot of its place.
	 * @returns {string} A CSS colour.
	 */
	hueColor() {
		return metroHue(this.state.hue, this.state.hueIndex);
	}
	// The hue and the ink drawn on it, for the metro sheet. Text on a palette fill takes the palette's one dark ink.
	hueStyle() {
		return `--metro-hue:${this.hueColor()};--metro-ink:${SERIES_INK}`;
	}
	/**
	 * The press an owner lights or moves focus to.
	 * @returns {HTMLElement|null} The control.
	 */
	controlElement() {
		return this.refs.control ?? null;
	}
	focus(options) {
		this.refs.control?.focus(options);
	}
	handleClick() {
		if (this.state.disabled) {
			return;
		}
		const checked = !this.state.checked;
		this.state.checked = checked;
		const itemId = this.state.itemId;
		this.emit('control-center-tile:toggle', {
			id: itemId,
			item: {
				id: itemId,
				label: this.state.label,
				icon: this.state.icon,
				description: this.state.description,
				checked,
				disabled: this.state.disabled,
				tone: this.state.tone,
			},
			checked,
		});
	}
	render() {
		this.html`
			<button
				#control
				type="button"
				class="control-center-tile-tile metro-part"
				data-direction="column"
				data-align=${this.faceAlign}
				data-justify=${this.faceJustify}
				data-gap=${this.faceGap}
				data-tone=${this.state.tone || 'neutral'}
				data-floor=${this.floorFace}
				style=${this.hueStyle}
				tooltip=${this.smallTip}
				?data-lit=${this.state.checked}
				?data-glide-hover=${this.state.glideHover}
				?disabled=${this.state.disabled}
				aria-pressed=${() => {
					return this.state.checked ? 'true' : 'false';
				}}
				@click=${this.handleClick}>
				<span class="control-center-tile-tile-icon metro-disc" data-direction="row" data-inline data-align="center" data-justify="center" aria-hidden="true">
					<ui-icon .state.name=${this.state.icon} .state.size=${'md'}></ui-icon>
				</span>
				<span class=${classList('control-center-tile-tile-label', this.hiddenWhenSmall)}>${this.state.label}</span>
			</button>
		`;
	}
}
customElements.define('ui-control-center-tile', ControlCenterTile);
