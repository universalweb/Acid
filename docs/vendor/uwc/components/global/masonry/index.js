/**
 * <i0-component name="masonry" tag="ui-masonry" version="1.1.2">
 *
 * NAME: masonry
 * TAG: ui-masonry
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-masonry — Items of uneven height packed into columns, like a
 * pinboard. It packs its slotted children. engine columns (the default)
 * is native CSS multicolumn: items run down a column, then the next,
 * and a child with data-span all breaks across. engine packed is the
 * reading-order packer ui-collection uses: each child goes to the
 * shortest column. A long list still belongs on ui-collection, which
 * mounts only the cards near the view.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-masonry .state.columns=${this.state.columns} .state.gap=${'md'}>
 *   <p>One</p>
 *   <p>Two</p>
 *   <p>Three</p>
 * </ui-masonry>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   columns: 3,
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
import { WebComponent } from 'uwc';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { masonryTracks, packMasonry } from 'uwc/core/layout/masonry.js';
import {
	columnCount, isGapToken, resolveGapValue, resolveMasonryStyle,
} from 'uwc/core/styles/tracks.js';
import { isString } from 'uwc/core/utilities.js';
export class UIMasonry extends WebComponent {
	static url = import.meta.url;
	static styles = {
		masonry: './index.css',
	};
	static state = {
		columns: 3,
		minimumColumnWidth: '',
		gap: '1rem',
		/*
		 * columns: native CSS multicolumn, down each column.
		 * packed: the reading-order packer ui-collection uses. Each child
		 * goes to the shortest column.
		 */
		engine: 'columns',
	};
	packLock = false;
	gapToken() {
		return isGapToken(this.state.gap) ? this.state.gap : '';
	}
	trackStyle() {
		return resolveMasonryStyle(this.state);
	}
	packs() {
		return this.state.engine === 'packed';
	}
	syncHostGap() {
		/*
		 * Host, not the inner wrapper: slotted children inherit from the host
		 * (light tree). A --masonry-gap on the shadow wrapper does not reach
		 * ::slotted margin-block-end.
		 */
		this.style.setProperty('--masonry-gap', resolveGapValue(this.state.gap));
	}
	onDisconnect() {
		this.hostWatch?.disconnect();
		this.childWatch?.disconnect();
		this.hostWatch = null;
		this.childWatch = null;
	}
	onRendered() {
		this.dataset.engine = this.packs() ? 'packed' : 'columns';
		if (!this.packs()) {
			this.clearPacked();
			return;
		}
		this.armPacked();
		this.packSlotted();
	}
	handleSlot() {
		if (!this.packs()) {
			return;
		}
		this.watchChildren();
		this.packSlotted();
	}
	onPackedResize() {
		if (this.packLock || !this.packs()) {
			return;
		}
		this.packSlotted();
	}
	armPacked() {
		this.hostWatch ??= new ResizeWatch(this, 'onPackedResize');
		const surface = this.refs.surface;
		if (surface) {
			this.hostWatch.observe(surface);
		}
		this.watchChildren();
	}
	watchChildren() {
		const slot = this.refs.children;
		if (!slot) {
			return;
		}
		this.childWatch?.disconnect();
		this.childWatch = new ResizeWatch(this, 'onPackedResize');
		const nodes = slot.assignedElements();
		const count = nodes.length;
		for (let index = 0; index < count; index += 1) {
			this.childWatch.observe(nodes[index]);
		}
	}
	/*
	 * How many columns, and how wide. A minimum width shares the box the way
	 * the collection window does. A count divides it evenly.
	 */
	trackShape(containerWidth, gap) {
		const minimum = this.minimumPixels();
		if (minimum > 0) {
			return masonryTracks(containerWidth, minimum, gap);
		}
		const columns = columnCount(this.state.columns);
		const count = columns > 0 ? columns : 3;
		const space = gap > 0 ? gap : 0;
		const width = count > 1 ? (containerWidth - (space * (count - 1))) / count : containerWidth;
		return {
			count,
			width: width > 0 ? width : 0,
		};
	}
	minimumPixels() {
		const text = isString(this.state.minimumColumnWidth) ? this.state.minimumColumnWidth.trim() : '';
		if (!text) {
			return 0;
		}
		return this.pixelsOf(text);
	}
	readGap() {
		const specified = resolveGapValue(this.state.gap);
		if (specified.endsWith('px')) {
			return parseFloat(specified) || 0;
		}
		return this.pixelsOf(specified);
	}
	pixelsOf(value) {
		const surface = this.refs.surface;
		if (!surface || !value) {
			return 0;
		}
		const probe = surface.ownerDocument.createElement('div');
		probe.style.position = 'absolute';
		probe.style.visibility = 'hidden';
		probe.style.inlineSize = value;
		surface.append(probe);
		const width = probe.offsetWidth;
		probe.remove();
		return width > 0 ? width : 0;
	}
	clearPacked() {
		this.hostWatch?.disconnect();
		this.childWatch?.disconnect();
		const surface = this.refs.surface;
		if (surface) {
			surface.style.minBlockSize = '';
		}
		const slot = this.refs.children;
		if (!slot) {
			return;
		}
		const nodes = slot.assignedElements();
		const count = nodes.length;
		for (let index = 0; index < count; index += 1) {
			const style = nodes[index].style;
			style.position = '';
			style.inlineSize = '';
			style.insetBlockStart = '';
			style.insetInlineStart = '';
		}
	}
	/*
	 * Place every slotted child with the collection packer. Widths are
	 * written before heights are read, so a child out of flow is measured
	 * at its column width.
	 */
	packSlotted() {
		if (!this.packs() || this.packLock) {
			return;
		}
		const surface = this.refs.surface;
		const slot = this.refs.children;
		if (!surface || !slot) {
			return;
		}
		const nodes = slot.assignedElements();
		const count = nodes.length;
		if (count === 0) {
			surface.style.minBlockSize = '';
			return;
		}
		this.packLock = true;
		const containerWidth = surface.clientWidth;
		const gap = this.readGap();
		const shape = this.trackShape(containerWidth, gap);
		const inlineSize = `${shape.width}px`;
		for (let index = 0; index < count; index += 1) {
			const style = nodes[index].style;
			style.position = 'absolute';
			style.inlineSize = inlineSize;
		}
		const heights = new Array(count);
		for (let index = 0; index < count; index += 1) {
			const height = nodes[index].offsetHeight;
			heights[index] = height > 0 ? height : 0;
		}
		const packing = packMasonry(heights, shape.count, gap);
		const stride = shape.width + gap;
		for (let index = 0; index < count; index += 1) {
			const style = nodes[index].style;
			style.insetBlockStart = `${packing.tops[index]}px`;
			style.insetInlineStart = `${packing.columns[index] * stride}px`;
		}
		surface.style.minBlockSize = packing.totalHeight > 0 ? `${packing.totalHeight}px` : '';
		this.packLock = false;
	}
	render() {
		this.syncHostGap();
		this.dataset.engine = this.packs() ? 'packed' : 'columns';
		this.html`
			<div
				data-masonry
				?data-packed=${this.packs}
				data-gap=${this.gapToken}
				style=${this.trackStyle}
				#surface>
				<slot #children @slotchange=${this.handleSlot}></slot>
			</div>
		`;
	}
}
customElements.define('ui-masonry', UIMasonry);
