/**
 * <i0-component name="image-list" tag="ui-image-list" version="2.2.0">
 *
 * NAME: image-list
 * TAG: ui-image-list
 * VERSION: 2.2.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A set of pictures laid as a grid, an edge-to-edge mosaic, or a
 * masonry of each picture's own shape. A picture zooms in a frame that
 * stays put, its caption is a glass band, and it fades in over a
 * skeleton. A press picks a picture, opens it, or follows its link. The
 * list joins a form only while selection is single or multiple,
 * submitting value or one entry per values item, and selection none
 * submits nothing.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-image-list
 *   .state.items=${this.state.pictures}></ui-image-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   pictures: [
 *     {
 *       id: 'robot',
 *       src: '/images/robot-frien.jpg',
 *       alt: 'A small white robot in a blue UWC cape',
 *       caption: 'Robot friend',
 *     },
 *     {
 *       id: 'coin',
 *       src: '/images/mino-viat-gundum.jpg',
 *       alt: 'Mino the cat in mech armour',
 *       caption: 'Mino holds a coin',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * image-list:select { index:number, item:object }
 * image-list:change { value:string, values:string[] }
 * image-list:open { index:number, item:object }
 * image-list:close { index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-image-cell
 * ui-grid
 * ui-collection
 * ui-media-lightbox
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { FormControl, isTrue } from 'uwc';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { outerCorners } from 'uwc/core/layout/gridPack.js';
import { isArray } from 'uwc/core/utilities.js';
import { UIImageCell } from 'uwc/image-cell/index.js';
const LAYOUTS = new Set([
	'grid',
	'mosaic',
	'masonry',
]);
const SELECTIONS = new Set([
	'none',
	'single',
	'multiple',
]);
const RADII = new Set([
	'none',
	'sm',
	'md',
	'lg',
]);
const FITS = new Set([
	'cover',
	'contain',
]);
function itemId(item) {
	return item?.id ?? item?.src ?? '';
}
/*
 * A masonry cell's height before it mounts: the column width at the picture's
 * own ratio. Without a width and height the cell is a square until it loads.
 */
