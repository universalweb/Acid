/**
 * <i0-component name="section" tag="ui-section" version="1.2.1">
 *
 * NAME: section
 * TAG: ui-section
 * VERSION: 1.2.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A band that runs the width its parent gives it. The content sits in a
 * measured column, or fills the band. A nested section is a column.
 * Side by side, that column sits in a parent section, and
 * data-structure on the parent splits the columns. There is no
 * horizontal key.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-section .state.tone=${'panel'} .state.contentWidth=${'measure'}>
 *   <ui-text .state.variant=${'heading'}>North plant</ui-text>
 * </ui-section>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // contentWidth full drops the gutter. height full fills the parent.
 * static state = {
 *   contentWidth: 'measure',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { ResizeWatch, separatorKey } from 'uwc';
import { UISurface } from 'uwc/surface/index.js';
// The smallest and the largest size a key press asks for. The sheet clamps both to the section's bounds.
const SIZE_FLOOR = 1;
const SIZE_CEILING = 100000;
/*
	A resized column's width between its bounds. The page sets the bounds as
	lengths. The defaults keep the smaller of 12rem and a quarter of the row
	for the column, and the same for the rest of its row.
*/
const COLUMN_SIZE = 'clamp(var(--section-size-min, min(12rem, 25%)), var(--section-size), var(--section-size-max, calc(100% - min(12rem, 25%))))';
/**
 * A band of a page. A page is a stack of sections with no space between
 * them: each pads inside itself, so its background runs into the next one.
 * A section inside another section is a column. The frame is ui-surface's,
 * so tone, border, edge and the layout attributes on the host work as they
 * do on a surface, but none of a panel's paint is on until a key asks for it.
 * The user can resize a section by dragging a handle on its edge: a column
 * from the edge resize names, or the content of a band from both its edges.
 * @tag ui-section
 */
