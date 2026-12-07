/**
 * <i0-component name="hardware-panel" tag="ui-hardware-panel" version="1.1.0">
 *
 * NAME: hardware-panel
 * TAG: ui-hardware-panel
 * VERSION: 1.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A card for one piece of hardware: its type icon, name, operating
 * system and status, with readings such as CPU, memory and battery. It
 * opens in place onto the full breakdown, and it paints state without
 * calling the device.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-hardware-panel .state.id=${'mbp-16'} .state.phase=${'online'} .state.device=${{ kind: 'laptop', name: 'MacBook Pro', os: 'macOS', osVersion: '15.1' }} .state.cpuPercent=${34}></ui-hardware-panel>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIHardwarePanel } from './index.js';
 *   const host = new UIHardwarePanel({ id: 'mbp-16', phase: 'online', device: { kind: 'laptop', name: 'MacBook Pro', os: 'macOS' } });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * hardware-panel:maximize { maximized }
 * hardware-panel:open { id:string }
 * hardware-panel:pin { id:string, pinned }
 * hardware-panel:lock { id:string, locked }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-worker
 * ui-ai-record-card
 * ui-agent-icon
 * ui-progress-bar
 * ui-detail-list
 * ui-status-cell
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/detail-list/index.js';
import 'uwc/icon-tag/index.js';
import 'uwc/icon/index.js';
import 'uwc/progress/index.js';
import 'uwc/text/index.js';
import { componentPartial } from 'uwc';
import { pushDetail } from 'uwc/ai-record-card/index.js';
import { UIAiWorker } from 'uwc/ai-worker/index.js';
import { formatBytes, formatMeasure } from 'uwc/core/format/number.js';
import {
	blank,
	fillText,
	isFilled,
	textOf,
} from 'uwc/core/format/text.js';
import { formatLocaleSpan, formatLocaleStamp } from 'uwc/core/time/locale.js';
import { clamp, finiteOrNull } from 'uwc/core/utilities.js';
import {
	deviceIcon,
	osIcon,
	osWordKey,
	resolveOs,
} from 'uwc/icon/devices.js';
/*
 * One row per device status: the tone of the edge and the status cell, the
 * ui-agent-icon status that sets the face's ring, and the cell's glyph and
 * motion. Its words are phase-<status> and phase-<status>-detail. An unknown
 * status is neutral and idle, and the cell keeps the host's own word.
 */
const HARDWARE_PHASES = Object.freeze({
	online: Object.freeze({
		tone: 'success',
		status: 'done',
		icon: 'circle-check',
		spin: false,
		hourglass: false,
		motion: '',
	}),
	offline: Object.freeze({
		tone: 'neutral',
		status: 'dead',
		icon: 'power-off',
		spin: false,
		hourglass: false,
		motion: '',
	}),
	sleeping: Object.freeze({
		tone: 'info',
		status: 'closing',
		icon: 'moon',
		spin: false,
		hourglass: false,
		motion: '',
	}),
	error: Object.freeze({
		tone: 'danger',
		status: 'error',
		icon: 'octagon-alert',
		spin: false,
		hourglass: false,
		motion: 'animation-pulse',
	}),
});
const UNKNOWN_HARDWARE_PHASE = Object.freeze({
	tone: 'neutral',
	status: 'idle',
	icon: 'circle-help',
	spin: false,
	hourglass: false,
	motion: '',
});
// Every word the card paints. A host replaces any through words.
const HARDWARE_WORDS = Object.freeze({
	...UIAiWorker.defaultWords,
	'phase-online': 'Online',
	'phase-online-detail': 'The device answers.',
	'phase-offline': 'Offline',
	'phase-offline-detail': 'The device does not answer.',
	'phase-sleeping': 'Sleeping',
	'phase-sleeping-detail': 'The device is asleep or in standby.',
	'phase-error': 'Error',
	'phase-error-detail': 'The device reports a fault.',
	open: 'Open device',
	'stamp-prefix': 'Last seen',
	'section-device': 'Device',
	'section-readings': 'Readings',
	'detail-name': 'Name',
	'detail-type': 'Type',
	'detail-vendor': 'Vendor',
	'detail-model': 'Model',
	'detail-os': 'Operating system',
	'detail-id': 'Device ID',
	'detail-status': 'Status',
	'detail-added': 'Added',
	'detail-seen': 'Last seen',
	'reading-cpu': 'CPU',
	'reading-memory': 'Memory',
	'reading-storage': 'Storage',
	'reading-temperature': 'Temperature',
	'reading-network': 'Network',
	'reading-battery': 'Battery',
	'reading-uptime': 'Uptime',
	cores: '{0} cores',
	charging: 'Charging',
});
// The state keys the readings are built from (device for its operating system), and the words they are named by.
const READING_KEYS = [
	'device',
	'cpuPercent',
	'cpuCores',
	'memoryUsed',
	'memoryTotal',
	'storageUsed',
	'storageTotal',
	'temperature',
	'networkDown',
	'networkUp',
	'batteryPercent',
	'batteryCharging',
	'uptimeSeconds',
	'words',
];
// What the window's device rows read beyond the keys the AI worker already observes.
const DEVICE_DETAIL_KEYS = [
	'device',
	'words',
];
const TEMPERATURE_FORMAT = new Intl.NumberFormat(undefined, {
	style: 'unit',
	unit: 'celsius',
	maximumFractionDigits: 0,
});
// An uptime is given in seconds and a span is read in milliseconds.
const MS_PER_SECOND = 1000;
// At and above these shares a battery draws its full or its half glyph.
const BATTERY_FULL = 80;
const BATTERY_HALF = 40;
const READING_SEPARATOR = ' · ';
// A byte count on the card: 16 GB, 1.5 KB, with no .0 to widen it.
function sizeText(bytes) {
	return formatBytes(bytes, 0);
}
function isReading(reading) {
	return reading !== null;
}
// A reading with a bar is a gauge; one without is a figure.
function isGauge(reading) {
	return reading.barHidden === false;
}
function isFigure(reading) {
	return reading.barHidden === true;
}
/**
 * The glyph for a battery: charging, full, half or low.
 * @param {number} percent - Charge, 0 to 100.
 * @param {boolean} charging - On power.
 * @returns {string} A Lucide battery glyph.
 */