function pictureHeight(item, columnWidth) {
	if (item?.width > 0 && item?.height > 0) {
		return (columnWidth * item.height) / item.width;
	}
	return columnWidth;
}
// One cell's corner names as the space-separated list its outerCorners takes.
function joinCorners(corners) {
	return corners.join(' ');
}
// A filter callback: keeps every value but the one passed as thisArg.
function notThisValue(value) {
	return value !== this;
}
export class UIImageList extends FormControl {
	static url = import.meta.url;
	static styles = {
		imageList: './index.css',
	};
	static state = {
		items: [],
		/*
		 * grid: cells apart, each with its own corners. mosaic: the cells meet edge
		 * to edge as one sheet with no lines between them, and only the sheet's
		 * outer corners round, so a last row that ends short steps down on soft
		 * corners. masonry: each picture keeps its own shape and goes to the
		 * shortest column, so no space is left between them; ui-collection lays
		 * the columns and mounts only the pictures near the view.
		 */
		layout: 'grid',
		// As many columns as fit, none narrower than this.
		minimumColumnWidth: '10rem',
		// A count above 0 fixes the columns and wins over the minimum. Masonry reads only the minimum.
		columns: 0,
		// Masonry: a CSS length that bounds the list, so the pictures scroll inside it. null grows with them, and the page scrolls.
		maxHeight: null,
		// A gap token: none, 2xs, xs, sm, md, base, lg or xl.
		gap: 'sm',
		aspect: '1 / 1',
		fit: 'cover',
		radius: 'md',
		// none | single | multiple. A press picks the cell instead of opening it.
		selection: 'none',
		// The picked item's id under single selection, and the picked ids under multiple.
		value: '',
		values: [],
		// A press opens the pictures in ui-media-lightbox, at the one pressed.
		lightbox: false,
		// A host that opens its own dialog on image-list:select (ui-gallery) sets this, so a press announces it.
		opensDialog: false,
		open: false,
		activeIndex: 0,
		aria: {},
	};
	// Each listed cell's corners on the sheet's edge, in item order, while the layout is mosaic.
	sheetCorners = [];
	onConnect() {
		super.onConnect();
		this.observe([
			'selection',
			'value',
			'values',
			'lightbox',
			'opensDialog',
			'layout',
		], this.syncCellFlags);
		this.observe([
			'items',
			'layout',
			'columns',
			'minimumColumnWidth',
		], this.queueSheetCorners);
		this.observe([
			'values',
			'selection',
		], this.syncFormControl);
	}
	onDisconnect() {
		super.onDisconnect();
		this.sizeWatch?.disconnect();
	}
	/**
	 * A list with no selection submits nothing.
	 * @returns {boolean} Whether this list publishes.
	 */
	isFormControl() {
		const mode = this.selectionMode();
		return (mode === 'single' || mode === 'multiple') && super.isFormControl();
	}
	/**
	 * Single returns the item id. Multiple returns the id array.
	 * @returns {*|Array} The model.
	 */
	readValue() {
		if (this.selectionMode() === 'multiple') {
			const values = this.state.values;
			return isArray(values) ? values : [];
		}
		return this.state.value;
	}
	/**
	 * Silent. A press still emits through handleSelect.
	 * @param {*} next - The next model.
	 * @returns {void}
	 */
	writeValue(next) {
		if (this.selectionMode() === 'multiple') {
			this.state.values = isArray(next) ? next.slice() : [];
			return;
		}
		if (next === null || next === undefined) {
			this.state.value = '';
			return;
		}
		this.state.value = next;
	}
	/**
	 * The selected cell's button, or the first cell's when none is selected.
	 * @returns {HTMLButtonElement|null} The button a bubble can focus.
	 */
	validityAnchor() {
		const cells = this.findComponents('ui-image-cell');
		const count = cells.length;
		if (count === 0) {
			return null;
		}
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.state?.selected === true) {
				return cell.refs?.button ?? cells[0].refs?.button ?? null;
			}
		}
		return cells[0].refs?.button ?? null;
	}
	// A new width can change the column count, and with it the sheet's corners.
	onMount() {
		this.sizeWatch ??= new ResizeWatch(this, 'syncSheetCorners');
		this.sizeWatch.observe(this);
	}
	layoutMode() {
		const layout = String(this.state.layout || 'grid');
		return LAYOUTS.has(layout) ? layout : 'grid';
	}
	// The rows land in the frame after the write, so the corners are read then.
	async queueSheetCorners() {
		await this.nextFrame();
		this.syncSheetCorners();
	}
	/*
	 * The columns are the cells that share the first cell's top. Every cell is
	 * one track by one row, laid in reading order, so core outerCorners names
	 * the corners each one holds on the sheet's edge.
	 */
	syncSheetCorners() {
		const rows = this.layoutMode() === 'mosaic' ? this.list('items')?.rows() ?? [] : [];
		const count = rows.length;
		let names = [];
		if (count > 0) {
			const firstTop = rows[0].offsetTop;
			let columns = 1;
			while (columns < count && rows[columns].offsetTop === firstTop) {
				columns += 1;
			}
			const placements = new Array(count);
			for (let index = 0; index < count; index += 1) {
				placements[index] = {
					column: index % columns,
					row: Math.floor(index / columns),
					columns: 1,
					rows: 1,
				};
			}
			names = outerCorners(placements, Math.ceil(count / columns)).map(joinCorners);
		}
		if (names.join('|') === this.sheetCorners.join('|')) {
			return;
		}
		this.sheetCorners = names;
		this.syncCellFlags();
	}
	// Each cell reads its flags at its own render. A change to the owner's keys reaches the mounted cells here, in either the grid or the collection.
	syncCellFlags() {
		this.list('items')?.reapplyRowState();
		this.refs.collection?.reapplyRows();
	}
	selectionMode() {
		const mode = String(this.state.selection || 'none');
		return SELECTIONS.has(mode) ? mode : 'none';
	}
	pickedIds() {
		const mode = this.selectionMode();
		if (mode === 'single') {
			return this.state.value ? [this.state.value] : [];
		}
		if (mode === 'multiple') {
			return this.state.values ?? [];
		}
		return [];
	}
	isPicked(item) {
		return this.pickedIds().includes(itemId(item));
	}
	/**
	 * The flags each cell takes from the list. The list merges them into the cell's state.
	 * @param {object} item - The source item. Not written.
	 * @param {number} index - The source index.
	 * @returns {{index: number, selectable: boolean, selected: boolean, opensDialog: boolean, outerCorners: string, artEdge: boolean}} The cell's flags.
	 */
	cellFlags(item, index) {
		const selectable = this.selectionMode() !== 'none';
		const mosaic = this.layoutMode() === 'mosaic';
		return {
			index,
			selectable,
			selected: selectable && this.isPicked(item),
			opensDialog: isTrue(this.state.lightbox) || isTrue(this.state.opensDialog),
			outerCorners: mosaic ? this.sheetCorners[index] ?? '' : '',
			artEdge: !mosaic,
			naturalAspect: this.layoutMode() === 'masonry',
		};
	}
	itemKey(item, index) {
		return item.id ?? item.src ?? index;
	}
	handleSelect(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const index = Number(domEvent.detail?.data?.index);
		const item = this.state.items[index];
		if (!item) {
			return;
		}
		this.emit('image-list:select', {
			index,
			item,
		});
		switch (this.selectionMode()) {
			case 'single': {
				this.pickSingle(item);
				break;
			}
			case 'multiple': {
				this.pickMultiple(item);
				break;
			}
			default: {
				this.show(index);
				break;
			}
		}
	}
	// A press picks the one item, and a press on the picked one lets it go.
	pickSingle(item) {
		const id = itemId(item);
		this.state.value = this.state.value === id ? '' : id;
		this.emit('image-list:change', {
			value: this.state.value,
		});
	}
	// A press adds the item to the picks, or takes it out.
	pickMultiple(item) {
		const id = itemId(item);
		const values = this.state.values ?? [];
		this.state.values = values.includes(id) ? values.filter(notThisValue, id) : [
			...values,
			id,
		];
		this.emit('image-list:change', {
			values: this.state.values,
		});
	}
	/**
	 * Opens the lightbox at one picture. Does nothing while the lightbox is off.
	 * @param {number} index - The picture's place in items.
	 * @returns {void} Nothing.
	 */
	show(index) {
		const item = this.state.items[index];
		if (!isTrue(this.state.lightbox) || !item) {
			return;
		}
		this.assignState({
			activeIndex: index,
			open: true,
		});
		this.refs.lightbox?.show(index);
		this.emit('image-list:open', {
			index,
			item,
		});
	}
	/**
	 * Closes the lightbox.
	 * @returns {void} Nothing.
	 */
	hide() {
		this.refs.lightbox?.hide();
	}
	handleLightboxClose() {
		if (!isTrue(this.state.open)) {
			return;
		}
		this.state.open = false;
		this.emit('image-list:close', {
			index: this.state.activeIndex,
		});
	}
	handleLightboxChange(domEvent) {
		const index = Number(domEvent.detail?.data?.index);
		if (Number.isFinite(index)) {
			this.state.activeIndex = index;
		}
	}
	// A fixed count leaves the minimum out, so the count wins.
	trackMinimum() {
		return Number(this.state.columns) > 0 ? '' : this.state.minimumColumnWidth;
	}
	// A mosaic's cells meet, so it has no gap.
	gapToken() {
		return this.layoutMode() === 'mosaic' ? 'none' : this.state.gap;
	}
	radiusToken() {
		const radius = String(this.state.radius || 'md');
		return RADII.has(radius) ? radius : 'md';
	}
	gridStyle() {
		const fit = FITS.has(this.state.fit) ? this.state.fit : 'cover';
		const checkRest = this.pickedIds().length > 0 ? 1 : 0;
		return `--image-cell-aspect: ${this.state.aspect}; --image-cell-fit: ${fit}; --image-cell-check-rest: ${checkRest}; --collection-column: ${this.state.minimumColumnWidth};`;
	}
	// The collection calls this with an item and its column width, so the computed hands over the function itself.
	pictureEstimate() {
		return pictureHeight;
	}
	gridPart() {
		if (this.layoutMode() === 'masonry') {
			return '';
		}
		return this.htmlElement`
			<ui-grid
				class="image-list"
				role="list"
				aria=${this.state.aria}
				data-layout=${this.layoutMode}
				data-radius=${this.radiusToken}
				?data-disabled=${this.controlDisabled}
				style=${this.gridStyle}
				.state.minimumColumnWidth=${this.trackMinimum}
				.state.columns=${this.state.columns}
				.state.gap=${this.gapToken}
				@image-cell:select=${this.handleSelect}>
				${this.list('items', UIImageCell, {
					keyFn: this.itemKey,
					rowState: this.cellFlags,
					motion: true,
				})}
				<slot></slot>
			</ui-grid>
		`;
	}
	/*
	 * Masonry rides ui-collection: it packs the cells in columns, mounts only the
	 * ones near the view, and scrolls them in the page or inside maxHeight. The
	 * cells are this list's own, with this list's flags (cellFlags, by name).
	 * The gap token lands on the host through the layout vocabulary, which
	 * mirrors it onto --layout-gap for the collection's columns.
	 */
	masonryPart() {
		if (this.layoutMode() !== 'masonry') {
			return '';
		}
		return this.htmlElement`
			<ui-collection
				#collection
				class="image-list"
				role="list"
				aria=${this.state.aria}
				data-layout="masonry"
				data-radius=${this.radiusToken}
				?data-disabled=${this.controlDisabled}
				data-gap=${this.state.gap}
				style=${this.gridStyle}
				.state.layout=${'masonry'}
				.state.items=${this.state.items}
				.state.renderRow=${UIImageCell}
				.state.rowFlags=${'cellFlags'}
				.state.estimateHeight=${this.pictureEstimate}
				.state.tableMaxHeight=${this.state.maxHeight}
				.state.showBar=${false}
				@image-cell:select=${this.handleSelect}></ui-collection>
		`;
	}
	lightboxPart() {
		if (!isTrue(this.state.lightbox)) {
			return '';
		}
		return this.htmlElement`
			<ui-media-lightbox
				#lightbox
				.state.items=${this.state.items}
				.state.activeIndex=${this.state.activeIndex}
				@media-lightbox:close=${this.handleLightboxClose}
				@media-lightbox:change=${this.handleLightboxChange}></ui-media-lightbox>
		`;
	}
	render() {
		this.html`
			${this.gridPart}
			${this.masonryPart}
			${this.lightboxPart}
		`;
	}
}
customElements.define('ui-image-list', UIImageList);
