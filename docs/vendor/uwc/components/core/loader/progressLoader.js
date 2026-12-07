/*
 * ProgressLoader — shared boot-screen loader contract.
 *
 * Members: ui-progress-bar, ui-progress-ring, ui-loading-bar, ui-progress-loader,
 * ui-progress-glow. ui-progress is an alias of ui-progress-bar.
 * Boot-screen talks only to this surface (value / min / max / indeterminate /
 * animated / running plus start, stop, reset, setProgress). label is not on
 * this base. The bar and the unified loader declare it. The ring, the glow
 * and the loading bar name themselves through aria. Visual effects stay
 * self-managed on the subclass and react to those properties.
 *
 * Author: Universal Web
 * Date: 2026-09-17
 */
import { WebComponent } from '../base.js';
import {
	clamp, isElement, isFunction, isNumber, isTrue,
} from '../utilities.js';
/**
 * WebComponent base for determinate, bar, and indeterminate loaders.
 */
export class ProgressLoader extends WebComponent {
	static state = {
		value: 0,
		min: 0,
		max: 100,
		indeterminate: false,
		animated: true,
		running: true,
	};
	static is(value) {
		return value instanceof ProgressLoader;
	}
	onConnect() {
		this.observe([
			'value',
			'min',
			'max',
			'indeterminate',
			'animated',
			'running',
		], this.syncLoaderHost);
		this.syncLoaderHost();
	}
	/**
	 * Inclusive bounds. A non-positive span becomes 1 so ratio is defined.
	 * @returns {{min:number, max:number, span:number}} Inclusive bounds and positive span.
	 */
	loaderRange() {
		const minRaw = Number(this.state.min);
		const maxRaw = Number(this.state.max);
		const min = Number.isFinite(minRaw) ? minRaw : 0;
		const max = Number.isFinite(maxRaw) ? maxRaw : 100;
		const hi = max > min ? max : min + 1;
		return {
			min,
			max: hi,
			span: hi - min,
		};
	}
	/**
	 * 0..1 fill. Indeterminate reports 0 — the subclass paints its own motion.
	 * @returns {number} Fill in 0..1. Indeterminate is 0.
	 */
	loaderRatio() {
		if (this.isIndeterminate()) {
			return 0;
		}
		const {
			min,
			span,
		} = this.loaderRange();
		return clamp((Number(this.state.value) - min) / span, 0, 1);
	}
	// The value a progressbar announces as aria-valuenow: none while indeterminate.
	loaderNow() {
		if (this.isIndeterminate()) {
			return false;
		}
		return this.state.value;
	}
	isIndeterminate() {
		return isTrue(this.state.indeterminate) || this.state.value === null;
	}
	isLoaderAnimated() {
		return this.state.animated !== false;
	}
	isLoaderRunning() {
		return this.state.running !== false;
	}
	loaderStatus() {
		if (this.isIndeterminate()) {
			return 'indeterminate';
		}
		if (this.loaderRatio() >= 1) {
			return 'complete';
		}
		return 'progressing';
	}
	syncLoaderHost() {
		this.toggleAttribute('data-running', this.isLoaderRunning());
		this.toggleAttribute('data-animated', this.isLoaderAnimated());
		this.toggleAttribute('data-indeterminate', this.isIndeterminate());
	}
	emitLoaderChange(reason) {
		this.emit('progress-loader:change', {
			reason,
			value: this.state.value,
			min: this.loaderRange().min,
			max: this.loaderRange().max,
			ratio: this.loaderRatio(),
			indeterminate: this.isIndeterminate(),
			running: this.isLoaderRunning(),
			animated: this.isLoaderAnimated(),
		});
	}
	/**
	 * Resume motion. Determinate fill already follows `value`; this flags running.
	 * @returns {this} The loader, for chaining.
	 */
	start() {
		this.state.running = true;
		this.emitLoaderChange('start');
		return this;
	}
	/**
	 * Freeze motion. Fill stays where it is.
	 * @returns {this} The loader, for chaining.
	 */
	stop() {
		this.state.running = false;
		this.emitLoaderChange('stop');
		return this;
	}
	/**
	 * Return to min and freeze.
	 * @returns {this} The loader, for chaining.
	 */
	reset() {
		this.state.value = this.loaderRange().min;
		this.state.running = false;
		this.emitLoaderChange('reset');
		return this;
	}
	/**
	 * Set a determinate value on the caller's scale. Non-finite input is ignored.
	 * @param {number} value - New progress value.
	 * @returns {this} The loader, for chaining.
	 */
	setProgress(value) {
		if (!isNumber(value) || !Number.isFinite(value)) {
			return this;
		}
		const {
			min,
			max,
		} = this.loaderRange();
		this.state.value = clamp(value, min, max);
		this.state.indeterminate = false;
		this.emitLoaderChange('progress');
		return this;
	}
}
/**
 * True when `value` is a ProgressLoader or exposes the boot-screen methods.
 * @param {*} value - Candidate element.
 * @returns {boolean} Whether the value can be driven as a loader.
 */
export function isProgressLoader(value) {
	if (value instanceof ProgressLoader) {
		return true;
	}
	if (!isElement(value)) {
		return false;
	}
	return isFunction(value.start) &&
		isFunction(value.stop) &&
		isFunction(value.reset) &&
		isFunction(value.setProgress);
}