function batteryGlyph(percent, charging) {
	if (charging) {
		return 'battery-charging';
	}
	if (percent >= BATTERY_FULL) {
		return 'battery-full';
	}
	if (percent >= BATTERY_HALF) {
		return 'battery-medium';
	}
	return 'battery-low';
}
/**
 * A reading with a used amount over a capacity, drawn with a bar: memory and
 * storage. Only a capacity gives a bar; an amount alone is its size.
 * @param {object} reading - { key, icon, label, used, total }, used and total in bytes or null.
 * @returns {object|null} The reading row, or null when neither is known.
 */
function capacityReading(reading) {
	const {
		key, icon, label, used, total,
	} = reading;
	if (used === null && total === null) {
		return null;
	}
	if (used === null) {
		return fixedReading(key, icon, label, sizeText(total), sizeText(total));
	}
	if (total === null || total <= 0) {
		return fixedReading(key, icon, label, sizeText(used), sizeText(used));
	}
	const percent = clamp((used / total) * 100, 0, 100);
	const text = `${sizeText(used)} / ${sizeText(total)}`;
	return {
		key,
		icon,
		label,
		text,
		detail: [
			text,
			formatMeasure(percent, 'percent'),
		].join(READING_SEPARATOR),
		percent,
		barHidden: false,
	};
}
/**
 * A reading with no bar.
 * @param {string} key - The reading's id.
 * @param {string} icon - Its glyph.
 * @param {string} label - Its name.
 * @param {string} text - Its value on the card.
 * @param {string} detail - Its value in the tooltip and the window.
 * @returns {object} The reading row.
 */
function fixedReading(key, icon, label, text, detail) {
	return {
		key,
		icon,
		label,
		text,
		detail,
		// A figure shows no name, so its tooltip carries it.
		tip: [
			label,
			detail,
		].join(READING_SEPARATOR),
		percent: 0,
		barHidden: true,
	};
}
function rateText(bytesPerSecond) {
	return `${sizeText(bytesPerSecond)}/s`;
}
/**
 * A reading as a window row: its name and its detail.
 * @param {object} reading - A reading row.
 * @returns {object} The ui-detail-list row.
 */
