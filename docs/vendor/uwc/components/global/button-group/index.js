/**
 * <i0-component name="button-group" tag="ui-button-group" version="2.0.5">
 *
 * NAME: button-group
 * TAG: ui-button-group
 * VERSION: 2.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-button-group — visually attaches buttons into one segmented
 * control (shared edges, squared inner corners, inset hairline seams).
 * items renders the rows and hides the default slot. An entry with icon
 * and no face text is a ui-icon-button. Any other entry is a ui-button,
 * including an icon-only face (leadicon, no text). variant, tone, size,
 * fill, iconSize, and hoverVariant on the group fill a row that omits
 * that key. hoverVariant defaults to empty. radius is square, rounded,
 * or circle and sets the end caps. Empty is rounded. circle: true is
 * circle. A row that sets radius or circle keeps it. Size is xs, sm,
 * md, or lg, the same steps as ui-button. fill inset grows a core on an
 * icon row. iconSize overrides the glyph only. An empty items list
 * shows slotted buttons. Do not mix both. Presentation only — no
 * selection state (that is ui-toggle-group). A row click emits
 * button-group:click { index, value } when that row emits button:click
 * or icon-button:click. Disabled and loading rows stay silent.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-button-group>
 *     <ui-button>Day</ui-button>
 *     <ui-button>Week</ui-button>
 *   </ui-button-group>
 *   <ui-button-group .state.variant=${'solid'} .state.tone=${'primary'} .state.items=${[
 *     { text: 'Day', value: 'day' },
 *     { icon: 'settings', tooltip: 'Settings', value: 'settings' },
 *   ]}></ui-button-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIButtonGroup } from './index.js';
 *   const host = new UIButtonGroup({
 *     variant: 'solid',
 *     tone: 'primary',
 *     items: [
 *       { text: 'Day', value: 'day' },
 *       { icon: 'settings', tooltip: 'Settings', value: 'settings' },
 *     ],
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * button-group:click { index:number, value:any }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { composeAria, WebComponent } from 'uwc';
import { buttonRadius, UIButton } from 'uwc/button/index.js';
import { isString } from 'uwc/core/utilities.js';
import { IconButtonBase } from 'uwc/icon-button/index.js';
const GROUP_STYLE_KEYS = [
	'variant',
	'tone',
	'size',
	'fill',
	'iconSize',
	'hoverVariant',
];
const CLUSTER_KEYS = [
	'items',
	'variant',
	'fill',
];
const EDGE_KEYS = [
	'edge',
	'orientation',
];
const PAINT_KEYS = [
	...GROUP_STYLE_KEYS,
	'radius',
	'circle',
];
const EDGES = new Set([
	'bottom',
	'bottom-start',
	'bottom-end',
]);
/* A slotted row is a ui-button host (state) or a bare framework button
   (data-variant). */
