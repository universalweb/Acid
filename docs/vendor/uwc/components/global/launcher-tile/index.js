/**
 * <i0-component name="launcher-tile" tag="ui-launcher-tile" version="1.2.3">
 *
 * NAME: launcher-tile
 * TAG: ui-launcher-tile
 * CATEGORY: base>overlays>system
 * TAGS: navigation, tile, link, launcher
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One tile in ui-launcher: a place to go or a thing to make. The
 * control is a metro part (core/metro/metro.css). A navigate tile with
 * a safe link is an anchor. Everything else is a button. A current tile
 * wears data-lit. While the owner's pill fills it, the tile wears
 * data-pill-lit and clears its own fill. A press emits
 * launcher-tile:select.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-launcher-tile
 *   .state.itemId=${'tasks'}
 *   .state.label=${'Tasks'}
 *   .state.icon=${'list-checks'}
 *   .state.description=${'What is open'}
 *   .state.href=${'/tasks'}
 *   .state.badge=${'3'}
 *   @launcher-tile:select=${this.handleSelect}></ui-launcher-tile>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // launcher-tile:select detail.data is id, action, href, and item.
 * static state = {
 *   lastId: '',
 * };
 * handleSelect(domEvent) {
 *   this.state.lastId = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * launcher-tile:select { id:string, action:string, href:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-launcher
 * ui-control-center-tile
 * ui-launcher-row
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import { classList } from 'uwc';
import { ControlCenterTile } from 'uwc/control-center-tile/index.js';
import {
	navAction,
	navCurrent,
	navGlyph,
	navLinkHref,
	navLinkRel,
	navSelectData,
} from 'uwc/launcher/navAction.js';
/**
 * `<ui-launcher-tile>` — one tile in ui-launcher: a place to go or a thing
 * to make. It wears the control-center tile (that class's sheet comes with
 * it) and trades the toggle for a press: a navigate tile with a link is a
 * real `<a>`, everything else a `<button>`. A press emits
 * `launcher-tile:select` with `{ id, action, href, item }`.
 *
 * @example
 * <ui-launcher-tile .state.itemId=${'tasks'} .state.label=${'Tasks'} .state.icon=${'list-checks'}
 *   .state.href=${'/tasks'} @launcher-tile:select=${this.handlePick}></ui-launcher-tile>
 */