export class UISection extends UISurface {
	static url = import.meta.url;
	static styles = {
		section: './index.css',
	};
	static state = {
		tone: 'transparent',
		radius: 'none',
		// auto pads a band at the top level, nothing in a nested section, and md in a nested one that paints.
		padding: 'auto',
		// auto holds the content to --section-measure at the top level and fills a nested section. measure forces the measure,
		// fill drops it and keeps the padding, and full runs the content edge to edge, with no inline padding.
		contentWidth: 'auto',
		// Where the content sits once the measure is narrower than the band: start | center | end.
		contentAlign: 'center',
		// auto is as tall as the content. full is at least as tall as what holds it, which needs a height of its own.
		// screen is at least --section-screen tall, the content centred down it.
		height: 'auto',
		// The edge the user drags: start or end resizes a column from that edge, content resizes the content's measure from both. '' is none.
		resize: '',
		// The size the user dragged to, in px: the column's width, or the content's measure. 0 keeps the section's own size.
		size: 0,
		// The handles' aria-valuenow: the size as a share of the row, or of the band, from 0 to 100.
		sizeShare: 0,
	};
	// The handles' drag, the watch on the host's size, and the drag's terms while one runs (see measureResize).
	resizeDrag = null;
	hostWatch = null;
	resizeStart = null;
	// Whether the inline size and the column's inline bounds are the section's own, so an author's inline width is never removed.
	inlineSize = false;
	inlineColumn = false;
	onConnect() {
		super.onConnect();
		this.observe([
			'contentWidth',
			'contentAlign',
			'height',
			'resize',
		], this.syncHost, {
			immediate: true,
		});
		this.observe(['resize'], this.syncResize, {
			immediate: true,
		});
		this.observe([
			'resize',
			'size',
		], this.applySize, {
			immediate: true,
		});
	}
	onDisconnect() {
		// The drag was filed in gestureUnsubs, which the disconnect has torn down.
		this.resizeDrag = null;
		this.resizeStart = null;
		this.hostWatch?.disconnect();
	}
	// The frame is the surface's own, so the band's keys ride on the host for the sheet.
	syncHost() {
		this.dataset.sectionWidth = this.state.contentWidth;
		this.dataset.sectionAlign = this.state.contentAlign;
		this.dataset.sectionHeight = this.state.height;
		this.dataset.sectionResize = this.state.resize;
	}
	syncResize() {
		if (this.state.resize === '') {
			this.hostWatch?.disconnect();
			this.toggleAttribute('data-section-stacked', false);
		} else {
			this.resizeDrag ??= this.separatorDrag(this, {
				onStart: this.beginResize,
				onMove: this.moveResize,
				onEnd: this.endResize,
			});
			this.hostWatch ??= new ResizeWatch(this, 'onHostResize');
			this.hostWatch.observe(this);
		}
	}
	/*
		The size rides inline on the host. The tree around a column sizes it
		(a structure's share, a data-basis) and only an inline style outranks
		that. Its max gives way to the structure's basis, so a resized column
		still stacks with the others when its row is narrow. The content's size
		is the measure, which the sheet reads from --section-size.
	*/
	applySize() {
		const size = this.state.size;
		const sized = this.state.resize !== '' && Number.isFinite(size) && size > 0;
		const column = sized && this.state.resize !== 'content';
		this.toggleAttribute('data-section-sized', sized);
		if (sized) {
			this.style.setProperty('--section-size', `${size}px`);
		} else if (this.inlineSize) {
			this.style.removeProperty('--section-size');
		}
		if (column) {
			this.style.setProperty('min-inline-size', `min(${COLUMN_SIZE}, 100%)`);
			this.style.setProperty('max-inline-size', `max(${COLUMN_SIZE}, var(--structure-basis, 0px))`);
		} else if (this.inlineColumn) {
			this.style.removeProperty('min-inline-size');
			this.style.removeProperty('max-inline-size');
		}
		this.inlineSize = sized;
		this.inlineColumn = column;
	}
	/**
	 * The resize handles: two separators on the frame's edges, the ones resize
	 * does not use hidden.
	 * @returns {HTMLElement|string} The handles, or an empty string.
	 */
	frameControls() {
		if (this.state.resize === '') {
			return '';
		}
		return this.htmlElement`
			<div class="section-handles">
				<div class="section-handle" part="handle" role="separator" tabindex="0" data-edge="start"
					aria-orientation="vertical"
					aria-label=${this.handleLabel}
					aria-valuenow=${this.state.sizeShare}
					?hidden=${this.startHandleHidden}
					@keydown=${this.handleResizeKey}
					@dblclick=${this.handleResizeReset}></div>
				<div class="section-handle" part="handle" role="separator" tabindex="0" data-edge="end"
					aria-orientation="vertical"
					aria-label=${this.handleLabel}
					aria-valuenow=${this.state.sizeShare}
					?hidden=${this.endHandleHidden}
					@keydown=${this.handleResizeKey}
					@dblclick=${this.handleResizeReset}></div>
			</div>
		`;
	}
	handleLabel() {
		return this.state.resize === 'content' ? 'Content width' : 'Column width';
	}
	// A column resizes from the one edge it names. The content resizes from both, but not from the edge its alignment pins.
	startHandleHidden() {
		if (this.state.resize === 'content') {
			return this.state.contentAlign === 'start';
		}
		return this.state.resize !== 'start';
	}
	endHandleHidden() {
		if (this.state.resize === 'content') {
			return this.state.contentAlign === 'end';
		}
		return this.state.resize !== 'end';
	}
	// The content box's width: the frame less the padding that holds the content to its measure.
	contentSize() {
		const frame = this.refs.frame;
		const style = globalThis.getComputedStyle(frame);
		return frame.clientWidth - Number.parseFloat(style.paddingInlineStart) - Number.parseFloat(style.paddingInlineEnd);
	}
	currentSize() {
		if (this.state.resize === 'content') {
			return this.contentSize();
		}
		return this.offsetWidth;
	}
	// What the size is a share of: the band for the content, the row for a column.
	resizeTrack() {
		if (this.state.resize === 'content') {
			return this.refs.frame.clientWidth;
		}
		return this.parentElement?.clientWidth || this.offsetWidth;
	}
	/*
		The drag's terms, read once as it begins: the size, the track, and how
		far the size moves for each px the edge travels toward the inline end.
		A column's edge carries its width with it. The content's edge carries
		its side's share of the room the measure leaves, so a centred content
		box grows by twice the travel.
	*/
	measureResize(handle) {
		const direction = handle.dataset.edge === 'end' ? 1 : -1;
		let factor = direction;
		if (this.state.resize === 'content') {
			const lead = Number.parseFloat(globalThis.getComputedStyle(this.refs.frame).getPropertyValue('--section-lead')) || 0;
			const share = direction === 1 ? 1 - lead : lead;
			factor = share > 0 ? direction / share : 0;
		}
		return {
			size: this.currentSize(),
			track: this.resizeTrack(),
			factor,
		};
	}
	beginResize(handle) {
		this.resizeStart = this.measureResize(handle);
		this.toggleAttribute('data-section-resizing', true);
	}
	moveResize(handle, travel) {
		const start = this.resizeStart;
		if (start !== null) {
			this.state.size = Math.max(SIZE_FLOOR, Math.round(start.size + (travel * start.factor)));
		}
	}
	endResize() {
		this.resizeStart = null;
		this.toggleAttribute('data-section-resizing', false);
		this.commitSize();
	}
	// The sheet clamps the size to its bounds, so the size that lands is measured and kept, and the page hears it.
	commitSize() {
		this.applySize();
		this.state.size = Math.round(this.currentSize());
		this.syncShare();
		this.emit('section:change', {
			size: this.state.size,
		});
	}
	// An arrow moves the handle by a share of the track, as a drag would. Home and End ask for a size past either bound, and the sheet stops it there.
	handleResizeKey(domEvent) {
		const intent = separatorKey(domEvent, 'x');
		if (intent === null) {
			return;
		}
		domEvent.preventDefault();
		const start = this.measureResize(domEvent.currentTarget);
		let size = start.size + (intent.delta * start.track * start.factor);
		if (intent.to === 'min') {
			size = SIZE_FLOOR;
		} else if (intent.to === 'max') {
			size = SIZE_CEILING;
		}
		this.state.size = Math.max(SIZE_FLOOR, Math.round(size));
		this.commitSize();
	}
	// A double click gives the size back: the column's own width, or the page's measure.
	handleResizeReset() {
		if (this.state.size === 0) {
			return;
		}
		this.state.size = 0;
		this.applySize();
		this.syncShare();
		this.emit('section:change', {
			size: 0,
		});
	}
	onHostResize() {
		this.syncStacked();
		this.syncShare();
	}
	// A column alone on its line has nothing beside it to take room from, so its handles go until its row is a row again.
	syncStacked() {
		this.toggleAttribute('data-section-stacked', this.state.resize !== 'content' && this.isStacked());
	}
	isStacked() {
		const siblings = this.parentElement?.children;
		if (!siblings) {
			return false;
		}
		const box = this.getBoundingClientRect();
		const siblingCount = siblings.length;
		let laidOut = 0;
		for (let index = 0; index < siblingCount; index++) {
			const sibling = siblings[index];
			const rect = sibling === this ? null : sibling.getBoundingClientRect();
			if (rect !== null && (rect.width > 0 || rect.height > 0)) {
				laidOut += 1;
				if (rect.top < box.bottom && rect.bottom > box.top) {
					return false;
				}
			}
		}
		return laidOut > 0;
	}
	syncShare() {
		if (this.state.resize === '' || !this.refs.frame) {
			return;
		}
		const track = this.resizeTrack();
		this.state.sizeShare = track > 0 ? Math.round((this.currentSize() / track) * 100) : 0;
	}
}
customElements.define('ui-section', UISection);
