/**
 * <i0-component name="sparkline" tag="ui-sparkline" version="1.3.2">
 *
 * NAME: sparkline
 * TAG: ui-sparkline
 * VERSION: 1.3.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-sparkline — A tiny trend line that sits in a line of text or a
 * table cell. It is hand-rolled in SVG (zero-dep, no build). Feed it a
 * number series; it draws a line, optionally filled into an area.
 * Stretches to its box via preserveAspectRatio="none" +
 * non-scaling-stroke (crisp 1.5px line at any width). A hover anywhere
 * snaps the guides to the nearest value, and a click selects it.
 * crosshair none leaves a chart behind other content to its own dots.
 * The KPI-card gateway.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-sparkline .state.values=${[4, 7, 5, 9, 8, 12]} .state.variant=${'area'}
 *     .state.aria=${{ label: 'Weekly sales' }}></ui-sparkline>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UISparkline } from './index.js';
 *   const host = new UISparkline({ values: [4, 7, 5, 9, 8, 12], aria: { label: 'Weekly sales' } });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * sparkline:select { id:string (the point's index), item:* (the caller's value), label:string (index + 1), value:number, index:number, mark:'point', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { composeAria } from 'uwc';
import { chartCrosshairStateDefaults } from 'uwc/charts/chartCrosshair.js';
import { UICrosshairChart } from 'uwc/charts/chartCrosshairBase.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
const VIEW_W = 100;
const VIEW_H = 32;
const VIEW_BOX = '0 0 100 32';
// Vertical breathing room so peaks/troughs aren't clipped at the box edge.
const PAD = 3;
// The crosshair ring's radius. The layer has no viewBox, so this is px.
const RING_R = 4;
function toNumbers(values) {
	if (!Array.isArray(values)) {
		return [];
	}
	const out = [];
	for (let index = 0; index < values.length; index += 1) {
		const value = Number(values[index]);
		out.push(Number.isFinite(value) ? value : 0);
	}
	return out;
}
export class UISparkline extends UICrosshairChart {
	static url = import.meta.url;
	static styles = {
		chartSelect: '../charts/chart-select.css',
		chartCrosshair: '../charts/chart-crosshair.css',
		sparkline: './index.css',
	};
	static selectEvent = 'sparkline:select';
	/* The line stretches to the box, so the guides do too. */
	static crosshairFit = 'none';
	/* The keys walk the one series point by point, and each point reads its value and its place, whether or not tips are on. */
	static keyWalk = 'series';
	static readPlace = true;
	static state = {
		values: [],
		variant: 'line',
		tone: 'accent',
		aria: {},
		showTips: true,
		/* The selected point's key (`p<index>`), '' = none. */
		selectedId: '',
		hitLayers: [],
		/* both | x | y | none. The guides span the whole box. */
		...chartCrosshairStateDefaults({
			crosshairR: RING_R,
			plotBox: {
				top: 0,
				right: VIEW_W,
				bottom: VIEW_H,
				left: 0,
			},
		}),
	};
	onConnect() {
		this.observe([
			'values',
			'showTips',
			'selectedId',
			'cursorKey',
		], this.rebuildHits);
		this.rebuildHits();
	}
	// Map the series into viewBox coordinates once; both renderers read it.
	coords() {
		const values = toNumbers(this.state.values);
		const count = values.length;
		if (count === 0) {
			return [];
		}
		let min = values[0];
		let max = values[0];
		for (let index = 1; index < count; index += 1) {
			if (values[index] < min) {
				min = values[index];
			}
			if (values[index] > max) {
				max = values[index];
			}
		}
		const span = max - min || 1;
		const stepX = count > 1 ? VIEW_W / (count - 1) : 0;
		const usableH = VIEW_H - (PAD * 2);
		const points = [];
		for (let index = 0; index < count; index += 1) {
			const x = count > 1 ? index * stepX : VIEW_W / 2;
			const y = PAD + usableH - (((values[index] - min) / span) * usableH);
			points.push({
				x,
				y,
				value: values[index],
			});
		}
		return points;
	}
	/* Every point keeps a hit so it can be selected; showTips only decides whether it carries a tooltip. */
	rebuildHits() {
		const showTips = this.state.showTips !== false;
		const selectedId = this.state.selectedId;
		const points = this.coords();
		const count = points.length;
		const hits = [];
		for (let index = 0; index < count; index += 1) {
			const point = points[index];
			const id = `p${index}`;
			hits.push({
				id,
				key: id,
				index,
				value: point.value,
				cx: point.x,
				cy: point.y,
				ring: RING_R,
				color: 'var(--visualization)',
				summary: String(point.value),
				tip: showTips ? String(point.value) : '',
				selected: id === selectedId,
				cursor: this.markCursor(id),
			});
		}
		this.state.hitLayers = hits;
		this.followCrosshair();
	}
	crosshairViewSize() {
		return {
			width: VIEW_W,
			height: VIEW_H,
		};
	}
	markRows() {
		return this.state.hitLayers;
	}
	selectMark(domEvent, row) {
		this.handleHitClick(domEvent, row);
	}
	linePoints() {
		const points = this.coords();
		let out = '';
		for (let index = 0; index < points.length; index += 1) {
			out += `${points[index].x.toFixed(2)},${points[index].y.toFixed(2)} `;
		}
		return out.trim();
	}
	areaPath() {
		const points = this.coords();
		if (points.length === 0) {
			return '';
		}
		const last = points.length - 1;
		let path = `M ${points[0].x.toFixed(2)},${VIEW_H} `;
		for (let index = 0; index < points.length; index += 1) {
			path += `L ${points[index].x.toFixed(2)},${points[index].y.toFixed(2)} `;
		}
		path += `L ${points[last].x.toFixed(2)},${VIEW_H} Z`;
		return path;
	}
	hitLayerRow(hit) {
		return this.partial`
			<span class="spark-hit"
				style=${`--hit-offset-inline:${(hit.cx / VIEW_W) * 100}%;--hit-offset-block:${(hit.cy / VIEW_H) * 100}%`}
				data-mark="cell" ?data-selected=${hit.selected} ?data-cursor=${hit.cursor} @click=${this.handleHitClick}
				tooltip=${hit.tip}></span>`;
	}
	/* A bare number has no id, so the point is named by its position, as a chart names a number row. */
	handleHitClick(domEvent, hit) {
		toggleChartSelection(this, hit.id, {
			id: String(hit.index),
			item: this.state.values[hit.index],
			label: String(hit.index + 1),
			value: hit.value,
			index: hit.index,
			mark: 'point',
		});
	}
	/**
	 * An empty aria leaves the chart unnamed. aria.label names it.
	 * @returns {object} Normalized aria suffix map.
	 */
	sparkAria() {
		return composeAria({}, this.state.aria, null);
	}
	/* The area path stays a hidden attribute (keep:svg): a part rooted at a path would parse outside SVG and draw nothing. */
	render() {
		this.html`
			<div class="spark-stack chart-select-scope" data-tone=${this.state.tone} role=${this.plotRole} tabindex=${this.plotTabIndex}
				aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria=${this.sparkAria}
				?data-crosshair=${this.crosshairOn}
				?data-crosshair-hit=${this.crosshairHit}
				@pointermove=${this.handleCrosshairMove}
				@pointerleave=${this.handleCrosshairLeave}
				@click=${this.handleCrosshairClick}
				@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
				<svg
					class="spark"
					viewBox=${VIEW_BOX} preserveAspectRatio="none"
					aria-hidden="true">
					<path class="spark-area" ?hidden=${this.state.variant !== 'area'} d=${this.areaPath}></path>
					<polyline class="spark-line" points=${this.linePoints}></polyline>
				</svg>
				${this.list('hitLayers', this.hitLayerRow)}
				${this.renderCrosshair()}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-sparkline', UISparkline);