export class UILauncherTile extends ControlCenterTile {
	static url = import.meta.url;
	static styles = {
		navGlyph: '../launcher/nav-glyph.css',
		launcherTile: './index.css',
	};
	static state = {
		href: '',
		target: '',
		// navigate | spawn. Empty navigates when href is a safe link and spawns when it is not.
		action: '',
		// The page the reader is on: the accent face and a Current badge.
		current: false,
		// A short count or word under the label, such as 3 or New.
		badge: '',
		// The icon over the label, centred: the launcher face of a panel of three or four columns.
		compact: false,
		// The owner's pill fills this tile in its hue, so the tile clears its own fill and its words take the ink.
		lit: false,
	};
	handleActivate() {
		if (this.state.disabled) {
			return;
		}
		this.emit('launcher-tile:select', navSelectData(this.state));
	}
	tileAction() {
		return navAction(this.state);
	}
	linkHref() {
		return navLinkHref(this.state);
	}
	linkRel() {
		return navLinkRel(this.state);
	}
	glyphName() {
		return navGlyph(this.state);
	}
	currentToken() {
		return navCurrent(this.state);
	}
	faceAlign() {
		return this.state.compact || this.isSmall() ? 'center' : 'start';
	}
	// A compact row of tiles keeps its icons on one line, so a badge only adds room below. A small tile centres its disc.
	faceJustify() {
		if (this.isSmall()) {
			return 'center';
		}
		return this.state.compact ? 'start' : 'between';
	}
	topJustify() {
		return this.state.compact || this.isSmall() ? 'center' : 'between';
	}
	// A small tile has room for its disc alone.
	hideGlyph() {
		return this.state.current || this.isSmall();
	}
	hideCurrentBadge() {
		return !this.state.current || this.isSmall();
	}
	hideMeta() {
		return !this.state.badge && this.hideCurrentBadge();
	}
	/**
	 * The icon disc, and the glyph that says go or make. The current tile
	 * drops the glyph, and its Current badge sits under the label.
	 * @returns {HTMLElement} The top row.
	 */
	tileTop() {
		return this.htmlElement`
			<span class="launcher-tile-top" data-direction="row" data-align="start" data-justify=${this.topJustify} data-gap="sm">
				<span class="control-center-tile-tile-icon metro-disc" data-direction="row" data-inline data-align="center" data-justify="center" aria-hidden="true">
					<ui-icon .state.name=${this.state.icon} .state.size=${'md'}></ui-icon>
				</span>
				${this.glyphPart}
			</span>
		`;
	}
	glyphPart() {
		if (this.hideGlyph()) {
			return '';
		}
		return this.htmlElement`
			<span class="launcher-glyph" data-grid data-inline aria-hidden="true">
				<ui-icon class="launcher-glyph-out" .state.name=${this.glyphName} .state.size=${'sm'}></ui-icon>
				<ui-icon class="launcher-glyph-in" .state.name=${this.glyphName} .state.size=${'sm'}></ui-icon>
			</span>
		`;
	}
	/**
	 * The label, its line, and the marks: Current on the page the reader is
	 * on, and the item's own badge.
	 * @returns {HTMLElement} The copy.
	 */
	tileCopy() {
		return this.htmlElement`
			<span class="launcher-tile-copy" data-direction="column" data-align=${this.faceAlign} data-gap="xs">
				<span class=${classList('launcher-tile-words', this.hiddenWhenSmall)} data-direction="column" data-align=${this.faceAlign} data-gap="2xs">
					<span class="control-center-tile-tile-label">${this.state.label}</span>
					${this.descriptionPart}
				</span>
				${this.metaPart}
			</span>
		`;
	}
	// The description line is in the DOM only while the tile has one.
	descriptionPart() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`
			<span class="launcher-tile-description">${this.state.description}</span>
		`;
	}
	// The marks row is in the DOM only while the tile carries the Current badge or its own badge.
	metaPart() {
		if (this.hideMeta()) {
			return '';
		}
		return this.htmlElement`
			<span class="launcher-tile-meta" data-direction="row" data-wrap data-align="center" data-gap="xs">
				${this.currentBadgePart}
				${this.badgePart}
			</span>
		`;
	}
	currentBadgePart() {
		if (this.hideCurrentBadge()) {
			return '';
		}
		return this.htmlElement`
			<ui-badge .state.label=${'Current'} .state.tone=${'accent'} .state.size=${'sm'} .state.surface=${'bold'} .state.dot=${true}></ui-badge>
		`;
	}
	badgePart() {
		if (!this.state.badge) {
			return '';
		}
		return this.htmlElement`
			<ui-badge .state.label=${this.state.badge} .state.size=${'sm'} .state.surface=${'bold'}></ui-badge>
		`;
	}
	/*
	 * The current tile wears the lit metro face (data-lit, core/metro/metro.css):
	 * a tint of its hue, the hue on its rim and the disc filled. data-pill-lit
	 * marks the tile the owner's pill fills, which clears its own face.
	 */
	linkFace() {
		return this.htmlElement`
			<a
				#control
				class="control-center-tile-tile metro-part launcher-tile launcher-press"
				data-interactive
				href=${this.linkHref}
				target=${this.state.target || undefined}
				rel=${this.linkRel}
				data-direction="column"
				data-align=${this.faceAlign}
				data-justify=${this.faceJustify}
				data-gap=${this.faceGap}
				data-action=${this.tileAction}
				data-floor=${this.floorFace}
				style=${this.hueStyle}
				tooltip=${this.smallTip}
				?data-lit=${this.state.current}
				?data-compact=${this.state.compact}
				?data-glide-hover=${this.state.glideHover}
				?data-pill-lit=${this.state.lit}
				aria-current=${this.currentToken}
				@click=${this.handleActivate}>
				${this.tileTop()}${this.tileCopy()}
			</a>
		`;
	}
	buttonFace() {
		return this.htmlElement`
			<button
				#control
				type="button"
				class="control-center-tile-tile metro-part launcher-tile launcher-press"
				data-direction="column"
				data-align=${this.faceAlign}
				data-justify=${this.faceJustify}
				data-gap=${this.faceGap}
				data-action=${this.tileAction}
				data-floor=${this.floorFace}
				style=${this.hueStyle}
				tooltip=${this.smallTip}
				?data-lit=${this.state.current}
				?data-compact=${this.state.compact}
				?data-glide-hover=${this.state.glideHover}
				?data-pill-lit=${this.state.lit}
				?disabled=${this.state.disabled}
				aria-current=${this.currentToken}
				@click=${this.handleActivate}>
				${this.tileTop()}${this.tileCopy()}
			</button>
		`;
	}
	// A link and a button cannot be one element, so only the face swaps.
	controlFace() {
		if (this.linkHref() === '') {
			return this.buttonFace();
		}
		return this.linkFace();
	}
	render() {
		this.html`${this.controlFace}`;
	}
}
customElements.define('ui-launcher-tile', UILauncherTile);
