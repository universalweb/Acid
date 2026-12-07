/**
 * <i0-component name="color-picker" tag="ui-color-picker" version="1.1.3">
 *
 * NAME: color-picker
 * TAG: ui-color-picker
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-color-picker — an inline HSL color picker. The format control is a
 * menu. A copy button left of the value writes that text.
 * showComplements adds a harmony menu. Output is modern CSS Color 4.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-color-picker
 *   .state.color=${this.state.color}
 *   .state.format=${'hex'}
 *   @color-picker:change=${this.handleColor}></ui-color-picker>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // color-picker:change detail.data is hex, rgb, rgba, hsl, hsla, alpha, format, value.
 * // color is read once, when the element connects. A later write of color does not move the picker.
 * // The event does not write state.color. value is the formatted text.
 * static state = {
 *   color: '#6366f1',
 *   picked: '',
 * };
 * handleColor(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * color-picker:change { hex:string, rgb:string, rgba:string, hsl:string, hsla:string, alpha:number, format:string, value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/copy-button/index.js';
import 'uwc/menu/index.js';
import { componentHTML, FormControl } from 'uwc';
import { isPlainObject, isString, isTrue } from 'uwc/core/utilities.js';
const HEX6 = /^#?[0-9a-fA-F]{6}$/;
const HEX_PRESET = /^#[0-9a-fA-F]{3,8}$/;
// The value field and the format menu share this list.
const FORMATS = [
	'hex',
	'rgb',
	'rgba',
	'hsl',
	'hsla',
];
/*
 * One array for every picker. A frozen array breaks the state proxy
 * (index get on a non-configurable property), so this stays a module
 * constant and is not frozen.
 */
const FORMAT_ITEMS = formatItems();
/*
 * Hue steps besides the current color. The picker color stays put;
 * these are the other stops on the wheel.
 */
