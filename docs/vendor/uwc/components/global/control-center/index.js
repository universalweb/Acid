/**
 * <i0-component name="control-center" tag="ui-control-center" version="2.1.5">
 *
 * NAME: control-center
 * TAG: ui-control-center
 * VERSION: 2.1.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A panel of toggle tiles and switch rows. The glide pill and the
 * arrow-key walk live on this shell. It opens under the top bar.
 * Opening moves focus into the panel and keeps Tab there. Closing hands
 * focus back.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-control-center
 *   .state.heading=${'Control Center'}
 *   .state.tiles=${this.state.tiles}
 *   .state.items=${this.state.rows}
 *   @control-center:change=${this.handleChange}></ui-control-center>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // control-center:change detail.data is id, checked, kind, and item.
 * static state = {
 *   tiles: [
 *     {
 *       id: 'wifi',
 *       label: 'Wi-Fi',
 *       icon: 'wifi',
 *       checked: true,
 *     },
 *   ],
 *   rows: [
 *     {
 *       id: 'airdrop',
 *       label: 'AirDrop',
 *       icon: 'radio',
 *       checked: false,
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   const data = domEvent.detail.data;
 *   const list = data.kind === 'row' ? this.state.rows : this.state.tiles;
 *   const row = list.find((item) => item.id === data.id);
 *   if (row) {
 *     row.checked = data.checked;
 *   }
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * control-center:change { id:string, checked, kind:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/backdrop/index.js';
import 'uwc/icon/index.js';
import 'uwc/switch/index.js';
import {
	ARROW_STEPS,
	classList,
	composeAria,
	GlidePill,
	isSlotFilled,
	nearestOnSide,
	OverlayController,
	pointerHovers,
	syncSlotPresence,
	WebComponent,
	wrapEnabledIndex,
} from 'uwc';
import { ControlCenterRow } from 'uwc/control-center-row/index.js';
import { ControlCenterTile } from 'uwc/control-center-tile/index.js';
import {
	playTileIntro,
	playTileOutro,
	stopTileMotion,
} from 'uwc/core/metro/tileMotion.js';
// The keys the panel walks its items with.
const WALK_KEYS = new Set([
	'ArrowRight',
	'ArrowLeft',
	'ArrowDown',
	'ArrowUp',
	'Home',
	'End',
]);
/**
 * `<ui-control-center>` — macOS Tahoe–inspired Control Center panel.
 *
 * Blank-slate primitive: pass `tiles` (icon grid toggles) and `items` (switch
 * rows) via `.state=`. Emits `control-center:change` with `{ id, checked, kind }`
 * when any control flips. Host `open` attr controls visibility; call
 * open()/close()/toggle(). Enter/leave motion is the default: the panel
 * scales and fades via CSS transitions. Do not hide the popover until
 * close() finishes that leave. Opening moves focus into the panel and keeps
 * Tab there; closing hands it back.
 *
 * The panel is a shell. `panelBody()` returns what sits between the heading
 * and the default slot, so a subclass (ui-launcher) brings its own body and
 * keeps the frame, the motion, the focus and the dismissal. One glide pill
 * marks the item under the pointer or the keys. By default the shell is the
 * open floor plan: no frame or heading, each tile floating on its own fill in
 * a grid of square cells, arriving and leaving on its own clock, with the
 * arrow keys walking by where the items sit. `variant: 'panel'` is the glass
 * panel, which moves as one and walks the tiles by column and the rows in turn.
 *
 * @example
 * <ui-control-center #center .state.tiles=${this.state.toggles} .state.items=${this.state.switches}
 *   @control-center:change=${this.handleChange}></ui-control-center>
 */
