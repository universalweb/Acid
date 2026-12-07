/**
 * <i0-component name="pixel-text" tag="ui-pixel-text" version="1.3.3">
 *
 * NAME: pixel-text
 * TAG: ui-pixel-text
 * CATEGORY: base>art
 * TAGS: pixel, dot matrix, led, sign, text, art, grid, squares, display, banner, hero
 * VERSION: 1.3.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-pixel-text — Text spelled in lit squares, like a dot-matrix sign,
 * with no background so it sits over any image. It is drawn in SVG with
 * only the text coloured, so it sits over any hero, and a dullColor
 * draws the rest of the board as a grid of dull squares. The board hugs
 * the text, takes a given square count, or fills its box with squares
 * of a given size; it wraps to a narrow host, and variant picks one of
 * nine looks.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-pixel-text .state.text=${'Now streaming'} .state.glow=${'sm'}></ui-pixel-text>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-heatmap
 * ui-hero-section
 * ui-text
 * ui-typewriter
 * ui-grid
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { componentPartial, WebComponent } from 'uwc';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { blank, textOf } from 'uwc/core/format/text.js';
import { noValue } from 'uwc/core/utilities.js';
import {
	layoutPixelText,
	placeOffset,
	wholeNumber,
} from './font.js';
// How the board takes its size: from the text, from a square count, or from the host's box.
const SIZINGS = new Set([
	'text',
	'count',
	'fill',
]);
const PLACES = new Set([
	'start',
	'center',
	'end',
]);
const GLOWS = new Set([
	'sm',
	'md',
	'lg',
]);
/*
 * Each look and the shape, gap and glow it gives a board whose page leaves
 * them unset. The grid looks colour the dull squares and outline strokes the
 * lit ones; those parts are in the sheet, keyed by data-variant.
 */
const VARIANTS = new Map([
	[
		'tiles', {
			radius: 0.15,
			gap: 0.25,
			glow: 'none',
		},
	],
	[
		'pixels', {
			radius: 0,
			gap: 0,
			glow: 'none',
		},
	],
	[
		'dots', {
			radius: 0.5,
			gap: 0.4,
			glow: 'none',
		},
	],
	[
		'mosaic', {
			radius: 0.3,
			gap: 0.12,
			glow: 'none',
		},
	],
	[
		'outline', {
			radius: 0.15,
			gap: 0.3,
			glow: 'none',
		},
	],
	[
		'scoreboard', {
			radius: 0,
			gap: 0.12,
			glow: 'none',
		},
	],
	[
		'lcd', {
			radius: 0.05,
			gap: 0.06,
			glow: 'none',
		},
	],
	[
		'bulbs', {
			radius: 0.5,
			gap: 0.4,
			glow: 'sm',
		},
	],
	[
		'neon', {
			radius: 0.5,
			gap: 0.3,
			glow: 'lg',
		},
	],
]);
const DEFAULT_VARIANT = 'tiles';
// Each loop and the framework class that plays it.
const LOOP_CLASSES = new Map([
	['twinkle', 'animation-pulse'],
	['pulse', 'animation-pulse'],
	['wave', 'animation-wave'],
]);
// The intros a board takes, by animation class without its prefix.
const INTROS = new Set([
	'fade-in',
	'fade-in-up',
	'fade-in-down',
	'fade-in-left',
	'fade-in-right',
	'zoom-in',
	'pop-in',
	'spring-in',
]);
// Twinkle splits the lit squares into this many groups that pulse out of step.
const TWINKLE_PHASES = 3;
// A ramp, a wave or an intro splits the text into at most this many strips, start to end.
const MAX_BANDS = 12;
const DEFAULT_SQUARE = '0.5rem';
const LEADING_ZERO = /^(-?)0\./;
const SPACES = /\s+/g;
// A board coordinate to three places, without a leading zero: path data stays short on a large board.
function unitText(value) {
	return String(Math.round(value * 1000) / 1000).replace(LEADING_ZERO, '$1.');
}
// Unset takes the fallback: Number(null) and Number('') are 0, which would read as a square corner or no gap.
function shareOf(value, fallback, maximum) {
	if (noValue(value) || value === '') {
		return fallback;
	}
	const number = Number(value);
	if (Number.isFinite(number)) {
		return Math.min(maximum, Math.max(0, number));
	}
	return fallback;
}
function placeOf(value) {
	if (PLACES.has(value)) {
		return value;
	}
	return 'center';
}
/*
 * One square's outline in board units, where a column or a row is 1: a
 * rectangle, a rectangle with rounded corners, or two arcs for a circle.
 * left and top move the pen from the square's corner to where it starts.
 */