function rowNodeVariant(node) {
	return node?.dataset?.variant || node?.state?.variant || '';
}
function rowNodeFill(node) {
	return node?.dataset?.fill || node?.state?.fill || '';
}
function isLinkVariant(variant) {
	return variant === 'link';
}
export class UIButtonGroup extends WebComponent {
	static url = import.meta.url;
	static styles = {
		buttonGroup: './index.css',
	};
	static state = {
		orientation: 'horizontal',
		/*
		 * One row per entry, plus an optional value for the click payload.
		 * A non-empty list replaces the default slot. An entry with `icon`
		 * and no face text is a ui-icon-button. Anything else is a ui-button,
		 * including an icon-only face (`leadicon`, no text).
		 */
		items: [],
		/*
		 * Group paint. Applied to a row that does not set the same key, so
		 * one solid/outline/ghost choice covers the cluster. Empty leaves
		 * each row on its own component default.
		 */
		variant: '',
		tone: '',
		size: '',
		/*
		 * Cluster corner. square is 0, rounded is a slight cap, circle is
		 * a pill. Empty is rounded. circle: true is circle. A row that
		 * sets radius or circle keeps its own.
		 */
		radius: '',
		circle: false,
		/* Icon-only core. Empty is a normal fill. Forwarded like size. */
		fill: '',
		/* wash or iris for every row that does not set its own. Empty leaves each row's own. */
		hoverVariant: '',
		/* Glyph step. Empty lets the glyph follow the button size. */
		iconSize: '',
		/*
		 * Built into an edge of the container. bottom spans the bottom edge
		 * and the rows share its width. bottom-end and bottom-start keep each
		 * row's width in that corner. Horizontal only. Empty stands alone.
		 */
		edge: '',
		// Screen-reader attributes on the group. aria.label names it.
		aria: {},
		/*
		 * Read from the rows, not set by a host. One outline row draws the
		 * cluster ring. One inset row keeps every row's own border, the ring
		 * an inset face is drawn in. A cluster of links spaces its rows and
		 * shows each seam as a separator in that space.
		 */
		outlineCluster: false,
		insetCluster: false,
		linkCluster: false,
	};
	// The cluster's data-radius. End caps read it; inner joins stay square.
	radiusValue() {
		return buttonRadius(this.state);
	}
	groupDirection() {
		if (this.state.orientation === 'vertical') {
			return 'column';
		}
		return 'row';
	}
	// A vertical stack has no bottom row to build into an edge.
	edgeValue() {
		if (this.state.orientation === 'vertical' || !EDGES.has(this.state.edge)) {
			return '';
		}
		return this.state.edge;
	}
	// The cluster sizes to its rows, except across a whole edge, where it spans it.
	inlineCluster() {
		return this.edgeValue() !== 'bottom';
	}
	/*
	 * The host reads the edge: a cluster built into an edge is a block as
	 * wide as its container, so a corner cluster can sit at either end.
	 */
	syncEdge() {
		this.dataset.edge = this.edgeValue();
	}
	// Group paint written after the rows exist reaches them as well.
	syncRowPaint() {
		this.list('items')?.reapplyRowState();
	}
	hasItems() {
		return Array.isArray(this.state.items) && this.state.items.length > 0;
	}
	/* The slot stays a hidden attribute (keep:slot): the part is the default slot, and syncCluster reads refs.slot for slotted rows when items empties. */
	hideSlot() {
		return this.hasItems();
	}
	// key names a row when values can repeat. Otherwise the value does, then the position.
	itemKey(item, index) {
		if (item && Object.hasOwn(item, 'key')) {
			return item.key;
		}
		if (item && Object.hasOwn(item, 'value') && item.value !== '') {
			return item.value;
		}
		return index;
	}
	/**
	 * The group has no default name. An author aria.label names it.
	 * @returns {object} Normalized aria suffix map.
	 */
	groupAria() {
		return composeAria({}, this.state.aria, null);
	}
	/*
	 * `icon` with no face words is the icon-button component. A ui-button
	 * that is merely icon-only keeps `leadicon` and stays a ui-button, so
	 * both styles can sit in one cluster.
	 */
	iconOnlyItem(item) {
		if (!isString(item?.icon) || item.icon === '') {
			return false;
		}
		if (isString(item.text) && item.text !== '') {
			return false;
		}
		if (isString(item.leadicon) && item.leadicon !== '') {
			return false;
		}
		if (isString(item.trailicon) && item.trailicon !== '') {
			return false;
		}
		return true;
	}
	rowClass(item) {
		if (this.iconOnlyItem(item)) {
			return IconButtonBase;
		}
		return UIButton;
	}
	renderRow(item) {
		const Row = this.rowClass(item);
		if (Row === IconButtonBase) {
			return new IconButtonBase(item);
		}
		return new UIButton(item);
	}
	/*
	 * Group paint fills a row that left the key off. A row that sets
	 * the key keeps it, including an explicit empty string. radius is
	 * always stamped unless the row sets radius or circle, because an
	 * empty group radius still means rounded.
	 */
	rowFlags(item) {
		const flags = {};
		const count = GROUP_STYLE_KEYS.length;
		for (let index = 0; index < count; index += 1) {
			const key = GROUP_STYLE_KEYS[index];
			const groupValue = this.state[key];
			if (groupValue === '') {
				continue;
			}
			if (item && Object.hasOwn(item, key)) {
				continue;
			}
			flags[key] = groupValue;
		}
		const ownsRadius = Boolean(item) && (Object.hasOwn(item, 'radius') || item.circle === true);
		if (!ownsRadius) {
			flags.radius = this.radiusValue();
		}
		if (Object.keys(flags).length === 0) {
			return null;
		}
		return flags;
	}
	/*
	 * Index among the generated rows. The slot stays a sibling, so
	 * element order is not the item index, and a mixed cluster is not
	 * one tag.
	 */
	buttonIndex(row) {
		let index = 0;
		let node = row.previousElementSibling;
		while (node) {
			if (node.localName !== 'slot') {
				index += 1;
			}
			node = node.previousElementSibling;
		}
		return index;
	}
	/*
	 * The click is emitted by the inner control. Walk out to the row
	 * that is a direct child of this group.
	 */
	rowFromEvent(domEvent) {
		const group = this.refs.group;
		let node = domEvent.detail?.source;
		while (node && node !== group) {
			if (node.parentElement === group) {
				return node;
			}
			const root = node.getRootNode();
			if (root?.host) {
				node = root.host;
				continue;
			}
			node = node.parentElement;
		}
		return null;
	}
	/*
	 * Outline clusters draw one ring. A row that sets variant keeps it.
	 * Otherwise the group variant applies. An icon row with neither
	 * stays ghost, the icon-button default, not a text button's solid.
	 */
	itemVariant(item) {
		if (item && Object.hasOwn(item, 'variant')) {
			return item.variant;
		}
		if (this.state.variant !== '') {
			return this.state.variant;
		}
		if (this.iconOnlyItem(item)) {
			return 'ghost';
		}
		return 'solid';
	}
	// A row that sets fill keeps it. Otherwise the group fill applies.
	itemFill(item) {
		if (item && Object.hasOwn(item, 'fill')) {
			return item.fill;
		}
		return this.state.fill;
	}
	/* One value per row: generated rows from items, or the slotted rows. */
	rowValues(fromItem, fromNode) {
		if (this.hasItems()) {
			return this.state.items.map(fromItem, this);
		}
		const slot = this.refs.slot;
		if (!slot) {
			return [];
		}
		return slot.assignedElements().map(fromNode);
	}
	/* Slotted rows are not in items, so a slot change syncs them too. */
	syncCluster() {
		const variants = this.rowValues(this.itemVariant, rowNodeVariant);
		this.state.outlineCluster = variants.includes('outline');
		this.state.insetCluster = this.rowValues(this.itemFill, rowNodeFill).includes('inset');
		this.state.linkCluster = variants.length > 0 && variants.every(isLinkVariant);
	}
	onConnect() {
		super.onConnect();
		this.observe(CLUSTER_KEYS, this.syncCluster);
		this.observe(EDGE_KEYS, this.syncEdge);
		this.observe(PAINT_KEYS, this.syncRowPaint);
		this.syncCluster();
		this.syncEdge();
	}
	handleButtonClick(domEvent) {
		if (!this.hasItems()) {
			return;
		}
		const row = this.rowFromEvent(domEvent);
		if (!row || row.localName === 'slot') {
			return;
		}
		/*
		 * An icon row emits button:click from its inner ui-button and
		 * icon-button:click from itself. Count the icon event only, or
		 * one press reports twice.
		 */
		if (row.localName === 'ui-icon-button') {
			if (domEvent.type !== 'icon-button:click') {
				return;
			}
		} else if (domEvent.type !== 'button:click') {
			return;
		}
		const index = this.buttonIndex(row);
		const item = this.state.items[index];
		this.emit('button-group:click', {
			index,
			value: item?.value,
		});
	}
	render() {
		this.html`
			<div class="button-group" #group data-orientation=${this.state.orientation} data-radius=${this.radiusValue()} ?data-outline=${this.state.outlineCluster} ?data-inset=${this.state.insetCluster} ?data-links=${this.state.linkCluster} data-gap=${this.state.linkCluster ? 'base' : undefined} data-direction=${this.groupDirection} ?data-inline=${this.inlineCluster} data-align="stretch" role="group" aria=${this.groupAria} @button:click=${this.handleButtonClick} @icon-button:click=${this.handleButtonClick}>
				${this.list('items', this.renderRow, {
					keyFn: this.itemKey,
					rowState: this.rowFlags,
				})}
				<slot #slot @slotchange=${this.syncCluster} ?hidden=${this.hideSlot}></slot>
			</div>
		`;
	}
}
customElements.define('ui-button-group', UIButtonGroup);
