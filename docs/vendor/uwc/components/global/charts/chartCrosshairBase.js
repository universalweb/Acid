/*
	DESCRIPTION: UICrosshairChart — what every chart's marks share: the X and Y
	crosshair of a point chart and the keyboard walk over the marks. UIChart
	extends it, and so does ui-sparkline, which draws without the chart shell.
	Marks: markRows() returns the rows the chart's marks paint from, in its view
	box, each with its selection key, and its summary: the words that name the
	mark whether or not its tooltip shows. markCandidates() narrows them to the ones a
	pointer or a key may land on. selectMark(domEvent, row) runs the click the
	mark itself uses, so a key reports the same payload as a press on the mark.
	Keys: while state.keyboard is on and a mark can be reached, the plot area is
	one Tab stop. Its template binds role, tabindex, aria-roledescription and
	aria-describedby to plotRole, plotTabIndex, plotRoleDescription and
	plotKeyHint, with handlePlotKeydown and handlePlotFocusOut, and the chart
	places renderKeyStatus(), the live region that reads the mark out. The
	arrows walk the marks (chartKeys.js, static keyWalk), Home and End go to the
	ends, Enter or Space selects the mark under the cursor, and Escape puts the
	cursor away. The first key shows the cursor where the reader last left it
	(a press moves that place), else on the selected mark, else on the first one.
	A press never shows it, and focus leaving the plot puts it away.
	state.cursorKey names the mark; a chart folds markCursor(key) into its rows
	in its paint pass and binds data-cursor, which chart-select.css rings. A
	chart whose crosshair is on moves the guides and the tooltip to the mark
	instead, as a pointer does, and the pointer and the keys share that place.
	Crosshair: a host opts in by spreading chartCrosshairStateDefaults into its
	state. It binds handleCrosshairMove, handleCrosshairLeave and
	handleCrosshairClick on its plot, with data-crosshair and data-crosshair-hit,
	paints renderCrosshair() over its marks and calls followCrosshair() after
	each repaint.
	Geometry is the host's. crosshairViewSize() is its view box and plotBox the
	plot inside it. static crosshairFit says how that box meets the plot: meet
	scales both axes by one factor (the chart shell), none stretches each axis
	on its own (a sparkline). A meet layer draws in the view box's own units,
	and a none layer has no viewBox, so its lengths are shares of the box and
	its ring stays round.
	Motion: the guides and the ring glide from one snapped point to the next on
	translate, and the layer fades in and out. A pointer that comes back places
	them at once. The tooltip anchors to a ring that does not move, so it opens
	at the point and slides on its own.
*/
import { WebComponent } from 'uwc';
import {
	hideTooltipFor,
	showTooltipFor,
	tooltipName,
} from 'uwc/core/tooltips/tooltip-service.js';
import {
	nearestMark,
	normalizeCrosshair,
	viewPoint,
} from './chartCrosshair.js';
import {
	stepMark,
	WALK_KEYS,
} from './chartKeys.js';
/* What a reader hears on reaching the plot: how the keys move and select. */
const KEY_HINT = 'Use the arrow keys to move between marks, and Enter or Space to select one.';
export class UICrosshairChart extends WebComponent {
	static state = {
		/* The plot area is one Tab stop whose arrow keys walk the marks. false leaves the chart to the pointer (a layer inside another chart). */
		keyboard: true,
		/* The mark the keyboard cursor is on, '' while the cursor is away. */
		cursorKey: '',
		/* What the live region last read out. */
		keyStatus: '',
	};
	/* How the arrows walk the marks: spatial, series or order (chartKeys.js). */
	static keyWalk = 'spatial';
	/* A strip of like samples (the sparkline, the spark track) reads each mark's place with its words. */
	static readPlace = false;
	/* The mark the keys start from when the cursor comes back: the last one it was on, or the last one pressed. */
	cursorAnchor = '';
	/* Column snap unless a subclass (scatter) names distance. */
	static crosshairSnap = 'column';
	/* An instance may swap the axis (horizontal bars snap by row). */
	crosshairSnap() {
		return this.constructor.crosshairSnap;
	}
	/* meet: the view box keeps its aspect in the plot. none: it stretches to the plot. */
	static crosshairFit = 'meet';
	/* Opt-in: a chart that did not spread chartCrosshairStateDefaults has no mode. */
	crosshairOn() {
		if (this.state.crosshair == null || this.state.crosshair === '') {
			return false;
		}
		return normalizeCrosshair(this.state.crosshair) !== 'none';
	}
	crosshairHit() {
		return this.crosshairOn() && this.state.crosshairKey !== '';
	}
	/*
	 * The rows the chart's marks paint from, in its view box: each with its
	 * selection key, its geometry (cx and cy, or x, y, width and height), and its
	 * summary, tip, readout and color where it has them. The summary is what the
	 * live region reads, so a chart whose tips can be off still names its marks.
	 */
	markRows() {
		return [];
	}
	/* The rows a pointer or a key may land on. A chart narrows them (UIChart: the lit legend series). */
	markCandidates() {
		return this.markRows();
	}
	/* Subclasses route this to the click handler the mark itself uses. */
	selectMark(domEvent, row) {
	}
	/* The view box the marks are drawn in. A host returns its own. */
	crosshairViewSize() {
		return {
			width: 0,
			height: 0,
		};
	}
	stretchesCrosshair() {
		return this.constructor.crosshairFit === 'none';
	}
	/* A stretched layer has no viewBox: its lengths are shares of the plot box. */
	crosshairViewBox() {
		if (this.stretchesCrosshair()) {
			return '';
		}
		const view = this.crosshairViewSize();
		return `0 0 ${view.width} ${view.height}`;
	}
	/**
	 * A length in the crosshair layer: view box units, or a share of the layer
	 * when the plot stretches. One user unit is one px in SVG.
	 * @param {number} value - Position in view box units.
	 * @param {number} extent - The view box size on that axis.
	 * @returns {string} An SVG length.
	 */
	crosshairLength(value, extent) {
		const position = Number(value) || 0;
		if (!this.stretchesCrosshair()) {
			return `${position}px`;
		}
		if (!(extent > 0)) {
			return '0%';
		}
		return `${(position / extent) * 100}%`;
	}
	crosshairLengthX(value) {
		return this.crosshairLength(value, this.crosshairViewSize().width);
	}
	crosshairLengthY(value) {
		return this.crosshairLength(value, this.crosshairViewSize().height);
	}
	/* The mode hides a guide; the snapped key only fades the layer. */
	hideCrosshairX() {
		const mode = normalizeCrosshair(this.state.crosshair);
		return mode === 'y' || mode === 'none';
	}
	hideCrosshairY() {
		const mode = normalizeCrosshair(this.state.crosshair);
		return mode === 'x' || mode === 'none';
	}
	/* The layer stays mounted so a chart that starts off still has it when the mode is switched on. */
	hideCrosshair() {
		return !this.crosshairOn();
	}
	crosshairRadius(row) {
		return row?.ring || 6;
	}
	crosshairTop() {
		return this.crosshairLengthY(this.state.plotBox?.top ?? 0);
	}
	crosshairBottom() {
		return this.crosshairLengthY(this.state.plotBox?.bottom ?? 0);
	}
	crosshairLeft() {
		return this.crosshairLengthX(this.state.plotBox?.left ?? 0);
	}
	crosshairRight() {
		return this.crosshairLengthX(this.state.plotBox?.right ?? 0);
	}
	crosshairAnchorX() {
		return this.crosshairLengthX(this.state.crosshairX);
	}
	crosshairAnchorY() {
		return this.crosshairLengthY(this.state.crosshairY);
	}
	crosshairXStyle() {
		return `translate:${this.crosshairAnchorX()} 0`;
	}
	crosshairYStyle() {
		return `translate:0 ${this.crosshairAnchorY()}`;
	}
	crosshairPointStyle() {
		const color = this.state.crosshairColor || 'currentColor';
		return `--chart-crosshair-mark:${color};translate:${this.crosshairAnchorX()} ${this.crosshairAnchorY()}`;
	}
	crosshairReadout(row) {
		if (!row) {
			return '';
		}
		return row.readout || row.tip || '';
	}
	handleCrosshairMove(domEvent) {
		if (!this.crosshairOn()) {
			return;
		}
		const row = this.crosshairRowAt(domEvent);
		if (!row) {
			this.handleCrosshairLeave();
			return;
		}
		if (row.key === this.state.crosshairKey) {
			return;
		}
		this.snapCrosshair(row);
	}
	/* The guides, the ring and the tooltip go to a mark: the pointer's and the keys' one move. */
	snapCrosshair(row) {
		this.assignState({
			// A pointer that comes back places the guides at once; the next point glides.
			crosshairGlide: this.state.crosshairKey !== '',
			crosshairKey: row.key,
			crosshairX: row.cx,
			crosshairY: row.cy,
			crosshairTip: this.crosshairReadout(row),
			crosshairColor: row.color || '',
			crosshairR: this.crosshairRadius(row),
		});
		showTooltipFor(this.refs.crosshair_point);
	}
	handleCrosshairLeave() {
		if (!this.state.crosshairKey) {
			return;
		}
		this.assignState({
			crosshairKey: '',
			crosshairTip: '',
			crosshairColor: '',
		});
		hideTooltipFor(this.refs.crosshair_point);
	}
	/*
	 * A click selects the point the guides show. A click reports whole pixels
	 * and a move does not, so resolving again could pick the neighbour on a
	 * column edge. Touch has no prior move, so its tap resolves its own row.
	 */
	handleCrosshairClick(domEvent) {
		if (!this.crosshairOn()) {
			return;
		}
		/* A mark that received the click already runs its own handler. With
		   [data-crosshair] the mark has no hit testing, so this is the plot. */
		const target = domEvent.target;
		if (target && (target.getAttribute('data-mark') || target.classList.contains('chart-series-stroke'))) {
			return;
		}
		const row = this.markRowFor(this.state.crosshairKey) ?? this.crosshairRowAt(domEvent);
		if (!row) {
			return;
		}
		this.selectMark(domEvent, row);
	}
	/* The mark row a key names, or null when the marks no longer hold it. */
	markRowFor(key) {
		const marks = this.markRows();
		const index = markIndex(marks, key);
		return index === -1 ? null : marks[index];
	}
	crosshairRowAt(domEvent) {
		const layer = this.refs.crosshair;
		if (!layer) {
			return null;
		}
		const view = this.crosshairViewSize();
		const point = viewPoint(
			layer.getBoundingClientRect(),
			view.width,
			view.height,
			domEvent.clientX,
			domEvent.clientY,
			this.constructor.crosshairFit
		);
		return nearestMark(this.markCandidates(), point.x, point.y, this.crosshairSnap());
	}
	/*
	 * After each repaint the snapped key is re-read so the guides follow the
	 * point. A repaint moves them at once: a data tween already moves them
	 * every frame, and a resize redraws the whole plot.
	 */
	followCrosshair() {
		if (!this.state.crosshairKey) {
			return;
		}
		const row = this.markRowFor(this.state.crosshairKey);
		if (!row) {
			this.handleCrosshairLeave();
			return;
		}
		const nextX = row.cx;
		const nextY = row.cy;
		const nextTip = this.crosshairReadout(row);
		const nextColor = row.color || '';
		const nextR = this.crosshairRadius(row);
		const moved = nextX !== this.state.crosshairX || nextY !== this.state.crosshairY;
		if (
			moved ||
			nextTip !== this.state.crosshairTip ||
			nextColor !== this.state.crosshairColor ||
			nextR !== this.state.crosshairR
		) {
			this.assignState({
				crosshairGlide: false,
				crosshairX: nextX,
				crosshairY: nextY,
				crosshairTip: nextTip,
				crosshairColor: nextColor,
				crosshairR: nextR,
			});
		}
		if (moved) {
			showTooltipFor(this.refs.crosshair_point);
		}
	}
	/*
	 * The guides are drawn once at the origin and moved on translate, so they
	 * can glide. The tooltip anchor sits at the point itself and does not move,
	 * so the tooltip is placed where the ring lands.
	 */
	renderCrosshair() {
		return this.htmlElement`
			<svg class="chart-crosshair" #crosshair ?hidden=${this.hideCrosshair}
				?data-shown=${this.crosshairHit} ?data-glide=${this.state.crosshairGlide}
				viewBox=${this.crosshairViewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
				<line class="chart-crosshair-x" ?hidden=${this.hideCrosshairX}
					x1="0" y1=${this.crosshairTop} x2="0" y2=${this.crosshairBottom}
					style=${this.crosshairXStyle}></line>
				<line class="chart-crosshair-y" ?hidden=${this.hideCrosshairY}
					x1=${this.crosshairLeft} y1="0" x2=${this.crosshairRight} y2="0"
					style=${this.crosshairYStyle}></line>
				<circle class="chart-crosshair-point" cx="0" cy="0" r=${this.state.crosshairR}
					style=${this.crosshairPointStyle}></circle>
				<circle class="chart-crosshair-anchor" #crosshair_point
					cx=${this.crosshairAnchorX} cy=${this.crosshairAnchorY} r=${this.state.crosshairR}
					tooltip=${this.state.crosshairTip}></circle>
			</svg>`;
	}
	/* How the arrows walk this chart's marks. A chart whose walk depends on its state overrides it. */
	keyWalk() {
		return this.constructor.keyWalk;
	}
	keyboardOn() {
		return this.state.keyboard !== false && this.markCandidates().length > 0;
	}
	/* The plot area's Tab stop, removed while the keys are off. */
	plotTabIndex() {
		return this.keyboardOn() ? 0 : null;
	}
	/* A plot the keys walk is an application, so a screen reader hands it the arrows; otherwise it is an image. */
	plotRole() {
		return this.keyboardOn() ? 'application' : 'img';
	}
	plotRoleDescription() {
		return this.keyboardOn() ? 'chart' : null;
	}
	plotKeyHint() {
		return this.keyboardOn() ? 'chart-keys-hint' : null;
	}
	/*
	 * Whether a mark row paints the cursor ring. A chart whose crosshair is on
	 * shows the cursor with its guides instead, as a pointer does.
	 */
	markCursor(key) {
		return key !== '' && key === this.state.cursorKey && !this.crosshairOn();
	}
	/* The key of the mark the cursor is on: the snapped crosshair's while it shows, so the keys go on from where the pointer left it. */
	cursorMarkKey() {
		if (this.crosshairOn() && this.state.crosshairKey !== '') {
			return this.state.crosshairKey;
		}
		return this.state.cursorKey;
	}
	cursorIndex(rows) {
		return markIndex(rows, this.cursorMarkKey());
	}
	/* Where the cursor comes back: the anchor, else the selected mark, else the first one. */
	cursorStart(rows) {
		const anchor = markIndex(rows, this.cursorAnchor);
		if (anchor !== -1) {
			return anchor;
		}
		const selected = markIndex(rows, this.state.selectedId ?? '');
		return selected === -1 ? 0 : selected;
	}
	/*
	 * What the live region reads for a mark: its summary, else its tooltip text,
	 * else its readout, then its place among the marks when the chart reads it.
	 * A mark with no words reads its place alone.
	 */
	markText(row, index, count) {
		const place = `${index + 1} of ${count}`;
		const text = tooltipName(row.summary, '') || tooltipName(row.tip, '') || tooltipName(row.readout, '');
		if (!text) {
			return place;
		}
		return this.constructor.readPlace ? `${text}, ${place}` : text;
	}
	/* Only keys aimed at the plot itself walk it: a control inside the plot (a heatmap's label button) keeps its own. */
	handlePlotKeydown(domEvent) {
		if (domEvent.target !== domEvent.currentTarget || domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey || !this.keyboardOn()) {
			return;
		}
		const key = domEvent.key;
		if (WALK_KEYS.has(key)) {
			domEvent.preventDefault();
			this.walkCursor(key);
			return;
		}
		if (key === 'Enter' || key === ' ') {
			domEvent.preventDefault();
			this.pressCursor(domEvent);
			return;
		}
		if (key === 'Escape' && this.cursorShown()) {
			domEvent.preventDefault();
			domEvent.stopPropagation();
			this.putCursorAway();
		}
	}
	/* Focus that leaves the plot puts the cursor away; the marks hold no focus of their own. */
	handlePlotFocusOut() {
		this.putCursorAway();
	}
	cursorShown() {
		return this.cursorMarkKey() !== '';
	}
	/* The first key shows the cursor where it starts; the next ones walk. */
	walkCursor(key) {
		const rows = this.markCandidates();
		if (rows.length === 0) {
			return;
		}
		const from = this.cursorIndex(rows);
		const next = from === -1 ? this.cursorStart(rows) : stepMark(rows, from, key, this.keyWalk());
		if (next === -1) {
			return;
		}
		this.showCursor(rows, next);
	}
	showCursor(rows, index) {
		const row = rows[index];
		this.cursorAnchor = row.key;
		this.assignState({
			cursorKey: row.key,
			keyStatus: this.markText(row, index, rows.length),
		});
		if (this.crosshairOn()) {
			this.snapCrosshair(row);
		}
	}
	/* Enter or Space selects the mark under the cursor, or first shows the cursor. */
	pressCursor(domEvent) {
		const rows = this.markCandidates();
		if (rows.length === 0) {
			return;
		}
		const from = this.cursorIndex(rows);
		if (from === -1) {
			this.showCursor(rows, this.cursorStart(rows));
			return;
		}
		const row = rows[from];
		this.selectMark(domEvent, row);
		const text = this.markText(row, from, rows.length);
		this.state.keyStatus = this.state.selectedId === row.key ? `Selected. ${text}` : `Selection cleared. ${text}`;
	}
	putCursorAway() {
		if (this.state.cursorKey !== '') {
			this.state.cursorKey = '';
		}
		if (this.crosshairOn()) {
			this.handleCrosshairLeave();
		}
	}
	keyStatusText() {
		return this.state.keyStatus;
	}
	/* The key hint the plot's aria-describedby names, and the live region that reads each mark out. */
	renderKeyStatus() {
		return this.htmlElement`
			<span class="visually-hidden">
				<span id="chart-keys-hint">${KEY_HINT}</span>
				<span role="status" aria-live="polite" aria-atomic="true">${this.keyStatusText}</span>
			</span>`;
	}
}
/* The index of the row a key names, -1 when none does. */
function markIndex(rows, key) {
	if (!key) {
		return -1;
	}
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (rows[index].key === key) {
			return index;
		}
	}
	return -1;
}