function squareShape(size, corner) {
	const side = unitText(size);
	if (corner <= 0) {
		return {
			left: 0,
			top: 0,
			tail: `h${side}v${side}h-${side}z`,
		};
	}
	const half = size / 2;
	if (corner >= half) {
		const arc = unitText(half);
		return {
			left: 0,
			top: half,
			tail: `a${arc} ${arc} 0 1 0 ${side} 0a${arc} ${arc} 0 1 0 -${side} 0z`,
		};
	}
	const edge = unitText(size - (corner * 2));
	const radius = unitText(corner);
	const turn = `a${radius} ${radius} 0 0 1`;
	return {
		left: corner,
		top: 0,
		tail: `h${edge}${turn} ${radius} ${radius}v${edge}${turn} -${radius} ${radius}h-${edge}${turn} -${radius} -${radius}v-${edge}${turn} ${radius} -${radius}z`,
	};
}
function axisTexts(count, offset) {
	const texts = [];
	for (let index = 0; index < count; index += 1) {
		texts.push(unitText(index + offset));
	}
	return texts;
}
// A scattered group for a square of the text. It follows the text, so resizing the board never reshuffles a twinkle.
function twinklePhase(column, row) {
	return ((Math.imul(column + 1, 73856093) ^ Math.imul(row + 1, 19349663)) >>> 0) % TWINKLE_PHASES;
}
export class UIPixelText extends WebComponent {
	static url = import.meta.url;
	static styles = {
		pixelText: './index.css',
	};
	static state = {
		text: '',
		// text: the board hugs the text. count: columns × rows. fill: as many squares as fit the host's box.
		sizing: 'text',
		// count only. 0 on an axis hugs the text on that axis.
		columns: 0,
		rows: 0,
		// The look: tiles, pixels, dots, mosaic, outline, scoreboard, lcd, bulbs or neon.
		variant: DEFAULT_VARIANT,
		// One square's side, any CSS length.
		squareSize: DEFAULT_SQUARE,
		// The space between squares as a share of a square, 0 to 1. Unset takes the variant's.
		gap: null,
		// The corner as a share of a square: 0 square, 0.5 round. Unset takes the variant's.
		radius: null,
		// Squares per font pixel on each side.
		scale: 1,
		// Dull squares kept clear around the text.
		padding: 1,
		// In font pixels, so they grow with scale.
		letterSpacing: 1,
		lineSpacing: 2,
		// Wrap at spaces to the board's width: the host's in text and fill, the columns in count.
		wrap: true,
		// Drawn instead of the text when the text, wrapped or not, is wider than the board's room.
		compactText: '',
		// Where the text sits on the board, and the board in the host when it is the smaller.
		justify: 'center',
		align: 'center',
		tone: 'accent',
		// heat runs the heat ramp across the text, start to end.
		ramp: '',
		// Any CSS colour. litColor wins over tone; ramp wins over both.
		litColor: '',
		dullColor: '',
		showDull: true,
		// The dull field leaves out the text's squares, so a clear litColor shows what is behind the board.
		knockout: false,
		// none, sm, md or lg. Unset takes the variant's.
		glow: '',
		// none, twinkle, pulse or wave.
		animation: 'none',
		// An intro animation class without its prefix, played across the text from its start.
		intro: '',
		// What assistive technology reads. Empty reads the text.
		label: '',
		// An art layer beside a real heading: hidden from assistive technology, and the pointer passes through to what it covers.
		decorative: false,
		// Written by the component. The squares the host's box fits, in fill.
		boxColumns: 0,
		boxRows: 0,
		// Written by the component. The board drawn, in board units.
		viewBox: '0 0 1 1',
		viewWidth: '1',
		// The text on one line, in squares: the width the board asks of its host, whatever it draws.
		lineWidth: '1',
		minHeight: '1',
		dullPath: '',
		layers: [],
	};
	// The watch on the frame and the square probe, and their last sizes in px.
	boxWatch = null;
	frameWidth = 0;
	frameHeight = 0;
	squarePixels = 0;
	// The text placed on the board, kept from syncBoard for syncLayers.
	placement = null;
	onConnect() {
		super.onConnect();
		this.observe([
			'text',
			'sizing',
			'columns',
			'rows',
			'boxColumns',
			'boxRows',
			'scale',
			'padding',
			'letterSpacing',
			'lineSpacing',
			'wrap',
			'compactText',
			'justify',
			'align',
			'variant',
			'gap',
			'radius',
			'knockout',
		], this.syncBoard, {
			immediate: true,
		});
		// Colour and motion regroup the lit squares only; the dull field stays.
		this.observe([
			'ramp',
			'animation',
			'intro',
		], this.syncLayers);
		this.observe([
			'sizing',
			'variant',
			'gap',
		], this.syncBox);
		this.observe('decorative', this.syncDecorative, {
			immediate: true,
		});
	}
	onMount() {
		this.boxWatch ??= new ResizeWatch(this, 'onBoxResize');
		this.boxWatch.observe(this.refs.frame);
		this.boxWatch.observe(this.refs.unit);
	}
	onDisconnect() {
		this.boxWatch?.disconnect();
	}
	// A layer over a hero or a picture must not take the clicks meant for what it covers.
	syncDecorative() {
		this.toggleAttribute('data-decorative', this.state.decorative === true);
	}
	sizingValue() {
		if (SIZINGS.has(this.state.sizing)) {
			return this.state.sizing;
		}
		return 'text';
	}
	justifyValue() {
		return placeOf(this.state.justify);
	}
	alignValue() {
		return placeOf(this.state.align);
	}
	variantValue() {
		if (VARIANTS.has(this.state.variant)) {
			return this.state.variant;
		}
		return DEFAULT_VARIANT;
	}
	// The shape, gap and glow of the look, for whatever the page leaves unset.
	variantLook() {
		return VARIANTS.get(this.variantValue());
	}
	gapValue() {
		return shareOf(this.state.gap, this.variantLook().gap, 1);
	}
	radiusValue() {
		return shareOf(this.state.radius, this.variantLook().radius, 0.5);
	}
	glowValue() {
		const glow = blank(this.state.glow) ? this.variantLook().glow : this.state.glow;
		if (GLOWS.has(glow)) {
			return glow;
		}
		return 'none';
	}
	loopValue() {
		if (LOOP_CLASSES.has(this.state.animation)) {
			return this.state.animation;
		}
		return '';
	}
	introValue() {
		if (INTROS.has(this.state.intro)) {
			return this.state.intro;
		}
		return '';
	}
	rampValue() {
		if (this.state.ramp === 'heat') {
			return 'heat';
		}
		return '';
	}
	/*
	 * The sizes are read now and the box is written in the next frame. A new
	 * width can wrap the text onto another line, which raises the frame's min
	 * height: written inside the observer's delivery, that resizes the frame
	 * and the page around it, and the browser reports a ResizeObserver loop.
	 */
	async onBoxResize(entries) {
		const count = entries.length;
		for (let index = 0; index < count; index += 1) {
			const entry = entries[index];
			if (entry.target === this.refs.unit) {
				this.squarePixels = entry.contentRect.width;
				continue;
			}
			this.frameWidth = entry.contentRect.width;
			this.frameHeight = entry.contentRect.height;
		}
		await this.nextFrame();
		if (this.isConnected) {
			this.syncBox();
		}
	}
	/*
	 * The squares of squareSize that fit the frame: across in text and fill,
	 * so a line wraps to the host, and down in fill. Written only when they
	 * change, so a resize inside one square writes nothing.
	 */
	syncBox() {
		const sizing = this.sizingValue();
		if (sizing === 'count' || this.squarePixels <= 0) {
			return;
		}
		const gapPixels = this.squarePixels * this.gapValue();
		const pitch = this.squarePixels + gapPixels;
		const columns = Math.floor(((this.frameWidth + gapPixels) / pitch) + 0.001);
		if (columns !== this.state.boxColumns) {
			this.state.boxColumns = columns;
		}
		if (sizing !== 'fill') {
			return;
		}
		const rows = Math.floor(((this.frameHeight + gapPixels) / pitch) + 0.001);
		if (rows !== this.state.boxRows) {
			this.state.boxRows = rows;
		}
	}
	// The squares a line may take: the board less its padding. 0 is no limit: a hugging count board, or a box not yet measured.
	lineRoom(sizing, columnsGiven, padding) {
		let board = columnsGiven;
		if (sizing !== 'count') {
			board = this.state.boxColumns;
		}
		return Math.max(0, board - (padding * 2));
	}
	/*
	 * The text laid out for the room a line has: on one line when it fits,
	 * wrapped at spaces when it does not and wrap is on, and compactText in its
	 * place when even that is wider than the room.
	 */
	fitLayout(full, options, room) {
		if (room <= 0 || full.columns <= room) {
			return full;
		}
		const wrap = this.state.wrap !== false;
		let layout = full;
		if (wrap) {
			layout = layoutPixelText(this.state.text, {
				...options,
				maxColumns: room,
			});
		}
		if (layout.columns <= room || blank(this.state.compactText)) {
			return layout;
		}
		return layoutPixelText(this.state.compactText, {
			...options,
			maxColumns: wrap ? room : 0,
		});
	}
	boardCount(sizing, given, natural, measured) {
		if (given > 0) {
			return given;
		}
		if (sizing === 'fill') {
			return Math.max(1, natural, measured);
		}
		return Math.max(1, natural);
	}
	/*
	 * Lay the text out, size the board and place the text on it, then draw
	 * the dull field. One column or row is one unit of the viewBox, so a
	 * square is 1 / (1 + gap) and the last gap is cut from each edge.
	 */
	syncBoard() {
		const sizing = this.sizingValue();
		const padding = wholeNumber(this.state.padding, 1, 0);
		const gap = this.gapValue();
		let columnsGiven = 0;
		let rowsGiven = 0;
		if (sizing === 'count') {
			columnsGiven = wholeNumber(this.state.columns, 0, 0);
			rowsGiven = wholeNumber(this.state.rows, 0, 0);
		}
		const options = {
			scale: this.state.scale,
			letterSpacing: this.state.letterSpacing,
			lineSpacing: this.state.lineSpacing,
			justify: this.justifyValue(),
		};
		const full = layoutPixelText(this.state.text, options);
		const layout = this.fitLayout(full, options, this.lineRoom(sizing, columnsGiven, padding));
		const naturalColumns = layout.columns + (padding * 2);
		const naturalRows = layout.rows + (padding * 2);
		const columns = this.boardCount(sizing, columnsGiven, naturalColumns, this.state.boxColumns);
		const rows = this.boardCount(sizing, rowsGiven, naturalRows, this.state.boxRows);
		const size = 1 / (1 + gap);
		const spare = 1 - size;
		const shape = squareShape(size, size * this.radiusValue());
		const viewWidth = unitText(columns - spare);
		this.placement = {
			layout,
			columns,
			rows,
			left: placeOffset(this.justifyValue(), columns - layout.columns, padding),
			top: placeOffset(this.alignValue(), rows - layout.rows, padding),
			xs: axisTexts(columns, shape.left),
			ys: axisTexts(rows, shape.top),
			tail: shape.tail,
			viewBox: `0 0 ${viewWidth} ${unitText(rows - spare)}`,
		};
		this.state.viewBox = this.placement.viewBox;
		this.state.viewWidth = viewWidth;
		// A text board asks for its text on one line, so a host sized by its content widens again after a wrap.
		this.state.lineWidth = sizing === 'text' ? unitText(Math.max(columns, full.columns + (padding * 2)) - spare) : viewWidth;
		this.state.minHeight = unitText(Math.max(1, naturalRows) - spare);
		this.state.dullPath = this.drawDull();
		this.syncLayers();
	}
	/*
	 * Every square of the board in one path, clear until dullColor colours it.
	 * The lit layers draw over it, so a dimmed square shows the dull one under
	 * it. knockout leaves the text's squares out, so the lit colour sits on
	 * whatever is behind the board.
	 */
	drawDull() {
		const placement = this.placement;
		const skipped = this.state.knockout === true ? this.textSquares() : null;
		let path = '';
		for (let row = 0; row < placement.rows; row += 1) {
			const rowText = placement.ys[row];
			for (let column = 0; column < placement.columns; column += 1) {
				if (skipped?.has((row * placement.columns) + column)) {
					continue;
				}
				path += `M${placement.xs[column]} ${rowText}${placement.tail}`;
			}
		}
		return path;
	}
	// Whether a square is on the board: a text larger than a counted board is cut at its edges.
	onBoard(column, row) {
		const placement = this.placement;
		return column >= 0 && row >= 0 && column < placement.columns && row < placement.rows;
	}
	// The board squares the text covers, each as row × columns + column.
	textSquares() {
		const placement = this.placement;
		const covered = new Set();
		const cells = placement.layout.cells;
		const cellCount = cells.length;
		for (let index = 0; index < cellCount; index += 1) {
			const column = cells[index].column + placement.left;
			const row = cells[index].row + placement.top;
			if (this.onBoard(column, row)) {
				covered.add((row * placement.columns) + column);
			}
		}
		return covered;
	}
	/*
	 * Group the lit squares into layers, one path each. One layer by default;
	 * a ramp, a wave or an intro splits the text into strips start to end,
	 * and twinkle splits each strip into three scattered groups.
	 */
	syncLayers() {
		const placement = this.placement;
		if (!placement) {
			return;
		}
		const loop = this.loopValue();
		const intro = this.introValue();
		const ramp = this.rampValue();
		const textColumns = placement.layout.columns;
		let bandCount = 1;
		if (ramp !== '' || loop === 'wave' || intro !== '') {
			bandCount = Math.max(1, Math.min(MAX_BANDS, textColumns));
		}
		let phaseCount = 1;
		if (loop === 'twinkle') {
			phaseCount = TWINKLE_PHASES;
		}
		const paths = new Array(bandCount * phaseCount).fill('');
		const cells = placement.layout.cells;
		const cellCount = cells.length;
		for (let index = 0; index < cellCount; index += 1) {
			const cell = cells[index];
			const column = cell.column + placement.left;
			const row = cell.row + placement.top;
			if (!this.onBoard(column, row)) {
				continue;
			}
			const band = Math.min(bandCount - 1, Math.floor((cell.column * bandCount) / textColumns));
			let phase = 0;
			if (phaseCount > 1) {
				phase = twinklePhase(cell.column, cell.row);
			}
			paths[(band * phaseCount) + phase] += `M${placement.xs[column]} ${placement.ys[row]}${placement.tail}`;
		}
		const layerClass = blank(LOOP_CLASSES.get(loop)) ? 'pixel-text-layer' : `pixel-text-layer ${LOOP_CLASSES.get(loop)}`;
		const artClass = intro === '' ? 'pixel-text-art' : `pixel-text-art animation-${intro}`;
		const layers = [];
		const slotCount = paths.length;
		for (let slot = 0; slot < slotCount; slot += 1) {
			if (paths[slot] === '') {
				continue;
			}
			const band = Math.floor(slot / phaseCount);
			const phase = slot % phaseCount;
			const level = bandCount > 1 ? unitText(band / (bandCount - 1)) : '0';
			layers.push({
				key: `b${band}p${phase}`,
				d: paths[slot],
				viewBox: placement.viewBox,
				layerClass,
				artClass,
				loop,
				ramp,
				style: `--pixel-text-band: ${band}; --pixel-text-bands: ${bandCount}; --pixel-text-phase: ${phase}; --ramp-level: ${level}`,
			});
		}
		this.state.layers = layers;
	}
	frameStyle() {
		const square = blank(this.state.squareSize) ? DEFAULT_SQUARE : textOf(this.state.squareSize).trim();
		let style = `--pixel-text-square: ${square}; --pixel-text-gap: ${this.gapValue()}; --pixel-text-view-width: ${this.state.viewWidth}; --pixel-text-line-width: ${this.state.lineWidth}; --pixel-text-min-height: ${this.state.minHeight}`;
		if (!blank(this.state.litColor)) {
			style += `; --pixel-text-lit: ${textOf(this.state.litColor).trim()}`;
		}
		if (!blank(this.state.dullColor)) {
			style += `; --pixel-text-dull: ${textOf(this.state.dullColor).trim()}`;
		}
		return style;
	}
	boardRole() {
		if (this.state.decorative === true) {
			return '';
		}
		return 'img';
	}
	boardHidden() {
		if (this.state.decorative === true) {
			return 'true';
		}
		return '';
	}
	boardLabel() {
		if (this.state.decorative === true) {
			return '';
		}
		if (!blank(this.state.label)) {
			return textOf(this.state.label).trim();
		}
		return String(this.state.text ?? '').replace(SPACES, ' ').trim();
	}
	litLayer(layer) {
		return componentPartial`
			<div class=${layer.layerClass} part="lit" data-loop=${layer.loop} data-ramp=${layer.ramp} style=${layer.style}>
				<svg class=${layer.artClass} viewBox=${layer.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d=${layer.d}></path></svg>
			</div>
		`;
	}
	/*
	 * The board is as wide as the text on one line and holds the drawing: the
	 * dull field, in flow, gives it its height, and the lit layers cover it.
	 * A wrapped or compact text draws narrower than the board, so the host
	 * still asks for the full line. In fill the board covers the frame
	 * instead, so the squares never size the box that sizes them. The dull path
	 * stays a hidden attribute (keep:svg): a part rooted at a path would parse
	 * outside SVG and draw nothing.
	 */
	render() {
		this.html`
			<div class="pixel-text" #frame part="frame" data-direction="row" data-justify=${this.justifyValue} data-align=${this.alignValue} data-sizing=${this.sizingValue} data-variant=${this.variantValue} data-glow=${this.glowValue} data-tone=${this.state.tone} style=${this.frameStyle}>
				<div class="pixel-text-board" part="board" role=${this.boardRole} aria-label=${this.boardLabel} aria-hidden=${this.boardHidden} data-direction="row" data-justify=${this.justifyValue}>
					<div class="pixel-text-drawing">
						<svg class="pixel-text-dull" part="dull" viewBox=${this.state.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path ?hidden=${this.state.showDull === false} d=${this.state.dullPath}></path></svg>
						${this.list('layers', this.litLayer)}
					</div>
				</div>
				<span class="pixel-text-unit" #unit aria-hidden="true"></span>
			</div>
		`;
	}
}
customElements.define('ui-pixel-text', UIPixelText);
