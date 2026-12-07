/**
 * <i0-component name="splitter" tag="ui-splitter" version="1.0.5">
 *
 * NAME: splitter
 * TAG: ui-splitter
 * VERSION: 1.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-splitter — Panes side by side or stacked, resized by dragging the
 * bars between them. It splits into any number of panes. sizes[] is the
 * pane fractions (sum 1; normalised if not). primarySize is the 2-pane
 * convenience over sizes[0] — writing it moves separator 0 only.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-splitter .state.sizes=${this.state.sizes}>
 *   <p slot="start">List</p>
 *   <p slot="end">Detail</p>
 * </ui-splitter>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   sizes: [0.4, 0.6],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * splitter:change { primarySize:number, sizes:number[], index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { isNumber, separatorKey, WebComponent } from 'uwc';
const DEFAULT_PRIMARY = 0.4;
const DEFAULT_MIN_PRIMARY = 0.15;
const DEFAULT_MAX_PRIMARY = 0.85;
function resolveBound(raw, fallback) {
	if (isNumber(raw) && Number.isFinite(raw)) {
		return raw;
	}
	if (raw === '' || raw === null || raw === undefined) {
		return fallback;
	}
	const numeric = Number(raw);
	if (Number.isFinite(numeric)) {
		return numeric;
	}
	return fallback;
}
function normalizeSizes(raw) {
	if (!Array.isArray(raw)) {
		return null;
	}
	const paneCount = raw.length;
	if (paneCount < 2) {
		return null;
	}
	const values = [];
	let sum = 0;
	for (let index = 0; index < paneCount; index += 1) {
		const numeric = Number(raw[index]);
		const next = Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
		values.push(next);
		sum += next;
	}
	if (sum <= 0) {
		const equal = 1 / paneCount;
		const equalized = [];
		for (let index = 0; index < paneCount; index += 1) {
			equalized.push(equal);
		}
		return equalized;
	}
	if (sum === 1) {
		return values;
	}
	for (let index = 0; index < paneCount; index += 1) {
		values[index] /= sum;
	}
	return values;
}
function twoPaneSizes(primary) {
	const start = resolveBound(primary, DEFAULT_PRIMARY);
	return [
		start,
		1 - start,
	];
}
function copySizes(sizes) {
	const paneCount = sizes.length;
	const copied = [];
	for (let index = 0; index < paneCount; index += 1) {
		copied.push(sizes[index]);
	}
	return copied;
}
export class UISplitter extends WebComponent {
	static url = import.meta.url;
	static styles = {
		splitter: './index.css',
	};
	static state = {
		orientation: 'horizontal',
		sizes: [
			DEFAULT_PRIMARY,
			1 - DEFAULT_PRIMARY,
		],
		minSizes: [],
		maxSizes: [],
		minPrimary: DEFAULT_MIN_PRIMARY,
		maxPrimary: DEFAULT_MAX_PRIMARY,
		minSecondary: 0,
		maxSecondary: 1,
		handle: '',
		disabled: false,
		parts: [],
		get primarySize() {
			const sizes = this.STATE.sizes;
			if (Array.isArray(sizes) && sizes.length) {
				return resolveBound(sizes[0], DEFAULT_PRIMARY);
			}
			return DEFAULT_PRIMARY;
		},
		set primarySize(value) {
			this.writeSeparator(0, value);
		},
	};
	// The separator a drag moves, its pane's size when the drag began, and the host's length along the axis.
	dragIndex = 0;
	dragStart = 0;
	dragSpan = 0;
	onConnect() {
		super.onConnect();
		this.separatorDrag(this, {
			enabled: this.separatorEnabled,
			onStart: this.beginSeparatorDrag,
			onMove: this.moveSeparator,
			onEnd: this.endSeparatorDrag,
		});
		this.observe([
			'sizes',
			'handle',
			'orientation',
			'minSizes',
			'maxSizes',
			'minPrimary',
			'maxPrimary',
			'minSecondary',
			'maxSecondary',
		], this.syncParts);
		this.syncParts();
	}
	resolvedSizes() {
		const normalized = normalizeSizes(this.STATE.sizes);
		if (normalized) {
			return normalized;
		}
		return twoPaneSizes(this.STATE.sizes?.[0]);
	}
	paneMin(index, paneCount) {
		const fromArray = this.boundFromArray(this.STATE.minSizes, index);
		if (fromArray !== null) {
			return fromArray;
		}
		if (paneCount === 2) {
			if (index === 0) {
				return resolveBound(this.state.minPrimary, DEFAULT_MIN_PRIMARY);
			}
			if (index === 1) {
				return resolveBound(this.state.minSecondary, 0);
			}
		}
		return 0;
	}
	paneMax(index, paneCount) {
		const fromArray = this.boundFromArray(this.STATE.maxSizes, index);
		if (fromArray !== null) {
			return fromArray;
		}
		if (paneCount === 2) {
			if (index === 0) {
				return resolveBound(this.state.maxPrimary, DEFAULT_MAX_PRIMARY);
			}
			if (index === 1) {
				return resolveBound(this.state.maxSecondary, 1);
			}
		}
		return 1;
	}
	boundFromArray(raw, index) {
		if (!Array.isArray(raw) || index >= raw.length) {
			return null;
		}
		const numeric = Number(raw[index]);
		if (!Number.isFinite(numeric)) {
			return null;
		}
		return numeric;
	}
	pairRange(index, sizes) {
		const paneCount = sizes.length;
		const pairTotal = sizes[index] + sizes[index + 1];
		const minLeft = this.paneMin(index, paneCount);
		const maxLeft = this.paneMax(index, paneCount);
		const minRight = this.paneMin(index + 1, paneCount);
		const maxRight = this.paneMax(index + 1, paneCount);
		const lo = Math.max(minLeft, pairTotal - maxRight);
		const hi = Math.min(maxLeft, pairTotal - minRight);
		if (lo <= hi) {
			return [
				lo,
				hi,
			];
		}
		return [
			hi,
			lo,
		];
	}
	clampPair(index, value, sizes) {
		const range = this.pairRange(index, sizes);
		let next = Number(value);
		if (!Number.isFinite(next)) {
			next = sizes[index];
		}
		if (next < range[0]) {
			return range[0];
		}
		if (next > range[1]) {
			return range[1];
		}
		return next;
	}
	effectiveMin() {
		const sizes = this.resolvedSizes();
		return this.pairRange(0, sizes)[0];
	}
	effectiveMax() {
		const sizes = this.resolvedSizes();
		return this.pairRange(0, sizes)[1];
	}
	isCollapsedStart() {
		return this.resolvedSizes()[0] === 0;
	}
	isCollapsedEnd() {
		const sizes = this.resolvedSizes();
		return sizes[sizes.length - 1] === 0;
	}
	syncParts() {
		const sizes = this.resolvedSizes();
		const stored = this.STATE.sizes;
		const paneCount = sizes.length;
		if (!Array.isArray(stored) || stored.length !== paneCount) {
			this.STATE.sizes = copySizes(sizes);
		} else {
			let same = true;
			for (let index = 0; index < paneCount; index += 1) {
				if (stored[index] !== sizes[index]) {
					same = false;
					break;
				}
			}
			if (!same) {
				this.STATE.sizes = copySizes(sizes);
			}
		}
		const needed = (paneCount * 2) - 1;
		const current = this.state.parts;
		if (!Array.isArray(current) || current.length !== needed) {
			this.state.parts = this.buildParts(sizes);
			return;
		}
		this.updateParts(current, sizes);
	}
	buildParts(sizes) {
		const parts = [];
		const paneCount = sizes.length;
		for (let index = 0; index < paneCount; index += 1) {
			parts.push(this.panePart(index, sizes));
			if (index < paneCount - 1) {
				parts.push(this.handlePart(index, sizes));
			}
		}
		return parts;
	}
	updateParts(parts, sizes) {
		const paneCount = sizes.length;
		let cursor = 0;
		for (let index = 0; index < paneCount; index += 1) {
			this.fillPanePart(parts[cursor], index, sizes);
			cursor += 1;
			if (index < paneCount - 1) {
				this.fillHandlePart(parts[cursor], index, sizes);
				cursor += 1;
			}
		}
	}
	panePart(index, sizes) {
		const part = {
			id: `pane-${index}`,
			kind: 'pane',
		};
		this.fillPanePart(part, index, sizes);
		return part;
	}
	handlePart(index, sizes) {
		const part = {
			id: `sep-${index}`,
			kind: 'handle',
		};
		this.fillHandlePart(part, index, sizes);
		return part;
	}
	fillPanePart(part, index, sizes) {
		const paneCount = sizes.length;
		part.index = index;
		part.size = sizes[index];
		part.style = `flex:0 0 ${(sizes[index] * 100).toFixed(4)}%`;
		part.slot = String(index);
		part.alias = '';
		if (index === 0) {
			part.alias = 'start';
		} else if (index === paneCount - 1) {
			part.alias = 'end';
		}
	}
	fillHandlePart(part, index, sizes) {
		const range = this.pairRange(index, sizes);
		const handle = this.state.handle === 'icon' ? 'icon' : '';
		part.index = index;
		part.now = sizes[index];
		part.min = range[0];
		part.max = range[1];
		part.handle = handle;
		part.showIcon = handle === 'icon';
		part.iconName = '';
		if (handle === 'icon') {
			part.iconName = this.state.orientation === 'vertical' ? 'grip-horizontal' : 'grip-vertical';
		}
		part.collapsedStart = sizes[index] === 0;
		part.collapsedEnd = sizes[index + 1] === 0;
		part.axis = this.state.orientation === 'vertical' ? 'horizontal' : 'vertical';
	}
	partRow(item) {
		if (item.kind === 'handle') {
			return this.partial`
				<div class="splitter-handle" role="separator" tabindex="0"
					data-index=${item.index}
					data-handle=${item.handle}
					?data-collapsed-start=${item.collapsedStart}
					?data-collapsed-end=${item.collapsedEnd}
					aria-orientation=${item.axis}
					aria-valuemin=${item.min}
					aria-valuemax=${item.max}
					aria-valuenow=${item.now}
					@keydown=${this.handleKeydown}>
					<ui-icon .state.name=${item.iconName} .state.size=${'xs'}></ui-icon>
				</div>
			`;
		}
		if (item.alias) {
			return this.partial`
				<div class="splitter-pane" style=${item.style}>
					<slot name=${item.slot}></slot>
					<slot name=${item.alias}></slot>
				</div>
			`;
		}
		return this.partial`
			<div class="splitter-pane" style=${item.style}>
				<slot name=${item.slot}></slot>
			</div>
		`;
	}
	separatorIndex(domEvent, item) {
		if (item && isNumber(item.index)) {
			return item.index;
		}
		const raw = domEvent?.currentTarget?.dataset?.index;
		const fromDom = Number(raw);
		if (Number.isFinite(fromDom)) {
			return fromDom;
		}
		return 0;
	}
	separatorEnabled() {
		return this.state.disabled !== true;
	}
	// A drag moves the separator by the pointer's travel since the press, as a share of the host.
	beginSeparatorDrag(handle) {
		this.dragIndex = Number(handle.dataset.index) || 0;
		this.dragStart = this.resolvedSizes()[this.dragIndex];
		this.dragSpan = this.state.orientation === 'vertical' ? this.offsetHeight : this.offsetWidth;
		this.toggleAttribute('data-dragging', true);
	}
	moveSeparator(handle, travel) {
		this.commitSeparator(this.dragIndex, this.dragStart + (travel / (this.dragSpan || 1)));
	}
	endSeparatorDrag() {
		this.toggleAttribute('data-dragging', false);
	}
	handleKeydown(domEvent, item) {
		if (this.state.disabled) {
			return;
		}
		const index = this.separatorIndex(domEvent, item);
		const sizes = this.resolvedSizes();
		if (index < 0 || index >= sizes.length - 1) {
			return;
		}
		const intent = separatorKey(domEvent, this.state.orientation === 'vertical' ? 'y' : 'x');
		if (intent === null) {
			return;
		}
		domEvent.preventDefault();
		if (intent.to === '') {
			this.commitSeparator(index, sizes[index] + intent.delta);
		} else {
			const range = this.pairRange(index, sizes);
			this.commitSeparator(index, intent.to === 'min' ? range[0] : range[1]);
		}
	}
	writeSeparator(index, value) {
		const sizes = this.resolvedSizes();
		if (index < 0 || index >= sizes.length - 1) {
			return sizes[0];
		}
		const pairTotal = sizes[index] + sizes[index + 1];
		const next = this.clampPair(index, value, sizes);
		if (next === sizes[index]) {
			return next;
		}
		const written = copySizes(sizes);
		written[index] = next;
		written[index + 1] = pairTotal - next;
		this.state.sizes = written;
		this.syncParts();
		return next;
	}
	commitSeparator(index, value) {
		const before = this.resolvedSizes();
		if (index < 0 || index >= before.length - 1) {
			return;
		}
		const next = this.writeSeparator(index, value);
		if (next === before[index]) {
			return;
		}
		this.emitChange(index);
	}
	commitPrimary(value) {
		this.commitSeparator(0, value);
	}
	emitChange(index) {
		const sizes = this.resolvedSizes();
		this.emit('splitter:change', {
			primarySize: sizes[0],
			sizes: copySizes(sizes),
			index,
		});
	}
	paneDirection() {
		return this.state.orientation === 'vertical' ? 'column' : 'row';
	}
	render() {
		this.html`
			<div class="splitter" data-orientation=${this.state.orientation}
				data-direction=${this.paneDirection}
				data-handle=${this.state.handle}
				?data-disabled=${this.state.disabled}
				?data-collapsed-start=${this.isCollapsedStart}
				?data-collapsed-end=${this.isCollapsedEnd}>
				${this.list('parts', this.partRow)}
			</div>
		`;
	}
}
customElements.define('ui-splitter', UISplitter);