export class UIControlCenter extends WebComponent {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		metro: '../../core/metro/metro.css',
		controlCenter: './index.css',
	};
	static attrs = {
		open: false,
	};
	// The dialog's name while the heading is empty.
	static panelName = 'Control Center';
	// The tags the key walk moves focus between, and the classes the tile grid and the row list build.
	static tileTag = 'ui-control-center-tile';
	static rowTag = 'ui-control-center-row';
	static tileClass = ControlCenterTile;
	static rowClass = ControlCenterRow;
	static state = {
		aria: {},
		heading: 'Control Center',
		tiles: [],
		items: [],
		/*
		 * floor: the open floor plan, with no frame and no heading; each tile floats
		 * on its own fill in a grid of square cells, two cells each way, or one for
		 * a tile whose size is small. panel: the glass panel with its heading, which
		 * moves as one.
		 */
		variant: 'floor',
		// How the floor plan's tiles arrive: expand, out from the centre as they fade in, or rise, each up into its cell.
		intro: 'expand',
		// How they leave: contract, in to the centre as they fade; fall, off the bottom of the screen; or shrink, each in its place.
		outro: 'contract',
		// Where the panel opens: top-end, under the top bar, or center of the viewport.
		placement: 'top-end',
		/*
		 * The layer behind the panel: dim, or clear, which draws nothing so the app
		 * stays in view while a press outside still closes the panel. Empty dims the
		 * floor plan and a panel in the middle, and leaves the page clear under the
		 * glass panel at the top bar.
		 */
		backdrop: '',
		// The hover pill's variant: a ring over a tile, a wash behind a row, or a fill under a tile that clears its own.
		hoverVariant: 'ring',
	};
	motionToken = 0;
	// Focus, Escape and the backdrop press while the panel is open.
	overlayCtl = null;
	pillGlide = new GlidePill();
	// The item the keys placed the cursor on, which stays lit when the pointer leaves.
	keyItem = null;
	// True from open until the panel and its items land; a light asked for meanwhile waits in pendingItem.
	itemsEntering = false;
	pendingItem = null;
	/*
	 * Overlay is `popover="manual"` so it paints in the top layer and escapes
	 * ancestor overflow / content-visibility / transform containing blocks.
	 * `position: fixed` alone does not — the preview stage + .demo CV clip it.
	 *
	 * Show the popover at the closed visual BEFORE [open] flips — otherwise
	 * the panel paints already at rest and the enter transition never runs.
	 * hidePopover waits until the leave transition finishes for the same reason.
	 */
	onConnect() {
		super.onConnect();
		this.observe(['variant'], this.reapplyRows);
	}
	onDisconnect() {
		this.overlayCtl?.disconnect();
		this.hidePill();
	}
	/**
	 * Whether the panel is the open layer. The flag drops at the start of
	 * close, so the leave animation does not keep the key.
	 * @returns {boolean} Whether the panel is open.
	 */
	layerOpen() {
		return this.attrs.open === true;
	}
	overlayPanel() {
		return this.refs.panel;
	}
	/*
	 * The backdrop state names the tone. Left empty, a panel in the middle of the
	 * viewport dims the page behind it, and so does the floor plan, whose tiles
	 * have no frame to set them apart from the page. The glass panel under the
	 * top bar leaves the page clear. A clear backdrop still takes the press that
	 * closes the panel.
	 */
	backdropTone() {
		if (this.state.backdrop === 'dim' || this.state.backdrop === 'clear') {
			return this.state.backdrop;
		}
		return this.state.placement === 'center' || this.isFloor() ? 'dim' : 'clear';
	}
	overlayBackdrop() {
		return this.refs.backdrop;
	}
	/*
	 * The controller is made on the first open, once the panel and the backdrop
	 * are drawn. The trap arms a beat after open, so it asks layerOpen first: a
	 * close inside that beat must not pull focus back into a leaving panel.
	 */
	overlay() {
		this.overlayCtl ??= new OverlayController(this, {
			panel: this.overlayPanel,
			backdrop: this.overlayBackdrop,
			closeMethod: 'close',
			escape: true,
			isOpen: 'layerOpen',
			trapReady: this.layerOpen,
		});
		return this.overlayCtl;
	}
	// @engram i0://engram/atom/becocdx5qqajh52fdwakawof3o — show at closed visual before [open]; hide after leave
	open() {
		this.motionToken += 1;
		this.refs.panel?.classList.remove('is-exiting');
		const overlay = this.refs.root;
		if (overlay) {
			this.showSurfacePopover(overlay);
		}
		const panel = this.refs.panel;
		if (panel) {
			this.flushPanel(panel);
		}
		this.attrs.open = true;
		this.itemsEntering = true;
		// The floor plan's tiles rise past the panel's foot, so it stops clipping until they settle.
		panel?.classList.toggle('is-entering', this.isFloor());
		this.overlay().show();
		this.lightAfterOpen(this.motionToken, this.enterItems());
	}
	/*
	 * The pill is measured from where its item is drawn. Lit while the panel
	 * still rises into place, or while the items run their entrance, it would
	 * land off its mark, so a light asked for then waits and lands once both
	 * have settled.
	 */
	async lightAfterOpen(token, entrance) {
		await Promise.all([
			this.settleAnimations(this.refs.panel),
			entrance,
		]);
		if (token !== this.motionToken || this.attrs.open !== true) {
			return;
		}
		this.itemsEntering = false;
		this.refs.panel?.classList.remove('is-entering');
		const item = this.pendingItem;
		this.pendingItem = null;
		if (item?.isConnected) {
			this.lightItem(item);
		}
	}
	isFloor() {
		return this.state.variant !== 'panel';
	}
	// The parts that move on their own in the floor plan: each tile, the block of rows under them, and the slotted content's plate.
	motionParts() {
		const parts = this.findComponents(this.constructor.tileTag);
		const rows = this.rowsBox();
		if (rows) {
			parts.push(rows);
		}
		if (this.refs.extra && !this.refs.extra.hidden) {
			parts.push(this.refs.extra);
		}
		return parts;
	}
	// The slotted content's box leaves the column while nothing is slotted, so the floor plan floats no empty plate.
	syncSlotted() {
		syncSlotPresence(this, null, this.refs.extra, null, isSlotFilled(this.refs.extra_slot));
	}
	/*
	 * The items' own entrance and leave, played beside the panel's. The floor
	 * plan's tiles arrive and leave on their own clock (core/metro/tileMotion.js). The glass
	 * panel moves as one, so it drops any pose a floor plan's outro left held.
	 */
	enterItems() {
		const parts = this.motionParts();
		if (!this.isFloor()) {
			stopTileMotion(parts);
			return Promise.resolve();
		}
		return playTileIntro(parts, this.refs.body, this.state.intro);
	}
	leaveItems() {
		if (!this.isFloor()) {
			return Promise.resolve();
		}
		return playTileOutro(this.motionParts(), this.refs.body, this.state.outro);
	}
	close() {
		if (this.attrs.open !== true) {
			return;
		}
		this.hidePill();
		this.itemsEntering = false;
		this.refs.panel?.classList.remove('is-entering');
		this.attrs.open = false;
		this.overlayCtl?.hide();
		const panel = this.refs.panel;
		if (!panel) {
			this.finishClose();
			return;
		}
		const token = this.motionToken + 1;
		this.motionToken = token;
		return this.afterCloseMotion(Promise.all([
			this.animateOut({
				target: panel,
				className: 'is-exiting',
			}),
			this.leaveItems(),
		]), token);
	}
	flushPanel(panel) {
		return panel.offsetWidth;
	}
	async afterCloseMotion(motion, token) {
		await motion;
		if (token !== this.motionToken) {
			return;
		}
		this.finishClose();
	}
	finishClose() {
		this.refs.panel?.classList.remove('is-exiting');
		if (this.attrs.open === true) {
			return;
		}
		this.hideSurfacePopover(this.refs.root);
	}
	toggle() {
		if (this.attrs.open) {
			this.close();
			return;
		}
		this.open();
	}
	onRendered() {
		if (this.attrs.open) {
			this.showSurfacePopover(this.refs.root);
		}
	}
	handleTileToggle(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		this.syncTileChecked(data.id, data.checked);
		this.emit('control-center:change', {
			id: data.id,
			checked: data.checked,
			kind: 'tile',
			item: data.item,
		});
	}
	handleRowChange(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		this.syncRowChecked(data.id, data.checked);
		this.emit('control-center:change', {
			id: data.id,
			checked: data.checked,
			kind: 'row',
			item: data.item,
		});
	}
	syncTileChecked(itemId, checked) {
		const tiles = this.state.tiles;
		const tileCount = tiles.length;
		for (let index = 0; index < tileCount; index++) {
			const tile = tiles[index];
			if (this.itemIdOf(tile) === itemId) {
				tile.checked = checked;
				return;
			}
		}
	}
	syncRowChecked(itemId, checked) {
		const items = this.state.items;
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index++) {
			const item = items[index];
			if (this.itemIdOf(item) === itemId) {
				item.checked = checked;
				return;
			}
		}
	}
	// A center of rows alone keeps no empty grid, and no gap for one, above them.
	hideTiles() {
		return this.state.tiles.length === 0;
	}
	hideRows() {
		return this.state.items.length === 0;
	}
	// With neither, the body leaves the column, so slotted content sits one gap under the heading.
	hideBody() {
		return this.hideTiles() && this.hideRows();
	}
	/**
	 * The panel's name: the painted heading, or the class's panelName.
	 * @returns {string} The name.
	 */
	panelLabel() {
		return this.state.heading || this.constructor.panelName;
	}
	/**
	 * The dialog is named by the panel's name.
	 * @returns {object} Normalized aria suffix map.
	 */
	dialogAria() {
		return composeAria({
			label: this.panelLabel(),
		}, this.state.aria, null);
	}
	reapplyRows() {
		this.list('tiles')?.reapplyRowState();
		this.list('items')?.reapplyRowState();
	}
	// Tile columns. A subclass with a column setting answers its own count.
	columnCount() {
		return 2;
	}
	/*
	 * Panel settings laid over every tile and row. The list merges them into
	 * the item's component and never writes them onto the item. A tile's place
	 * picks its hue when it names none. The item's id goes over as itemId on
	 * every list the page sets: id is a forbidden state key on a component.
	 */
	tileFlags(item, index) {
		return {
			itemId: this.itemIdOf(item),
			glideHover: true,
			hueIndex: index,
			floor: this.isFloor(),
		};
	}
	rowFlags(item, index) {
		return {
			itemId: this.itemIdOf(item),
			glideHover: true,
			groupStart: this.opensGroup(item, index),
		};
	}
	itemIdOf(item) {
		return item?.itemId ?? item?.id ?? '';
	}
	// A row opens a group when it names one that the row before it does not.
	opensGroup(item, index) {
		const group = item?.group || '';
		return group !== '' && group !== (this.state.items[index - 1]?.group || '');
	}
	// The pill's variant over a tile. A subclass whose tiles clear their own fill under it answers fill.
	tileHoverVariant() {
		return 'ring';
	}
	// Over a tile the pill is the metro ring (core/metro/metro.css); this sheet draws the wash and the fill.
	pillClass() {
		return this.state.hoverVariant === 'ring' ? 'control-center-pill glide-pill metro-ring' : 'control-center-pill glide-pill';
	}
	/*
	 * The glass frame and the heading. The floor plan's tiles each carry their
	 * own fill, so it draws neither: the panel keeps its motion, focus and
	 * dismissal, and the heading still names the dialog.
	 */
	panelFramed() {
		return !this.isFloor();
	}
	/*
	 * The floor plan's cells per row: two for each tile column, and one more
	 * for the small tiles to stack beside them.
	 */
	floorCells() {
		const tiles = this.state.tiles;
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			if (tiles[index]?.size === 'small') {
				return (this.columnCount() * 2) + 1;
			}
		}
		return this.columnCount() * 2;
	}
	// The grid's tracks: equal columns in the panel, the cell count in the floor plan.
	tileColumns() {
		return this.isFloor() ? '' : this.columnCount();
	}
	tileFlow() {
		return this.isFloor() ? 'row-dense' : '';
	}
	floorStyle() {
		return this.isFloor() ? `--control-center-floor-cells:${this.floorCells()}` : '';
	}
	panelGlass() {
		return this.panelFramed() && 'glass';
	}
	hideHeader() {
		return !this.panelFramed();
	}
	hidePill() {
		this.pillGlide.hide();
		this.keyItem = null;
		this.pendingItem = null;
	}
	/**
	 * The tile or row a pointer or key event came from: the node on its path
	 * whose parent is this panel's tile grid or row list.
	 * @param {Event} domEvent - The event.
	 * @returns {HTMLElement|null} The item, or null.
	 */
	itemFromEvent(domEvent) {
		const path = domEvent.composedPath();
		const tiles = this.tilesBox();
		const rows = this.rowsBox();
		const count = path.length;
		for (let index = 0; index < count; index++) {
			const holder = path[index]?.parentNode;
			if (holder && (holder === tiles || holder === rows)) {
				return path[index];
			}
		}
		return null;
	}
	/**
	 * Glide the pill onto an item. A disabled item is never lit, so the pill
	 * stays where it was. While the panel and its items are still entering, the
	 * item waits and is lit once they land.
	 * @param {HTMLElement} item - The tile or row.
	 * @returns {boolean} Whether the item was lit now.
	 */
	lightItem(item) {
		const control = item?.controlElement?.();
		if (!control || item.state.disabled === true) {
			return false;
		}
		if (this.itemsEntering) {
			this.pendingItem = item;
			return false;
		}
		this.state.hoverVariant = this.isRowItem(item) ? 'wash' : this.tileHoverVariant();
		this.pillGlide.light(this.refs.pill, control, [this.refs.body]);
		return true;
	}
	handlePointerOver(domEvent) {
		if (!pointerHovers(domEvent)) {
			return;
		}
		const item = this.itemFromEvent(domEvent);
		// A pointer crossing the parts of the item the pill already marks measures nothing.
		if (item && !this.pillGlide.marks(item.controlElement?.())) {
			this.lightItem(item);
		}
	}
	// A cursor the keys placed stays lit when the pointer leaves; a pointer-only light goes.
	handlePointerLeave() {
		if (this.keyItem?.isConnected) {
			this.lightItem(this.keyItem);
			return;
		}
		this.hidePill();
	}
	/*
	 * Focus lights the pill only when it shows as keyboard focus. Opening the
	 * panel moves focus to its first item, and a pointer open must not light
	 * it. The focused node is the first on the path, inside a row's switch too.
	 */
	handleFocusIn(domEvent) {
		const item = this.itemFromEvent(domEvent);
		if (!item || domEvent.composedPath()[0]?.matches?.(':focus-visible') !== true) {
			this.keyItem = null;
			return;
		}
		this.keyItem = item;
		this.lightItem(item);
	}
	itemAt(index) {
		const tileCount = this.state.tiles.length;
		if (index < tileCount) {
			return this.state.tiles[index];
		}
		return this.state.items[index - tileCount];
	}
	isWalkable(index) {
		const item = this.itemAt(index);
		return Boolean(item) && item.disabled !== true;
	}
	indexOfItem(item) {
		const inRows = this.isRowItem(item);
		const list = inRows ? this.state.items : this.state.tiles;
		const itemId = item.state.itemId;
		const count = list.length;
		for (let index = 0; index < count; index++) {
			if (this.itemIdOf(list[index]) === itemId) {
				return inRows ? this.state.tiles.length + index : index;
			}
		}
		return -1;
	}
	/*
	 * Down from a tile goes a column down, and from the last tile row into the
	 * rows. Up from a tile goes a column up and stops at the top row. In the
	 * rows both keys step one row and wrap.
	 */
	stepBlock(index, delta) {
		const tileCount = this.state.tiles.length;
		const count = tileCount + this.state.items.length;
		if (index >= tileCount) {
			return wrapEnabledIndex(index, delta, count, this.isWalkable, this);
		}
		const target = index + (delta * this.columnCount());
		if (target < 0) {
			return -1;
		}
		if (target >= tileCount) {
			return wrapEnabledIndex(tileCount - 1, 1, count, this.isWalkable, this);
		}
		if (this.isWalkable(target)) {
			return target;
		}
		return wrapEnabledIndex(target, delta, count, this.isWalkable, this);
	}
	/**
	 * The item an arrow or Home and End moves to. The floor plan packs tiles of
	 * two sizes, so an arrow there walks by where the items sit rather than by
	 * their order.
	 * @param {string} key - The key.
	 * @param {number} index - The walk index of the item the key came from.
	 * @returns {number} The index to focus, or -1 to stay.
	 */
	walkTarget(key, index) {
		const step = ARROW_STEPS.get(key);
		if (step && this.isFloor()) {
			return this.floorStep(index, step[0], step[1]);
		}
		const count = this.state.tiles.length + this.state.items.length;
		switch (key) {
			case 'ArrowRight': {
				return wrapEnabledIndex(index, 1, count, this.isWalkable, this);
			}
			case 'ArrowLeft': {
				return wrapEnabledIndex(index, -1, count, this.isWalkable, this);
			}
			case 'ArrowDown': {
				return this.stepBlock(index, 1);
			}
			case 'ArrowUp': {
				return this.stepBlock(index, -1);
			}
			case 'Home': {
				return wrapEnabledIndex(-1, 1, count, this.isWalkable, this);
			}
			case 'End': {
				return wrapEnabledIndex(0, -1, count, this.isWalkable, this);
			}
			default: {
				return -1;
			}
		}
	}
	/*
	 * The nearest item on the arrow's side (nearestOnSide), over every item a
	 * press can reach. With nothing on that side the focus stays.
	 */
	floorStep(index, stepX, stepY) {
		const from = this.partAt(index)?.controlElement()?.getBoundingClientRect();
		if (!from) {
			return -1;
		}
		const count = this.state.tiles.length + this.state.items.length;
		const rects = [];
		for (let candidate = 0; candidate < count; candidate++) {
			const walkable = candidate !== index && this.isWalkable(candidate);
			rects.push(walkable ? this.partAt(candidate)?.controlElement()?.getBoundingClientRect() ?? null : null);
		}
		return nearestOnSide(from, rects, stepX, stepY);
	}
	findItem(tag, itemId) {
		const items = this.findComponents(tag);
		const count = items.length;
		for (let index = 0; index < count; index++) {
			if (items[index].state.itemId === itemId) {
				return items[index];
			}
		}
		return null;
	}
	// The tile or row component at a walk index: tiles first, then rows.
	partAt(index) {
		const isTile = index < this.state.tiles.length;
		const raw = this.itemAt(index);
		const tag = isTile ? this.constructor.tileTag : this.constructor.rowTag;
		return this.findItem(tag, this.itemIdOf(raw));
	}
	focusIndex(index) {
		this.partAt(index)?.focus();
	}
	handleKey(domEvent) {
		if (domEvent.defaultPrevented || !WALK_KEYS.has(domEvent.key)) {
			return;
		}
		const item = this.itemFromEvent(domEvent);
		if (!item) {
			return;
		}
		const index = this.indexOfItem(item);
		const target = this.walkTarget(domEvent.key, index);
		if (target < 0 || target === index) {
			return;
		}
		domEvent.preventDefault();
		this.focusIndex(target);
	}
	/**
	 * What sits between the heading and the default slot: the toggle tiles,
	 * the switch rows, and the pill that marks the one under the pointer or
	 * the keys. Tiles and rows paint over the pill; a ring paints over them.
	 * The body stays a hidden attribute (keep:measure): playTileIntro and
	 * playTileOutro measure refs.body, and pillGlide.light takes it as its
	 * container.
	 * @returns {HTMLElement} The body.
	 */
	panelBody() {
		return this.htmlElement`
			<div
				#body
				class="control-center-body"
				data-direction="column"
				data-gap="md"
				?hidden=${this.hideBody}
				@pointerover=${this.handlePointerOver}
				@pointerleave=${this.handlePointerLeave}
				@focusin=${this.handleFocusIn}
				@keydown=${this.handleKey}
				@control-center-tile:toggle=${this.handleTileToggle}
				@control-center-row:change=${this.handleRowChange}>
				${this.pillPart}
				${this.tilesPart}
				${this.rowsPart}
			</div>
		`;
	}
	// The glide pill that marks the item under the pointer or the keys; an owner's own body places it too.
	pillPart() {
		return this.htmlElement`
			<span #pill class=${this.pillClass} data-pace="fast" data-hover-variant=${this.state.hoverVariant} aria-hidden="true"></span>
		`;
	}
	// The tile grid is in the DOM only while there are tiles; a center of rows alone keeps no empty grid, and no gap for one.
	tilesPart() {
		if (this.hideTiles()) {
			return '';
		}
		return this.htmlElement`
			<div
				#tiles
				class="control-center-tiles"
				data-grid
				data-columns=${this.tileColumns}
				data-flow=${this.tileFlow}
				data-gap="sm"
				?data-floor=${this.isFloor}
				style=${this.floorStyle}>
				${this.list('tiles', this.constructor.tileClass, {
					rowState: this.tileFlags,
				})}
			</div>
		`;
	}
	// The row list is in the DOM only while there are rows.
	rowsPart() {
		if (this.hideRows()) {
			return '';
		}
		return this.htmlElement`
			<div #rows class="control-center-rows" data-direction="column" data-gap="2xs" ?data-floor=${this.isFloor}>
				${this.list('items', this.constructor.rowClass, {
					rowState: this.rowFlags,
				})}
			</div>
		`;
	}
	// The row list, or null while it is out of the DOM: a part keeps its last ref.
	rowsBox() {
		return this.hideRows() ? null : this.refs.rows;
	}
	// The tile grid, or null while it is out of the DOM.
	tilesBox() {
		return this.hideTiles() ? null : this.refs.tiles;
	}
	isRowItem(item) {
		const rows = this.rowsBox();
		return Boolean(rows) && item.parentNode === rows;
	}
	// The heading is in the DOM only in the framed panel; the floor plan names the dialog by aria alone.
	headerPart() {
		if (this.hideHeader()) {
			return '';
		}
		return this.htmlElement`
			<header class="control-center-header" data-direction="row" data-align="center">
				<span class="control-center-heading">${this.state.heading}</span>
			</header>
		`;
	}
	render() {
		this.html`
			<div class="control-center-root popover-box" #root popover="manual" ?data-open=${this.attrs.open}>
				<ui-backdrop #backdrop .state.open=${this.attrs.open} .state.tone=${this.backdropTone} .state.contained=${true} .state.dismissable=${true}></ui-backdrop>
				<section
					class=${classList('control-center-panel', this.panelGlass)}
					data-direction="column"
					data-gap="md"
					data-placement=${this.state.placement}
					?data-frameless=${this.hideHeader}
					#panel
					role="dialog"
					aria=${this.dialogAria}
					?inert=${() => {
						return !this.attrs.open;
					}}>
					${this.headerPart}
					${this.panelBody()}
					<div #extra class="control-center-extra" data-direction="column" data-gap="md" ?data-floor=${this.isFloor} hidden>
						<slot #extra_slot @slotchange=${this.syncSlotted}></slot>
					</div>
				</section>
			</div>
		`;
	}
}
customElements.define('ui-control-center', UIControlCenter);
