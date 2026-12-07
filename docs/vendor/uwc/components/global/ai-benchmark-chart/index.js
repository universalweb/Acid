/**
 * <i0-component name="ai-benchmark-chart" tag="ui-ai-benchmark-chart" version="1.1.3">
 *
 * NAME: ai-benchmark-chart
 * TAG: ui-ai-benchmark-chart
 * CATEGORY: ai>models
 * TAGS: benchmark, llm, model, frontier, effort, cost, tokens, scatter, chart, compare
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-ai-benchmark-chart — AI models compared on a benchmark: each model
 * a line through its effort levels, score against cost. Score runs up
 * and cost, tokens or steps across, the default effort is named beside
 * its point, and a switch moves every point to another measure.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-benchmark-chart .state.models=${this.state.models}
 *   .state.benchmark=${'CodeBench score'}></ui-ai-benchmark-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   models: [
 *     {
 *       id: 'swift',
 *       label: 'Swift 2',
 *       effort: 'medium',
 *       points: [
 *         { effort: 'low', score: 31, cost: 0.4, tokens: 210000, steps: 18 },
 *         { effort: 'medium', score: 39, cost: 0.9, tokens: 460000, steps: 26 },
 *         { effort: 'high', score: 44, cost: 2.1, tokens: 980000, steps: 37 },
 *       ],
 *     },
 *     {
 *       id: 'atlas',
 *       label: 'Atlas 5',
 *       effort: 'high',
 *       points: [
 *         { effort: 'low', score: 36, cost: 1.8, tokens: 300000, steps: 21 },
 *         { effort: 'high', score: 49, cost: 5.2, tokens: 1200000, steps: 44 },
 *       ],
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-benchmark-chart:select { id:string (the effort point's id, else modelId:index), item:object (the effort point as given), seriesId:string (the model id), series:string (the model label), label:string, x:number (the measure), y:number (the score), index:number (the effort's position), mark:'point', selected }
 * ai-benchmark-chart:metric { metric:string (the measure the switch picked) }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-scatter-chart
 * ui-toggle-group
 * ui-legend
 * ui-ai-model-select
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/toggle-group/index.js';
import {
	normalizedRowId,
	seriesColor,
	sourceRowById,
} from 'uwc/charts/chartMath.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import { formatMeasure } from 'uwc/core/format/number.js';
import { UIScatterChart } from 'uwc/scatter-chart/index.js';
/* The default effort's mark and the other efforts' marks, viewBox units. */
const DEFAULT_RADIUS = 6;
const EFFORT_RADIUS = 4;
/* The effort a model runs at by default: the one it names, else its last point. */
function defaultEffortIndex(modelRow, points) {
	const effort = modelRow?.effort;
	if (effort != null && effort !== '') {
		const count = points.length;
		for (let index = 0; index < count; index += 1) {
			if (String(points[index]?.effort) === String(effort)) {
				return index;
			}
		}
	}
	return points.length - 1;
}
/* One switch choice per measure. */
function metricItemsOf(metrics) {
	const list = Array.isArray(metrics) ? metrics : [];
	const items = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const metric = list[index];
		if (!metric?.id) {
			continue;
		}
		items.push({
			value: String(metric.id),
			label: String(metric.label || metric.id),
		});
	}
	return items;
}
/**
 * Models on a benchmark: a ui-scatter-chart whose series are models and whose
 * points are their effort levels, joined low to high. y is the score; x is
 * the measure the switch picks (cost, tokens or steps per task by default),
 * running right to left so cheaper reads better. Each model's default effort
 * is a larger mark named beside it; its other efforts are faint. Crosshair,
 * tooltips, selection and the legend selection are the scatter's.
 */