const HARMONY_OFFSETS = {
	complement: [180],
	analogous: [-30, 30],
	triadic: [120, 240],
	split: [150, 210],
	square: [
		90, 180, 270,
	],
};
const HARMONY_ITEMS = [
	{
		value: 'complement',
		label: 'Complement',
		description: 'One color, 180° opposite.',
	},
	{
		value: 'analogous',
		label: 'Analogous',
		description: 'Two neighbors, 30° to either side.',
	},
	{
		value: 'triadic',
		label: 'Triadic',
		description: 'Two colors, 120° and 240° around the wheel.',
	},
	{
		value: 'split',
		label: 'Split complement',
		description: 'Two colors, 150° and 210°, beside the opposite.',
	},
	{
		value: 'square',
		label: 'Square',
		description: 'Three colors, 90°, 180°, and 270°.',
	},
];
function formatItems() {
	const items = [];
	const count = FORMATS.length;
	for (let index = 0; index < count; index += 1) {
		const format = FORMATS[index];
		items.push({
			value: format,
			label: format.toUpperCase(),
		});
	}
	return items;
}
function wrapHue(hue) {
	const turned = hue % 360;
	if (turned < 0) {
		return turned + 360;
	}
	return turned;
}
function clampAlpha(value) {
	return Math.min(100, Math.max(0, Math.round(value)));
}
function toHexChannel(value) {
	return Math.round(value * 255).toString(16).padStart(2, '0');
}
// HSL → linear RGB in the 0..1 unit range — the shared core for both the hex and
// the 0..255 RGB conversions, so the channel maths lives in exactly one place.
function hslToRgbUnit(hue, saturation, lightness) {
	const sat = saturation / 100;
	const light = lightness / 100;
	const chroma = (1 - Math.abs((2 * light) - 1)) * sat;
	const huePrime = hue / 60;
	const second = chroma * (1 - Math.abs((huePrime % 2) - 1));
	let red = 0;
	let green = 0;
	let blue = 0;
	if (huePrime < 1) {
		red = chroma;
		green = second;
	} else if (huePrime < 2) {
		red = second;
		green = chroma;
	} else if (huePrime < 3) {
		green = chroma;
		blue = second;
	} else if (huePrime < 4) {
		green = second;
		blue = chroma;
	} else if (huePrime < 5) {
		red = second;
		blue = chroma;
	} else {
		red = chroma;
		blue = second;
	}
	const match = light - (chroma / 2);
	return [
		red + match, green + match, blue + match,
	];
}
function hslToHex(hue, saturation, lightness) {
	const [
		red,
		green,
		blue,
	] = hslToRgbUnit(hue, saturation, lightness);
	return `#${toHexChannel(red)}${toHexChannel(green)}${toHexChannel(blue)}`;
}
function hslToRgb(hue, saturation, lightness) {
	const unit = hslToRgbUnit(hue, saturation, lightness);
	return [
		Math.round(unit[0] * 255),
		Math.round(unit[1] * 255),
		Math.round(unit[2] * 255),
	];
}
// 0..255 RGB → [hue, saturation%, lightness%]. The shared core for hex parsing
// and the channel field parser.
function rgbToHsl(red255, green255, blue255) {
	const red = red255 / 255;
	const green = green255 / 255;
	const blue = blue255 / 255;
	const max = Math.max(red, green, blue);
	const min = Math.min(red, green, blue);
	const delta = max - min;
	let hue = 0;
	if (delta !== 0) {
		if (max === red) {
			hue = ((green - blue) / delta) % 6;
		} else if (max === green) {
			hue = ((blue - red) / delta) + 2;
		} else {
			hue = ((red - green) / delta) + 4;
		}
		hue = Math.round(hue * 60);
		if (hue < 0) {
			hue += 360;
		}
	}
	const lightness = (max + min) / 2;
	const saturation = delta === 0 ? 0 : delta / (1 - Math.abs((2 * lightness) - 1));
	return [
		hue, Math.round(saturation * 100), Math.round(lightness * 100),
	];
}
function hexToHsl(hex) {
	const clean = hex.replace('#', '');
	return rgbToHsl(
		parseInt(clean.slice(0, 2), 16),
		parseInt(clean.slice(2, 4), 16),
		parseInt(clean.slice(4, 6), 16)
	);
}
// The saturation/value SQUARE is a standard HSV plane (white→hue left-to-right,
// hue→black top-to-bottom — see the .color-picker-sat / .color-picker-light gradients). The picker's
// source of truth is HSL, so the square converts between the two models on the
// SAME hue at its boundary: pointer XY → HSV → HSL going in, HSL → HSV to place the
// cursor going out. (Mapping XY straight onto HSL made the whole top edge read pure
// white — hsl(hue anything 100%) is white at every saturation.) Both helpers work
// in the 0..1 unit range; the call sites scale to/from the 0..100 state.
function hsvToHsl(saturation, value) {
	const lightness = value * (1 - (saturation / 2));
	const edge = Math.min(lightness, 1 - lightness);
	const satL = edge === 0 ? 0 : (value - lightness) / edge;
	return [
		satL,
		lightness,
	];
}
function hslToHsv(saturation, lightness) {
	const value = lightness + (saturation * Math.min(lightness, 1 - lightness));
	const satV = value === 0 ? 0 : 2 * (1 - (lightness / value));
	return [
		satV,
		value,
	];
}
// alpha lands as a 0..1 fraction on the fourth channel; normalise it to the 0..100
// the slider speaks. A missing 4th channel means fully opaque.
function alphaFromChannel(channel) {
	if (channel === undefined) {
		return 100;
	}
	return clampAlpha(Number(channel) * 100);
}
// Parse the value field against the ACTIVE format (hex still wins if the text is
// plainly a hex string). Returns null on anything unparseable so a half-typed
// value never corrupts the live color.
function parseColor(raw, format) {
	const text = raw.trim();
	if (format === 'hex' || text.startsWith('#')) {
		if (!HEX6.test(text)) {
			return null;
		}
		const hsl = hexToHsl(text.startsWith('#') ? text : `#${text}`);
		return {
			hue: hsl[0],
			saturation: hsl[1],
			lightness: hsl[2],
			alpha: 100,
		};
	}
	const parts = text.match(/[\d.]+/g);
	if (!parts || parts.length < 3) {
		return null;
	}
	const first = Number(parts[0]);
	const second = Number(parts[1]);
	const third = Number(parts[2]);
	if (Number.isNaN(first) || Number.isNaN(second) || Number.isNaN(third)) {
		return null;
	}
	if (format === 'rgb' || format === 'rgba') {
		const hsl = rgbToHsl(first, second, third);
		return {
			hue: hsl[0],
			saturation: hsl[1],
			lightness: hsl[2],
			alpha: alphaFromChannel(parts[3]),
		};
	}
	return {
		hue: first,
		saturation: second,
		lightness: third,
		alpha: alphaFromChannel(parts[3]),
	};
}
// A fourth channel, a slash, or an rgba/hsla name. Bare rgb()/hsl() stay opaque.
function hasAlphaComponent(raw) {
	const text = raw.trim().toLowerCase();
	if (text.startsWith('rgba') || text.startsWith('hsla')) {
		return true;
	}
	if (text.includes('/')) {
		return true;
	}
	const parts = text.match(/[\d.]+/g);
	return Boolean(parts && parts.length >= 4);
}
function notationFamily(raw) {
	const text = raw.trim().toLowerCase();
	if (text.startsWith('hsl')) {
		return 'hsl';
	}
	if (text.startsWith('rgb')) {
		return 'rgb';
	}
	return '';
}
// Pick the notation from the string itself — for the one-shot `.color` default
// and for typed input that names a color function. An alpha component selects
// rgba or hsla. Anything else is hex, and the field keeps its active format.
function detectFormat(raw) {
	const family = notationFamily(raw);
	if (!family) {
		return 'hex';
	}
	if (hasAlphaComponent(raw)) {
		return family === 'hsl' ? 'hsla' : 'rgba';
	}
	return family;
}
/*
 * A color in any notation as hue, saturation, lightness and alpha, or null when
 * it is not text or does not parse. carriesAlpha says whether the notation had
 * an alpha; an opaque one reads as alpha 100.
 */
