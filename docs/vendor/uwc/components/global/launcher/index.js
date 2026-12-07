/**
 * <i0-component name="launcher" tag="ui-launcher" version="2.0.5">
 *
 * NAME: launcher
 * TAG: ui-launcher
 * CATEGORY: base>overlays>system
 * TAGS: navigation, launcher, destinations, overlay
 * VERSION: 2.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A panel of places to go and things to make. It opens in the middle of
 * the viewport and keeps the control center's shell: the glass, the
 * motion, the glide pill, the arrow-key walk, focus that moves in on
 * open and back on close, and the dismissal. A pick emits
 * launcher:select.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-button .state.text=${'Open launcher'} @button:click=${this.handleOpen}></ui-button>
 * <ui-launcher #launcher
 *   .state.heading=${'Workspace'}
 *   .state.tiles=${this.state.places}
 *   .state.items=${this.state.links}
 *   .state.current=${'tasks'}
 *   @launcher:select=${this.handlePick}></ui-launcher>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // launcher:select detail.data is id, action, href, and item.
 * static state = {
 *   places: [
 *     { id: 'overview', label: 'Overview', icon: 'layout-dashboard', href: '/overview' },
 *     { id: 'tasks', label: 'Tasks', icon: 'list-checks', href: '/tasks', badge: '3' },
 *     { id: 'agents', label: 'Agents', icon: 'bot', description: '2 running', href: '/agents' },
 *   ],
 *   links: [
 *     { id: 'settings', label: 'Settings', icon: 'settings', description: 'Theme, keys and accounts', href: '/settings' },
 *   ],
 *   lastPick: '',
 * };
 * handleOpen() {
 *   this.refs.launcher.open();
 * }
 * handlePick(domEvent) {
 *   this.state.lastPick = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * launcher:select { id:string, action:string, href:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-control-center
 * ui-launcher-tile
 * ui-launcher-row
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIControlCenter } from 'uwc/control-center/index.js';
import { UILauncherRow } from 'uwc/launcher-row/index.js';
import { UILauncherTile } from 'uwc/launcher-tile/index.js';
/**
 * `<ui-launcher>` — the control center's sibling for going places and making
 * things. Tiles and rows are destinations (a link the browser or the app
 * router follows) or spawners (a button the app answers). It keeps the
 * control center's shell: the open floor plan or the glass panel, their
 * motion, focus that moves in on open and back on close, Escape, the press
 * outside that dismisses it, the glide pill and the arrow-key walk. It opens
 * in the middle of the viewport. Under the pointer or the keys a tile clears
 * its own fill and the pill fills it in the tile's bold hue; behind a row the
 * pill is a wash.
 *
 * @example
 * <ui-launcher #launcher .state.tiles=${this.state.places} .state.items=${this.state.makers}
 *   .state.current=${'tasks'} @launcher:select=${this.handlePick}></ui-launcher>
 */
export class UILauncher extends UIControlCenter {
	static url = import.meta.url;
	static styles = {
		launcher: './index.css',
	};
	static panelName = 'Navigation';
	static tileTag = 'ui-launcher-tile';
	static rowTag = 'ui-launcher-row';
	static tileClass = UILauncherTile;
	static rowClass = UILauncherRow;
	static state = {
		// The panel's name. The floor plan draws no heading and keeps it as the dialog's name.
		heading: 'Navigate',
		// A launcher opens in the middle of the viewport.
		placement: 'center',
		// The id of the tile or row the reader is on.
		current: '',
		// Tile columns, 1 to 4. Three and four draw the compact launcher face and widen the panel.
		columns: 2,
		// A pick closes the panel.
		closeOnSelect: true,
		// The tile under the pill, which clears its own fill, and the hue the pill fills it with.
		litTile: '',
		pillHue: '',
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'current',
			'columns',
		], this.reapplyRows);
		this.observe(['litTile'], this.reapplyTiles);
		this.observe(['columns'], this.syncColumns);
		this.syncColumns();
	}
	reapplyTiles() {
		this.list('tiles')?.reapplyRowState();
	}
	columnCount() {
		const columns = Math.round(Number(this.state.columns));
		if (!Number.isFinite(columns)) {
			return 2;
		}
		return Math.min(4, Math.max(1, columns));
	}
	/*
	 * The panel's width follows its columns. The width sits on the shell's
	 * panel, above this body, so the host carries the count for the sheet.
	 */
	syncColumns() {
		this.setAttribute('data-columns', String(this.columnCount()));
	}
	isCurrent(item) {
		return this.state.current !== '' && (item?.itemId ?? item?.id) === this.state.current;
	}
	// The shell's flags, then the reader's place, the face, and whether the pill fills this tile.
	tileFlags(item, index) {
		const flags = super.tileFlags(item, index);
		flags.current = this.isCurrent(item);
		flags.compact = !flags.floor && this.columnCount() > 2;
		flags.lit = this.state.litTile !== '' && (item?.itemId ?? item?.id) === this.state.litTile;
		return flags;
	}
	rowFlags(item, index) {
		const flags = super.rowFlags(item, index);
		flags.current = this.isCurrent(item);
		return flags;
	}
	// A tile clears its own fill under the pill, so the pill fills it.
	tileHoverVariant() {
		return 'fill';
	}
	/**
	 * Light an item, and on a tile hand the pill that tile's hue and mark the
	 * tile lit, so it clears its fill and its words take the ink.
	 * @param {UILauncherTile|UILauncherRow} item - The item.
	 * @returns {boolean} Whether the item was lit.
	 */
	lightItem(item) {
		if (!super.lightItem(item)) {
			return false;
		}
		const onTile = !this.isRowItem(item);
		this.state.litTile = onTile ? item.state.itemId : '';
		if (onTile) {
			this.state.pillHue = item.hueColor();
		}
		return true;
	}
	hidePill() {
		super.hidePill();
		this.state.litTile = '';
	}
	/*
	 * The pill's hue rides the body and inherits: the glide indicator writes
	 * the pill's own inline style, so a binding there would erase its edges.
	 */
	pillStyle() {
		if (!this.state.pillHue) {
			return '';
		}
		return `--control-center-pill-hue:${this.state.pillHue}`;
	}
	handleSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		this.emit('launcher:select', {
			id: data.id,
			action: data.action,
			href: data.href,
			item: data.item,
		});
		if (this.state.closeOnSelect !== false) {
			this.close();
		}
	}
	/**
	 * The control center's tiles, rows and pill in a nav that names the panel,
	 * carries the pill's hue and hears the items' select events. Both paint
	 * over the pill (the shell's sheet), and the lit tile clears its own fill,
	 * so the pill's hue fills it. The body stays a hidden attribute
	 * (keep:measure): playTileIntro and playTileOutro measure refs.body, and
	 * pillGlide.light takes it as its container.
	 * @returns {HTMLElement} The body.
	 */
	panelBody() {
		return this.htmlElement`
			<nav
				#body
				class="control-center-body"
				data-direction="column"
				data-gap="md"
				aria-label=${this.panelLabel}
				style=${this.pillStyle}
				?hidden=${this.hideBody}
				@pointerover=${this.handlePointerOver}
				@pointerleave=${this.handlePointerLeave}
				@focusin=${this.handleFocusIn}
				@keydown=${this.handleKey}
				@launcher-tile:select=${this.handleSelect}
				@launcher-row:select=${this.handleSelect}>
				${this.pillPart}
				${this.tilesPart}
				${this.rowsPart}
			</nav>
		`;
	}
}
customElements.define('ui-launcher', UILauncher);
