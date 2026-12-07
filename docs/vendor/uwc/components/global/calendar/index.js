/**
 * <i0-component name="calendar" tag="ui-calendar" version="1.2.3">
 *
 * NAME: calendar
 * TAG: ui-calendar
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A month grid. One day, or a start and an end. The header moves the
 * month.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-calendar
 *   .state.value=${this.state.day}
 *   @calendar:change=${this.handleDay}></ui-calendar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // calendar:change detail.data is value.
 * static state = {
 *   day: '',
 * };
 * handleDay(domEvent) {
 *   this.state.day = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * calendar:change { value:string }
 * calendar:range-change { from:string, to:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/arrow-button/index.js';
import 'uwc/button/index.js';
import {
	componentHTML, daysInMonth, formatIsoDate, FormControl, isArray, isIsoDay, parseIsoDate, weekdayOffset,
} from 'uwc';
const MONTH_NAMES = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
];
const WEEKDAY_SHORT = [
	'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa',
];
const TONE_TOKEN = /^[\w-]+$/;
function firstWeekday(year, month, weekStart) {
	return weekdayOffset(new Date(year, month, 1).getDay(), weekStart);
}
function orderedWeekdays(weekStart) {
	const labels = [];
	for (let index = 0; index < 7; index += 1) {
		labels.push(WEEKDAY_SHORT[(index + weekStart) % 7]);
	}
	return labels;
}
function pushCell(cells, year, month, day, inMonth, todayIso) {
	const iso = formatIsoDate(year, month, day);
	cells.push({
		id: iso,
		day,
		iso,
		inMonth,
		isToday: iso === todayIso,
	});
}
function buildMonthMatrix(year, month, weekStart, todayIso) {
	const cells = [];
	const lead = firstWeekday(year, month, weekStart);
	const dim = daysInMonth(year, month);
	const prevMonth = month === 0 ? 11 : month - 1;
	const prevYear = month === 0 ? year - 1 : year;
	const prevDim = daysInMonth(prevYear, prevMonth);
	for (let offset = lead - 1; offset >= 0; offset -= 1) {
		pushCell(cells, prevYear, prevMonth, prevDim - offset, false, todayIso);
	}
	for (let day = 1; day <= dim; day += 1) {
		pushCell(cells, year, month, day, true, todayIso);
	}
	const nextMonth = month === 11 ? 0 : month + 1;
	const nextYear = month === 11 ? year + 1 : year;
	let trailing = 1;
	while (cells.length % 7 !== 0) {
		pushCell(cells, nextYear, nextMonth, trailing, false, todayIso);
		trailing += 1;
	}
	return cells;
}
function applyCellFlags(cell, context) {
	cell.isSelected = !context.isRange && cell.iso === context.selected;
	cell.isRangeStart = context.isRange && cell.iso === context.rangeStart;
	cell.isRangeEnd = context.isRange && cell.iso === context.rangeEnd;
	cell.isInRange = Boolean(context.isRange &&
		context.rangeStart &&
		context.rangeEnd &&
		cell.iso > context.rangeStart &&
		cell.iso < context.rangeEnd);
}
/* Flatten up to 3 event chips onto the cell as plain fields — light day rows
   cannot nest componentHTML`` / arrays (those stringify as TEXT JSON). */
function applyCellChips(cell, items, showEvents) {
	cell.chip0 = '';
	cell.chip0Tone = 'accent';
	cell.chip1 = '';
	cell.chip1Tone = 'accent';
	cell.chip2 = '';
	cell.chip2Tone = 'accent';
	cell.hasChips = false;
	if (!showEvents || !Array.isArray(items)) {
		return;
	}
	const iso = cell.iso;
	let slot = 0;
	const itemCount = items.length;
	for (let index = 0; index < itemCount; index += 1) {
		const eventItem = items[index];
		if (eventItem.date !== iso) {
			continue;
		}
		const rawTone = eventItem.tone || 'accent';
		const tone = TONE_TOKEN.test(rawTone) ? rawTone : 'accent';
		const label = eventItem.label || '';
		if (slot === 0) {
			cell.chip0 = label;
			cell.chip0Tone = tone;
		} else if (slot === 1) {
			cell.chip1 = label;
			cell.chip1Tone = tone;
		} else {
			cell.chip2 = label;
			cell.chip2Tone = tone;
			slot = 3;
			break;
		}
		slot += 1;
	}
	cell.hasChips = slot > 0;
}
/**
 * The day a write names: its `YYYY-MM-DD`, or '' when it names none.
 * @param {*} value - A written value.
 * @returns {string} The ISO day, or ''.
 */