function parseNotation(raw) {
	if (!isString(raw) || raw.trim() === '') {
		return null;
	}
	const format = detectFormat(raw);
	const parsed = parseColor(raw, format);
	if (!parsed) {
		return null;
	}
	return {
		...parsed,
		carriesAlpha: format === 'rgba' || format === 'hsla',
	};
}
function formatForTyped(raw, active) {
	const detected = detectFormat(raw);
	if (detected !== 'hex') {
		return detected;
	}
	const text = raw.trim();
	if (text.startsWith('#') || HEX6.test(text)) {
		return 'hex';
	}
	if (hasAlphaComponent(raw)) {
		if (active === 'rgb' || active === 'rgba') {
			return 'rgba';
		}
		if (active === 'hsl' || active === 'hsla') {
			return 'hsla';
		}
	}
	return active;
}
export class UIColorPicker extends FormControl {
	static url = import.meta.url;
	static styles = {
		colorPicker: './index.css',
	};
	static state = {
		hue: 210,
		saturation: 78,
		lightness: 56,
		alpha: 100,
		format: 'hex',
		/*
		 * Off until the host asks. The harmony menu and its swatches
		 * stay out of the picker otherwise.
		 */
		showComplements: false,
		harmony: 'complement',
		// A starting color in any notation — parsed into the HSL+alpha source of
		// truth once, on mount (see applyDefaultColor). Empty = use hue/sat/light.
		color: '',
		presets: [
			'#ef4444',
			'#f59e0b',
			'#eab308',
			'#22c55e',
			'#14b8a6',
			'#06b6d4',
			'#3b82f6',
			'#6366f1',
			'#8b5cf6',
			'#ec4899',
			'#f43f5e',
			'#64748b',
		],
	};
	/*
	 * The seed lands before the first paint, once per element, so a picker
	 * moved to another place keeps its color. The reset snapshot is taken
	 * after it, and every key of the color publishes the form value.
	 */
	onConnect() {
		super.onConnect();
		if (this.seeded !== true) {
			this.seeded = true;
			this.applyDefaultColor();
		}
		this.captureResetValue();
		this.observe([
			'hue',
			'saturation',
			'lightness',
			'alpha',
			'format',
		], this.syncFormControl);
		this.syncFormControl();
	}
	onMount() {
		super.onMount();
		this.pointerDrag(this.refs.square, {
			threshold: 0,
			onPress: this.handleSquarePress,
			onMove: this.handleSquareMove,
		});
		this.reflectValue();
		this.syncActiveSwatch();
		this.observe([
			'hue',
			'saturation',
			'lightness',
		], this.syncActiveSwatch);
	}
	/*
	 * Seed the HSL+alpha state from a `.color` default in any notation, once.
	 * The parsed alpha is adopted only when the notation carried one (rgba/hsla),
	 * so a separate `.alpha` default still wins for the opaque notations. Format
	 * stays the caller's; the notation does not replace it.
	 */
	applyDefaultColor() {
		const parsed = parseNotation(this.state.color);
		if (!parsed) {
			return;
		}
		const next = {
			hue: parsed.hue,
			saturation: parsed.saturation,
			lightness: parsed.lightness,
		};
		if (parsed.carriesAlpha) {
			next.alpha = parsed.alpha;
		}
		this.assignState(next);
	}
	/**
	 * The color in the active format, as the value field shows it.
	 * @returns {string} The formatted color.
	 */
	readValue() {
		return this.formatValue();
	}
	/**
	 * A color in any notation, alpha included (an opaque one is alpha 100). It
	 * moves the picker without an event, and the format stays the picker's, so
	 * the value reads back in that format. Text that does not parse is ignored.
	 * @param {*} next - The color.
	 * @returns {void}
	 */
	writeValue(next) {
		const parsed = parseNotation(next);
		if (!parsed) {
			return;
		}
		this.assignState({
			hue: parsed.hue,
			saturation: parsed.saturation,
			lightness: parsed.lightness,
			alpha: parsed.alpha,
		});
		this.reflectValue();
	}
	/**
	 * The reset snapshot is the picker's own model, so a reset puts back the
	 * exact color and format. The platform restore state is the formatted text.
	 * @returns {object} hue, saturation, lightness, alpha and format.
	 */
	formState() {
		return {
			hue: this.state.hue,
			saturation: this.state.saturation,
			lightness: this.state.lightness,
			alpha: this.state.alpha,
			format: this.state.format,
		};
	}
	/**
	 * A snapshot puts the model back as it was. A platform restore is the
	 * formatted text, read as a written value. No event.
	 * @param {object|string|FormData|null} state - The snapshot or the restore.
	 * @returns {void}
	 */
	restoreFormState(state) {
		if (isPlainObject(state)) {
			this.assignState(state);
			this.reflectValue();
			return;
		}
		super.restoreFormState(state);
	}
	hexValue() {
		return hslToHex(this.state.hue, this.state.saturation, this.state.lightness);
	}
	alphaFraction() {
		return clampAlpha(this.state.alpha) / 100;
	}
	// Opaque base — for the `hsl` payload key and the hue-slider thumb backdrop.
	cssColor() {
		return `hsl(${this.state.hue} ${this.state.saturation}% ${this.state.lightness}%)`;
	}
	// Alpha-aware — drives the preview swatch over its checkerboard.
	cssColorAlpha() {
		return `hsl(${this.state.hue} ${this.state.saturation}% ${this.state.lightness}% / ${this.alphaFraction()})`;
	}
	// The value field's text in the active format.
	formatValue() {
		const {
			hue, saturation, lightness, format,
		} = this.state;
		if (format === 'hsl') {
			return this.cssColor();
		}
		if (format === 'hsla') {
			return this.cssColorAlpha();
		}
		if (format === 'rgb' || format === 'rgba') {
			const [
				red,
				green,
				blue,
			] = hslToRgb(hue, saturation, lightness);
			if (format === 'rgba') {
				return `rgb(${red} ${green} ${blue} / ${this.alphaFraction()})`;
			}
			return `rgb(${red} ${green} ${blue})`;
		}
		return this.hexValue();
	}
	hueLayerStyle() {
		return `background-color: hsl(${this.state.hue} 100% 50%)`;
	}
	cursorStyle() {
		const [
			satV,
			valV,
		] = hslToHsv(this.state.saturation / 100, this.state.lightness / 100);
		return `left: ${satV * 100}%; top: ${(1 - valV) * 100}%`;
	}
	previewStyle() {
		return `--color-picker-color: ${this.cssColorAlpha()}`;
	}
	// Both sliders inherit these: hue thumb = opaque `--color-picker-alpha-color`,
	// alpha thumb = current color at alpha (`--color-picker-color`) over the checkerboard.
	colorVars() {
		return `--color-picker-color: ${this.cssColorAlpha()}; --color-picker-alpha-color: ${this.cssColor()}`;
	}
	// The alpha track fades transparent → the current opaque color (over the
	// checkerboard baked into the CSS), so the dial reads as a transparency ramp.
	alphaTrackStyle() {
		return `--color-picker-alpha-color: ${this.cssColor()}; --color-picker-color: ${this.cssColorAlpha()}`;
	}
	renderSwatch(hex) {
		return componentHTML`<button type="button" class="color-picker-swatch" data-color=${hex} style=${`background:${hex}`} aria-label=${hex}></button>`;
	}
	// One source for the emitted payload. `hex` (6-digit) and `hsl` keep their
	// original meaning for existing consumers; alpha-aware forms are additive.
	colorPayload() {
		const [
			red,
			green,
			blue,
		] = hslToRgb(this.state.hue, this.state.saturation, this.state.lightness);
		const fraction = this.alphaFraction();
		return {
			hex: this.hexValue(),
			rgb: `rgb(${red} ${green} ${blue})`,
			rgba: `rgb(${red} ${green} ${blue} / ${fraction})`,
			hsl: this.cssColor(),
			hsla: this.cssColorAlpha(),
			alpha: clampAlpha(this.state.alpha),
			format: this.state.format,
			value: this.formatValue(),
		};
	}
	emitChange() {
		this.reflectValue();
		this.emit('color-picker:change', this.colorPayload());
	}
	reflectValue() {
		const input = this.refs.valueinput;
		// Don't clobber the field while the user is typing in it.
		if (input && !input.matches(':focus')) {
			input.value = this.formatValue();
		}
	}
	/* Prefer list handle rows over querySelectorAll — same key as this.list('presets', …). */
	syncActiveSwatch() {
		const handle = this.list('presets');
		if (!handle) {
			return;
		}
		const hue = this.state.hue;
		const saturation = this.state.saturation;
		const lightness = this.state.lightness;
		const count = handle.size;
		for (let index = 0; index < count; index += 1) {
			const swatch = handle.at(index);
			if (!swatch) {
				continue;
			}
			const hsl = hexToHsl(swatch.dataset.color);
			const isOn = hsl[0] === hue && hsl[1] === saturation && hsl[2] === lightness;
			swatch.toggleAttribute('data-active', isOn);
		}
	}
	updateFromSquare(domEvent) {
		const square = this.refs.square;
		if (!square) {
			return;
		}
		const rect = square.getBoundingClientRect();
		const pointerX = Math.min(rect.width, Math.max(0, domEvent.clientX - rect.left));
		const pointerY = Math.min(rect.height, Math.max(0, domEvent.clientY - rect.top));
		const [
			satL,
			lightL,
		] = hsvToHsl(pointerX / rect.width, 1 - (pointerY / rect.height));
		this.assignState({
			saturation: Math.round(satL * 100),
			lightness: Math.round(lightL * 100),
		});
		this.emitChange();
	}
	// The press is the square's: no text selection starts under the drag.
	handleSquarePress(session, domEvent) {
		domEvent.preventDefault();
		this.updateFromSquare(domEvent);
	}
	handleSquareMove(session, domEvent) {
		this.updateFromSquare(domEvent);
	}
	handleHue(domEvent) {
		this.state.hue = Number(domEvent.target.value);
		this.emitChange();
	}
	handleAlpha(domEvent) {
		this.state.alpha = clampAlpha(Number(domEvent.target.value));
		this.emitChange();
	}
	handleFormatChange(domEvent) {
		const next = domEvent.detail?.data?.value;
		if (!next) {
			return;
		}
		this.state.format = next;
		this.emitChange();
	}
	handleHarmonyChange(domEvent) {
		const next = domEvent.detail?.data?.value;
		if (!HARMONY_OFFSETS[next]) {
			return;
		}
		this.state.harmony = next;
	}
	harmonyKind() {
		const kind = this.state.harmony;
		if (HARMONY_OFFSETS[kind]) {
			return kind;
		}
		return 'complement';
	}
	harmonyColors() {
		const offsets = HARMONY_OFFSETS[this.harmonyKind()];
		const colors = [];
		const count = offsets.length;
		for (let index = 0; index < count; index += 1) {
			const hue = wrapHue(this.state.hue + offsets[index]);
			colors.push(hslToHex(hue, this.state.saturation, this.state.lightness));
		}
		return colors;
	}
	harmonyHex(index) {
		const hex = this.harmonyHexes?.[index];
		if (!hex) {
			return '';
		}
		return hex;
	}
	harmonyHidden(index) {
		return this.harmonyHex(index) === '';
	}
	harmonyStyle(index) {
		const hex = this.harmonyHex(index);
		if (!hex) {
			return '';
		}
		return `background:${hex}`;
	}
	renderHarmony() {
		if (!isTrue(this.state.showComplements)) {
			return '';
		}
		/*
		 * Read the wheel here so a hue or harmony change rebuilds this
		 * block. The buttons only display the colors captured above.
		 */
		this.harmonyHexes = this.harmonyColors();
		return this.htmlElement`
			<div class="color-picker-harmony" data-direction="row" data-align="center" data-gap="xs">
				<ui-menu class="color-picker-harmony-menu" data-flex="none" data-align-self="center"
					.state.selection=${'single'}
					.state.variant=${'text'}
					.state.size=${'xs'}
					.state.items=${HARMONY_ITEMS}
					.state.value=${this.harmonyKind()}
					.state.aria.label=${'Color harmony'}
					@menu:change=${this.handleHarmonyChange}></ui-menu>
				<div class="color-picker-harmony-swatches" data-direction="row" data-align="center" data-gap="xs" @click=${this.handlePreset}>
					<button type="button" class="color-picker-swatch" ?hidden=${this.harmonyHidden(0)} data-color=${this.harmonyHex(0)} style=${this.harmonyStyle(0)} aria-label=${this.harmonyHex(0)}></button>
					<button type="button" class="color-picker-swatch" ?hidden=${this.harmonyHidden(1)} data-color=${this.harmonyHex(1)} style=${this.harmonyStyle(1)} aria-label=${this.harmonyHex(1)}></button>
					<button type="button" class="color-picker-swatch" ?hidden=${this.harmonyHidden(2)} data-color=${this.harmonyHex(2)} style=${this.harmonyStyle(2)} aria-label=${this.harmonyHex(2)}></button>
				</div>
			</div>
		`;
	}
	handleValue(domEvent) {
		const raw = domEvent.target.value;
		const format = formatForTyped(raw, this.state.format);
		const parsed = parseColor(raw, format);
		if (!parsed) {
			return;
		}
		const next = {
			hue: parsed.hue,
			saturation: parsed.saturation,
			lightness: parsed.lightness,
			alpha: parsed.alpha,
		};
		if (format !== this.state.format) {
			next.format = format;
		}
		this.assignState(next);
		// Emit WITHOUT reflectValue — rewriting the field mid-type fights the user.
		this.emit('color-picker:change', this.colorPayload());
	}
	handlePreset(domEvent) {
		const hex = domEvent.target?.dataset?.color;
		if (!hex) {
			return;
		}
		const hsl = hexToHsl(hex);
		this.assignState({
			hue: hsl[0],
			saturation: hsl[1],
			lightness: hsl[2],
		});
		this.emitChange();
	}
	render() {
		this.html`
			<div class="color-picker" data-direction="column" data-gap="sm" style=${this.colorVars} ?data-disabled=${this.controlDisabled} ?inert=${this.controlDisabled}>
				<div class="color-picker-square" #square style=${this.hueLayerStyle}>
					<span class="color-picker-sat" aria-hidden="true"></span>
					<span class="color-picker-light" aria-hidden="true"></span>
					<span class="color-picker-cursor" style=${this.cursorStyle} aria-hidden="true"></span>
				</div>
				<div class="color-picker-controls" data-direction="row" data-align="center" data-gap="xs">
					<span class="color-picker-preview" style=${this.previewStyle} aria-hidden="true"></span>
					<div class="color-picker-dials" data-direction="column" data-gap="xs">
						<input class="color-picker-hue" type="range" min="0" max="360" value=${this.state.hue} style=${this.colorVars} @input=${this.handleHue} aria-label="Hue">
						<input class="color-picker-alpha" type="range" min="0" max="100" value=${this.state.alpha} style=${this.alphaTrackStyle} @input=${this.handleAlpha} aria-label="Alpha">
					</div>
				</div>
				<div class="color-picker-value" data-direction="row" data-align="center" data-gap="xs">
					<ui-copy-button class="color-picker-copy" data-flex="none"
						.state.value=${this.formatValue()}
						.state.display=${'icon'}
						.state.size=${'xs'}
						.state.variant=${'ghost'}></ui-copy-button>
					<input class="color-picker-input" #valueinput type="text" dir="auto" spellcheck="false" @input=${this.handleValue} aria-label="Color value">
					<ui-menu class="color-picker-format" data-flex="none" data-align-self="center"
						.state.selection=${'single'}
						.state.variant=${'text'}
						.state.size=${'xs'}
						.state.items=${FORMAT_ITEMS}
						.state.value=${this.state.format}
						.state.aria.label=${'Color format'}
						@menu:change=${this.handleFormatChange}></ui-menu>
				</div>
				<div class="color-picker-presets" data-grid data-gap="xs" #presets @click=${this.handlePreset}>${this.list('presets', this.renderSwatch)}</div>
				${this.renderHarmony()}
			</div>
		`;
	}
}
customElements.define('ui-color-picker', UIColorPicker);