export class UIAiBenchmarkChart extends UIScatterChart {
	static url = import.meta.url;
	static selectEvent = 'ai-benchmark-chart:select';
	static state = {
		/* [{ id, label, color?, effort?, points: [{ effort, label?, score, cost, tokens, steps, … }] }] */
		models: [],
		/* The measures x can show: [{ id (the point field), label (the switch), title (the axis), format }]. */
		metrics: [
			{
				id: 'cost',
				label: 'Cost',
				title: 'Average cost per task',
				format: 'cost',
			},
			{
				id: 'tokens',
				label: 'Tokens',
				title: 'Average tokens per task',
				format: 'compact',
			},
			{
				id: 'steps',
				label: 'Steps',
				title: 'Average steps per task',
				format: 'number',
			},
		],
		/* The measure on x: a metric id. */
		metric: 'cost',
		/* The benchmark's name: the y axis title and the tips' score label. */
		benchmark: '',
		/* How the score prints: a value in percent points by default. */
		scoreFormat: 'percent',
		/* The measure switch under the plot; it hides with fewer than two measures. */
		showMetrics: true,
		/* The switch's accessible name. */
		metricsLabel: 'Measure',
		reverseX: true,
		connect: true,
		legendPosition: 'top',
		/* Written by the component: the switch choices. */
		metricItems: [],
	};
	onConnect() {
		super.onConnect();
		this.observe('metrics', this.syncMetricItems, {
			immediate: true,
		});
		this.observe([
			'models',
			'metrics',
			'metric',
			'benchmark',
			'scoreFormat',
			'currency',
		], this.syncModels, {
			immediate: true,
		});
	}
	syncMetricItems() {
		this.state.metricItems = metricItemsOf(this.state.metrics);
	}
	/* The picked measure, else the first one. */
	activeMetric() {
		const metrics = Array.isArray(this.state.metrics) ? this.state.metrics : [];
		const count = metrics.length;
		for (let index = 0; index < count; index += 1) {
			if (metrics[index]?.id === this.state.metric) {
				return metrics[index];
			}
		}
		return metrics[0] ?? null;
	}
	/*
	 * Models become the scatter's series, and the axes take the measure's title
	 * and format. A new measure eases every point along x from where it is drawn.
	 */
	syncModels() {
		const metric = this.activeMetric();
		this.assignState({
			series: this.modelSeries(metric),
			xLabel: metric ? String(metric.title || metric.label || metric.id) : '',
			yLabel: String(this.state.benchmark || ''),
			xFormat: metric?.format ?? '',
			yFormat: this.state.scoreFormat,
		});
	}
	/* One series per model: its efforts in order, x the measure, y the score. */
	modelSeries(metric) {
		const models = Array.isArray(this.state.models) ? this.state.models : [];
		const series = [];
		const count = models.length;
		for (let index = 0; index < count; index += 1) {
			const modelRow = models[index];
			if (!modelRow || typeof modelRow !== 'object') {
				continue;
			}
			const label = String(modelRow.label || modelRow.id || `Model ${index + 1}`);
			series.push({
				id: normalizedRowId(modelRow, index),
				label,
				color: modelRow.color || seriesColor(index),
				points: this.effortPoints(modelRow, label, metric),
			});
		}
		return series;
	}
	effortPoints(modelRow, label, metric) {
		const efforts = Array.isArray(modelRow.points) ? modelRow.points : [];
		const preferred = defaultEffortIndex(modelRow, efforts);
		const points = [];
		const count = efforts.length;
		for (let index = 0; index < count; index += 1) {
			const effort = efforts[index];
			const named = index === preferred;
			const x = Number(effort?.[metric?.id]);
			const y = Number(effort?.score);
			points.push({
				x,
				y,
				label,
				callout: named,
				faint: !named,
				r: named ? DEFAULT_RADIUS : EFFORT_RADIUS,
				tip: this.effortTip(label, effort, named, metric, x, y),
			});
		}
		return points;
	}
	/* Model · effort · the score · the measure: Grok 4.7 · high (default) · CursorBench 52.1% · Cost $3.10. */
	effortTip(label, effort, named, metric, x, y) {
		const effortName = String(effort?.label || effort?.effort || '');
		return joinTip([
			label,
			named && effortName ? `${effortName} (default)` : effortName,
			`${this.state.benchmark || 'Score'} ${formatMeasure(y, this.state.scoreFormat)}`,
			metric ? `${metric.label || metric.id} ${formatMeasure(x, metric.format, this.state.currency)}` : '',
		]);
	}
	/* The caller's effort point, so a selection hands back what the page gave. */
	sourcePoint(seriesId, pointIndex) {
		return sourceRowById(this.state.models, seriesId)?.points?.[pointIndex] ?? null;
	}
	chartAriaLabel() {
		return this.state.label || (this.state.benchmark ? `${this.state.benchmark} by ${this.state.xLabel || 'measure'}` : 'Benchmark chart');
	}
	hideMetrics() {
		return this.state.showMetrics === false || this.state.metricItems.length < 2;
	}
	metricsAria() {
		return {
			label: this.state.metricsLabel,
		};
	}
	/* The switch's own change stays inside; the chart says which measure it shows. */
	handleMetricChange(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value;
		if (!value || value === this.state.metric) {
			return;
		}
		this.state.metric = value;
		this.emit('ai-benchmark-chart:metric', {
			metric: value,
		});
	}
	renderControls() {
		if (this.hideMetrics()) {
			return '';
		}
		return this.htmlElement`
			<div class="chart-controls" data-direction="row" data-justify="center">
				<ui-toggle-group
					.state.items=${this.state.metricItems}
					.state.value=${this.state.metric}
					.state.size=${'sm'}
					.state.aria=${this.metricsAria}
					@toggle-group:change=${this.handleMetricChange}></ui-toggle-group>
			</div>`;
	}
}
customElements.define('ui-ai-benchmark-chart', UIAiBenchmarkChart);