function writtenDay(value) {
	return isIsoDay(value) ? value.slice(0, 10) : '';
}
/**
 * A written range as an ordered [start, end] pair. A lone day is the start,
 * and a write that is not a pair of days clears the range.
 * @param {*} value - A written value.
 * @returns {Array<string>} The pair, '' for a day not picked.
 */
function writtenRange(value) {
	const pair = isArray(value) ? value : [];
	const first = writtenDay(pair[0]);
	const second = writtenDay(pair[1]);
	if (!first || !second) {
		return [
			first || second,
			'',
		];
	}
	return first <= second ? [
		first,
		second,
	] : [
		second,
		first,
	];
}
function applyCellLayout(cell, showEvents) {
	if (showEvents === true) {
		cell.direction = 'column';
		cell.align = 'stretch';
		cell.justify = 'start';
		cell.gap = '2xs';
		return;
	}
	cell.direction = 'row';
	cell.align = 'center';
	cell.justify = 'center';
	cell.gap = false;
}
export class UICalendar extends FormControl {
	static url = import.meta.url;
	static styles = {
		calendar: './index.css',
	};
	static state = {
		viewYear: 0,
		viewMonth: 0,
		weekStart: 0,
		selectMode: 'single',
		density: 'normal',
		showEvents: false,
		value: '',
		rangeStart: '',
		rangeEnd: '',
		items: [],
		weekdays: [],
		days: [],
	};
	onConnect() {
		super.onConnect();
		if (!this.state.viewYear) {
			const now = new Date();
			this.assignState({
				viewYear: now.getFullYear(),
				viewMonth: now.getMonth(),
			});
		}
		this.observe('viewYear', this.syncGrid);
		this.observe('viewMonth', this.syncGrid);
		this.observe('weekStart', this.syncGrid);
		this.observe('value', this.syncGrid);
		this.observe('rangeStart', this.syncGrid);
		this.observe('rangeEnd', this.syncGrid);
		this.observe('selectMode', this.syncGrid);
		this.observe('showEvents', this.syncGrid);
		this.observe('items', this.syncGrid);
		this.observe([
			'rangeStart',
			'rangeEnd',
			'selectMode',
			'showEvents',
		], this.syncFormControl);
		this.syncGrid();
	}
	/**
	 * Range mode picks two days. Every other mode picks one.
	 * @returns {boolean} True in range mode.
	 */
	isRangeMode() {
		return this.state.selectMode === 'range';
	}
	/**
	 * A calendar value is a day. A range is an array, so the number and date helpers stay empty.
	 * @returns {string} 'date'.
	 */
	valueKind() {
		return 'date';
	}
	/**
	 * One day is its ISO date. A range is the pair [start, end], with '' for a
	 * day not picked yet.
	 * @returns {string|Array<string>} The model.
	 */
	readValue() {
		if (this.isRangeMode()) {
			return [
				this.state.rangeStart,
				this.state.rangeEnd,
			];
		}
		return this.state.value;
	}
	/**
	 * A write from code, a reset or a restore. It keeps only real days, puts a
	 * range in order, shows the month it lands in, and sends no event.
	 * @param {*} next - An ISO day, or a [start, end] pair in range mode.
	 * @returns {void}
	 */
	writeValue(next) {
		if (this.isRangeMode()) {
			const [
				start,
				end,
			] = writtenRange(next);
			this.assignState({
				rangeStart: start,
				rangeEnd: end,
			});
			this.showDay(start);
			return;
		}
		const day = writtenDay(next);
		this.state.value = day;
		this.showDay(day);
	}
	/**
	 * Move the view to the month a day sits in. An empty day leaves the view.
	 * @param {string} iso - An ISO day, or ''.
	 * @returns {void}
	 */
	showDay(iso) {
		if (!iso) {
			return;
		}
		const stamp = parseIsoDate(iso);
		this.assignState({
			viewYear: stamp.getFullYear(),
			viewMonth: stamp.getMonth(),
		});
	}
	/**
	 * One day is filled once picked. A range is filled once both ends are.
	 * @returns {boolean} Whether the model counts as filled.
	 */
	isFilled() {
		if (this.isRangeMode()) {
			return Boolean(this.state.rangeStart && this.state.rangeEnd);
		}
		return super.isFilled();
	}
	/**
	 * A range sends its start and then its end under the name. A range with
	 * only a start sends nothing.
	 * @returns {string|FormData|null} The submission value.
	 */
	formValue() {
		if (this.isRangeMode() && this.isFilled() !== true) {
			return null;
		}
		return super.formValue();
	}
	/**
	 * The valueMissing message names the day still to pick.
	 * @returns {string} The message.
	 */
	missingMessage() {
		if (!this.isRangeMode()) {
			return 'Please select a date.';
		}
		return this.state.rangeStart ? 'Please select an end date.' : 'Please select a start and an end date.';
	}
	/**
	 * A failed check focuses the day grid, and the next Tab is its first day.
	 * @returns {Element|null} The grid, or null before the first render.
	 */
	validityAnchor() {
		return this.refs.grid ?? null;
	}
	/**
	 * The event view is a month to read, not a picker, so it stays out of forms.
	 * @returns {boolean} False while showEvents is on.
	 */
	isFormControl() {
		return this.state.showEvents !== true;
	}
	todayIso() {
		return formatIsoDate(new Date());
	}
	monthTitle() {
		return `${MONTH_NAMES[this.state.viewMonth] || ''} ${this.state.viewYear}`;
	}
	calendarGap() {
		return this.state.density === 'compact' ? '2xs' : 'xs';
	}
	syncGrid() {
		const weekStart = this.state.weekStart;
		const labels = orderedWeekdays(weekStart);
		const weekdays = [];
		for (let index = 0; index < labels.length; index += 1) {
			weekdays.push({
				id: index,
				label: labels[index],
			});
		}
		const matrix = buildMonthMatrix(
			this.state.viewYear,
			this.state.viewMonth,
			weekStart,
			this.todayIso()
		);
		const context = {
			selected: this.state.value,
			rangeStart: this.state.rangeStart,
			rangeEnd: this.state.rangeEnd,
			isRange: this.state.selectMode === 'range',
		};
		const showEvents = this.state.showEvents;
		const items = this.state.items;
		const matrixLength = matrix.length;
		for (let index = 0; index < matrixLength; index += 1) {
			const cell = matrix[index];
			applyCellFlags(cell, context);
			applyCellChips(cell, items, showEvents);
			applyCellLayout(cell, showEvents);
		}
		this.assignState({
			weekdays,
			days: matrix,
		});
	}
	shiftMonth(delta) {
		let month = this.state.viewMonth + delta;
		let year = this.state.viewYear;
		if (month < 0) {
			month = 11;
			year -= 1;
		} else if (month > 11) {
			month = 0;
			year += 1;
		}
		this.assignState({
			viewMonth: month,
			viewYear: year,
		});
	}
	handlePrev() {
		this.shiftMonth(-1);
	}
	handleNext() {
		this.shiftMonth(1);
	}
	handleToday() {
		const now = new Date();
		this.assignState({
			viewYear: now.getFullYear(),
			viewMonth: now.getMonth(),
		});
	}
	handleGridClick(domEvent) {
		if (this.controlDisabled()) {
			return;
		}
		const button = domEvent.target.closest('button.calendar-cell');
		const iso = button?.dataset?.iso;
		if (!iso) {
			return;
		}
		if (this.state.selectMode === 'range') {
			this.applyRange(iso);
			return;
		}
		// Re-clicking the active day clears it, freeing the next pick.
		this.state.value = this.state.value === iso ? '' : iso;
		this.emit('calendar:change', {
			value: this.state.value,
		});
	}
	applyRange(iso) {
		const start = this.state.rangeStart;
		const end = this.state.rangeEnd;
		if (!start || (start && end)) {
			this.assignState({
				rangeStart: iso,
				rangeEnd: '',
			});
		} else if (iso === start) {
			// Re-clicking the lone start day clears the in-progress range.
			this.assignState({
				rangeStart: '',
				rangeEnd: '',
			});
		} else if (iso < start) {
			// Clicked before the start — the old start becomes the end.
			this.assignState({
				rangeStart: iso,
				rangeEnd: start,
			});
		} else {
			this.state.rangeEnd = iso;
		}
		this.emit('calendar:range-change', {
			from: this.state.rangeStart,
			to: this.state.rangeEnd,
		});
	}
	weekdayRow(item) {
		return componentHTML`<span class="calendar-wd">${item.label}</span>`;
	}
	weekdayKey(item) {
		return item.id;
	}
	/* Light day row — plain values only (no nested componentHTML`` / chip arrays). */
	dayRow(cell) {
		return componentHTML`<button type="button" class="calendar-cell"
			data-direction=${cell.direction} data-align=${cell.align} data-justify=${cell.justify} data-gap=${cell.gap}
			data-iso=${cell.inMonth ? cell.iso : false}
			?data-outside-month=${!cell.inMonth}
			?data-today=${cell.isToday}
			?data-selected=${cell.isSelected}
			?data-range-start=${cell.isRangeStart}
			?data-range-end=${cell.isRangeEnd}
			?data-in-range=${cell.isInRange}
			?disabled=${!cell.inMonth}
			aria-label=${cell.iso}>
			<span class="calendar-num">${cell.day}</span>
			<span class="calendar-chips" data-direction="column" data-gap="2xs" ?hidden=${!cell.hasChips}>
				<span class="calendar-chip truncate" data-tone=${cell.chip0Tone} ?hidden=${!cell.chip0}>${cell.chip0}</span>
				<span class="calendar-chip truncate" data-tone=${cell.chip1Tone} ?hidden=${!cell.chip1}>${cell.chip1}</span>
				<span class="calendar-chip truncate" data-tone=${cell.chip2Tone} ?hidden=${!cell.chip2}>${cell.chip2}</span>
			</span>
		</button>`;
	}
	dayKey(cell) {
		return cell.id;
	}
	render() {
		this.html`
			<div class="calendar" data-direction="column" data-gap=${this.calendarGap} data-density=${this.state.density} data-mode=${this.state.selectMode} ?data-events=${this.state.showEvents} ?data-disabled=${this.controlDisabled} ?inert=${this.controlDisabled}>
				<div class="calendar-head" data-direction="row" data-align="center" data-gap="2xs">
					<ui-arrow-button class="calendar-step" .state.direction=${'start'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Previous month'} @arrow-button:step=${this.handlePrev}></ui-arrow-button>
					<span class="calendar-title">${this.monthTitle}</span>
					<ui-arrow-button class="calendar-step" .state.direction=${'end'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Next month'} @arrow-button:step=${this.handleNext}></ui-arrow-button>
					<ui-button class="calendar-today" .state.variant=${'outline'} .state.tone=${'muted'} .state.size=${'xs'} .state.text=${'Today'} @button:click=${this.handleToday}></ui-button>
				</div>
				<div class="calendar-weekdays" data-grid data-columns="7" data-gap="2xs">${this.list('weekdays', this.weekdayRow, this.weekdayKey)}</div>
				<div #grid class="calendar-grid" data-grid data-columns="7" data-gap="2xs" role="group" aria-label=${this.monthTitle} tabindex="-1" @click=${this.handleGridClick}>${this.list('days', this.dayRow, this.dayKey)}</div>
			</div>
		`;
	}
}
customElements.define('ui-calendar', UICalendar);