function detailRowOf(reading) {
	return {
		label: reading.label,
		value: reading.detail,
		mono: true,
	};
}
export class UIHardwarePanel extends UIAiWorker {
	static url = import.meta.url;
	static styles = {
		hardwarePanel: './index.css',
	};
	static defaultWords = HARDWARE_WORDS;
	/*
	 * The inherited keys it reads: id, heading, phase (online, offline, sleeping
	 * or error), device ({ kind, name, os, osVersion, vendor, model }), icon
	 * (pins the face), tags, lastError, lastEventAt (when it was last seen),
	 * createdAt, pinned, locked, disabled, hash, show, words and tabStop.
	 */
	static state = {
		// Percent of the processor in use, 0 to 100, or null.
		cpuPercent: null,
		// How many cores it has, or null.
		cpuCores: null,
		// Bytes in use and in all, or null. With both, the card draws a bar.
		memoryUsed: null,
		memoryTotal: null,
		storageUsed: null,
		storageTotal: null,
		// Degrees Celsius, or null.
		temperature: null,
		// Bytes per second, or null.
		networkDown: null,
		networkUp: null,
		// Charge, 0 to 100, or null for a device with no battery.
		batteryPercent: null,
		batteryCharging: false,
		// Seconds since the device started, or null.
		uptimeSeconds: null,
		/*
		 * Derived by syncReadings; not host input. gauges are the readings with a
		 * bar. figures are the operating system and the readings without one, and
		 * figureDetails are those readings as the window's rows.
		 */
		gauges: [],
		figures: [],
		figureDetails: [],
	};
	// The card's own events take this tag's name.
	eventPrefix() {
		return 'hardware-panel';
	}
	onConnect() {
		super.onConnect();
		this.observe(READING_KEYS, this.syncReadings);
		this.observe(DEVICE_DETAIL_KEYS, this.syncDetails);
		this.syncReadings();
		this.syncDetails();
	}
	// ── Status ──────────────────────────────────────────────────────────────
	phaseKey() {
		const phase = this.state.phase;
		if (Object.hasOwn(HARDWARE_PHASES, phase)) {
			return phase;
		}
		return '';
	}
	phaseView() {
		const key = this.phaseKey();
		if (key === '') {
			return UNKNOWN_HARDWARE_PHASE;
		}
		return HARDWARE_PHASES[key];
	}
	phaseLabel() {
		const key = this.phaseKey();
		if (key === '') {
			return textOf(this.state.phase);
		}
		return this.word(`phase-${key}`);
	}
	phaseTooltip() {
		const key = this.phaseKey();
		if (key === '') {
			return this.phaseLabel();
		}
		return this.word(`phase-${key}-detail`);
	}
	// ── Identity ────────────────────────────────────────────────────────────
	headingText() {
		if (blank(this.state.heading) === false) {
			return textOf(this.state.heading);
		}
		if (this.deviceName() !== '') {
			return this.deviceName();
		}
		return textOf(this.state.id);
	}
	// The face is the device type's glyph unless icon pins another.
	faceIcon() {
		const pinned = textOf(this.state.icon).trim();
		if (pinned !== '') {
			return pinned;
		}
		return deviceIcon(this.deviceKind());
	}
	modelText() {
		const device = this.state.device;
		return [
			textOf(device?.vendor).trim(),
			textOf(device?.model).trim(),
		].filter(isFilled).join(' ');
	}
	// The type, then the vendor and model: Laptop · Apple MacBook Pro 16.
	subtitleText() {
		const typed = blank(this.deviceKind()) ? '' : this.deviceTypeLabel();
		return [
			typed,
			this.modelText(),
		].filter(isFilled).join(READING_SEPARATOR);
	}
	// The footer's device area would repeat the card's own face, and a device has no halt or delete.
	deviceHidden() {
		return true;
	}
	toolbarHidden() {
		return true;
	}
	// ── Operating system ────────────────────────────────────────────────────
	// The OS by its name, a host's own word when no table names it, then its version.
	osText() {
		const device = this.state.device;
		const osValue = device?.os;
		if (blank(osValue)) {
			return '';
		}
		let osName = textOf(osValue).trim();
		if (resolveOs(osValue) !== '') {
			osName = this.word(osWordKey(osValue));
		}
		return [
			osName,
			textOf(device?.osVersion).trim(),
		].filter(isFilled).join(' ');
	}
	osIconName() {
		return osIcon(this.state.device?.os);
	}
	// The operating system as the first figure: its brand mark, then its name and version.
	osFigure() {
		const text = this.osText();
		if (text === '') {
			return null;
		}
		return fixedReading('os', this.osIconName(), this.word('detail-os'), text, text);
	}
	// ── Readings ────────────────────────────────────────────────────────────
	cpuReading() {
		const percent = finiteOrNull(this.state.cpuPercent);
		const cores = finiteOrNull(this.state.cpuCores);
		const label = this.word('reading-cpu');
		if (percent === null && cores === null) {
			return null;
		}
		const coreText = cores === null ? '' : fillText(this.word('cores'), cores);
		if (percent === null) {
			return fixedReading('cpu', 'cpu', label, coreText, coreText);
		}
		const text = formatMeasure(clamp(percent, 0, 100), 'percent');
		return {
			key: 'cpu',
			icon: 'cpu',
			label,
			text,
			detail: [
				text,
				coreText,
			].filter(isFilled).join(READING_SEPARATOR),
			percent: clamp(percent, 0, 100),
			barHidden: false,
		};
	}
	memoryReading() {
		return capacityReading({
			key: 'memory',
			icon: 'memory-stick',
			label: this.word('reading-memory'),
			used: finiteOrNull(this.state.memoryUsed),
			total: finiteOrNull(this.state.memoryTotal),
		});
	}
	storageReading() {
		return capacityReading({
			key: 'storage',
			icon: 'hard-drive',
			label: this.word('reading-storage'),
			used: finiteOrNull(this.state.storageUsed),
			total: finiteOrNull(this.state.storageTotal),
		});
	}
	temperatureReading() {
		const degrees = finiteOrNull(this.state.temperature);
		if (degrees === null) {
			return null;
		}
		const text = TEMPERATURE_FORMAT.format(degrees);
		return fixedReading('temperature', 'thermometer', this.word('reading-temperature'), text, text);
	}
	networkReading() {
		const down = finiteOrNull(this.state.networkDown);
		const up = finiteOrNull(this.state.networkUp);
		if (down === null && up === null) {
			return null;
		}
		const parts = [];
		if (down !== null) {
			parts.push(`↓ ${rateText(down)}`);
		}
		if (up !== null) {
			parts.push(`↑ ${rateText(up)}`);
		}
		const text = parts.join(' ');
		return fixedReading('network', 'arrow-down-up', this.word('reading-network'), text, text);
	}
	batteryReading() {
		const percent = finiteOrNull(this.state.batteryPercent);
		if (percent === null) {
			return null;
		}
		const charging = this.state.batteryCharging === true;
		const text = formatMeasure(clamp(percent, 0, 100), 'percent');
		let detail = text;
		if (charging) {
			detail = [
				text,
				this.word('charging'),
			].join(READING_SEPARATOR);
		}
		return fixedReading('battery', batteryGlyph(percent, charging), this.word('reading-battery'), text, detail);
	}
	uptimeReading() {
		const seconds = finiteOrNull(this.state.uptimeSeconds);
		if (seconds === null) {
			return null;
		}
		const text = formatLocaleSpan(seconds * MS_PER_SECOND, 'days', 'minutes');
		return fixedReading('uptime', 'clock', this.word('reading-uptime'), text, text);
	}
	/*
	 * The readings in order, split into gauges (a bar) and figures (the
	 * operating system first), and the window's rows for the figures. A reading
	 * with nothing given drops out.
	 */
	syncReadings() {
		const readings = [
			this.cpuReading(),
			this.memoryReading(),
			this.storageReading(),
			this.temperatureReading(),
			this.networkReading(),
			this.batteryReading(),
			this.uptimeReading(),
		].filter(isReading);
		const figures = readings.filter(isFigure);
		this.assignState({
			gauges: readings.filter(isGauge),
			figures: [
				this.osFigure(),
				...figures,
			].filter(isReading),
			figureDetails: figures.map(detailRowOf),
		});
	}
	// The window's device rows. The AI rows are not drawn, so they are not built.
	syncDetails() {
		const device = this.state.device;
		const rows = [];
		pushDetail(rows, this.word('detail-name'), this.deviceName());
		if (blank(device?.kind) === false) {
			pushDetail(rows, this.word('detail-type'), this.deviceTypeLabel());
		}
		pushDetail(rows, this.word('detail-vendor'), textOf(device?.vendor).trim());
		pushDetail(rows, this.word('detail-model'), textOf(device?.model).trim(), true);
		pushDetail(rows, this.word('detail-os'), this.osText());
		pushDetail(rows, this.word('detail-id'), textOf(this.state.id).trim(), true, true);
		pushDetail(rows, this.word('detail-status'), this.phaseLabel());
		pushDetail(rows, this.word('detail-added'), formatLocaleStamp(this.state.createdAt));
		pushDetail(rows, this.word('detail-seen'), formatLocaleStamp(this.state.lastEventAt));
		this.state.details = rows;
	}
	// ── Template parts ──────────────────────────────────────────────────────
	gaugesHidden() {
		return this.state.gauges.length === 0;
	}
	figuresHidden() {
		return this.state.figures.length === 0;
	}
	figureDetailsHidden() {
		return this.state.figureDetails.length === 0;
	}
	factsHidden() {
		return this.gaugesHidden() && this.figuresHidden();
	}
	readingsHidden() {
		return this.gaugesHidden() && this.figureDetailsHidden();
	}
	readingKey(item) {
		return item.key;
	}
	// One figure: its glyph and value, named for the screen reader and in its tooltip. componentPartial, not componentHTML: tooltip= is a behavior.
	figureCell(item) {
		return componentPartial`<li class="hardware-figure" data-direction="row" data-align="center" data-gap="xs" data-key=${item.key} tooltip=${item.tip} tooltipVerbatim>
			<ui-icon data-shrink="0" .state.name=${item.icon} .state.size=${'sm'}></ui-icon>
			<span class="visually-hidden">${item.label}</span>
			<span class="hardware-figure-value truncate">${item.text}</span>
		</li>`;
	}
	// One gauge: its glyph, name and value on one line over its bar. The card and the window draw the same cell.
	gaugeCell(item) {
		return componentPartial`<li class="hardware-gauge" data-direction="column" data-gap="2xs" data-key=${item.key} tooltip=${item.detail} tooltipVerbatim>
			<span class="hardware-gauge-head" data-direction="row" data-align="center" data-gap="xs">
				<ui-icon data-shrink="0" .state.name=${item.icon} .state.size=${'sm'}></ui-icon>
				<span class="hardware-gauge-label truncate">${item.label}</span>
				<span class="hardware-gauge-value">${item.text}</span>
			</span>
			<ui-progress-bar class="hardware-gauge-bar" .state.value=${item.percent} .state.ramp=${'heat'} .state.showValue=${false} .state.size=${'xs'}></ui-progress-bar>
		</li>`;
	}
	/*
	 * The fold the AI worker gives its runtime row: here the figures in one row
	 * that wraps, the operating system first, then a gauge for each reading
	 * with a bar. It keeps the fold's name, so a Metro tile drops it as it
	 * drops the runtime row.
	 */
	runtimeFold() {
		return this.htmlElement`
			<div class="ai-worker-fold" data-fold="runtime">
				<div class="hardware-facts" data-direction="column" data-gap="md" ?hidden=${this.factsHidden}>
					<ul class="hardware-figures" data-role="figures" data-direction="row" data-wrap data-align="center" data-column-gap="md" data-row-gap="xs" ?hidden=${this.figuresHidden}>${this.list('figures', this.figureCell, this.readingKey)}</ul>
					<ul class="hardware-gauges" data-role="gauges" ?hidden=${this.gaugesHidden}>${this.list('gauges', this.gaugeCell, this.readingKey)}</ul>
				</div>
			</div>
		`;
	}
	// The open window: the identity, the last error, the device's rows, and the readings as the card's gauges and a row for each figure.
	bodyContent() {
		return this.htmlElement`
			<div class="ai-worker-detail" data-direction="column" data-gap="lg">
				${this.bodyIdentity}
				<ui-icon-tag data-role="error" data-align-self="start" .state.icon=${'octagon-alert'} .state.text=${this.state.lastError} .state.tone=${'danger'} .state.wrap=${true} ?hidden=${this.errorHidden}></ui-icon-tag>
				<section data-role="device" data-direction="column" data-gap="sm">
					<ui-text class="ai-record-label" .state.text=${this.sectionDeviceWord} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ui-detail-list .state.items=${this.state.details} .state.wrap=${true}></ui-detail-list>
				</section>
				<section data-role="readings" data-direction="column" data-gap="sm" ?hidden=${this.readingsHidden}>
					<ui-text class="ai-record-label" .state.text=${this.sectionReadingsWord} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ul class="hardware-gauges" data-role="gauges" ?hidden=${this.gaugesHidden}>${this.list('gauges', this.gaugeCell, this.readingKey)}</ul>
					<ui-detail-list .state.items=${this.state.figureDetails} .state.wrap=${true} ?hidden=${this.figureDetailsHidden}></ui-detail-list>
				</section>
			</div>
		`;
	}
	sectionDeviceWord() {
		return this.word('section-device');
	}
	sectionReadingsWord() {
		return this.word('section-readings');
	}
}
customElements.define('ui-hardware-panel', UIHardwarePanel);
