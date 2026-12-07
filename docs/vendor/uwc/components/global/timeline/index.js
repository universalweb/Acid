/**
 * <i0-component name="timeline" tag="ui-timeline" version="2.4.4">
 *
 * NAME: timeline
 * TAG: ui-timeline
 * CATEGORY: base>data>metrics
 * TAGS: timeline, activity, history, feed, events
 * VERSION: 2.4.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A stream of events on a rail, vertical or horizontal. Each event is a
 * marker (a dot, a disc with its glyph, a number or a ring) beside its
 * time, label, badge and description, on one side of the rail or on
 * alternate sides. An app's own component can draw an event's whole
 * content, its title, its description or its time, for content richer
 * than text. Group rows head the events under them, and a selectable
 * timeline holds a pick. Rows arrive in turn and every change eases. A
 * run of steps toward a goal is ui-stepper.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-timeline
 *   .state.items=${this.state.events}
 *   @timeline:select=${this.handleSelect}></ui-timeline>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // timeline:select detail.data is { item, index }.
 * static state = {
 *   picked: '',
 *   events: [
 *     {
 *       time: '12:04',
 *       label: 'Block sealed',
 *       tone: 'success',
 *       icon: 'check',
 *     },
 *     {
 *       time: '12:03',
 *       label: 'Slow finality',
 *       description: '1.8s',
 *       tone: 'warning',
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.item.label;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * timeline:select { item:object, index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-stepper
 * ui-gantt-chart
 * ui-changelog-release
 * ui-scroll-area
 * ui-badge
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import 'uwc/scroll-area/index.js';
import { WebComponent } from 'uwc';
import { appContentRows } from 'uwc/core/board/appExtensions.js';
import { unwrapBoardItem } from 'uwc/core/board/items.js';
import { textOf } from 'uwc/core/format/text.js';
import { isArray, isWebComponentClass } from 'uwc/core/utilities.js';
import { toneIcon } from 'uwc/icon/tones.js';
// The keys the rows are built from. A change to any of them rebuilds the rows.
const ROW_KEYS = [
	'items',
	'align',
	'marker',
	'timePosition',
	'selectable',
	'selectedId',
	'currentId',
	'contentComponent',
	'labelComponent',
	'descriptionComponent',
	'timeComponent',
];
// The time places that list no app part.
const NO_ROWS = Object.freeze([]);
// The looks the sheet keys off the host.
const DECORATION_KEYS = [
	'orientation',
	'density',
	'align',
	'marker',
	'line',
	'timePosition',
	'selectable',
];
const SIDES = new Set([
	'start',
	'end',
]);
// The markers an event may name for itself, over the timeline's own.
const MARKERS = new Set([
	'auto',
	'dot',
	'icon',
	'number',
	'ring',
]);
// Only the first rows wait their turn as they arrive; the rest come in with the last of them.
const STAGGER_ROWS = 10;
// A row that heads the events under it: { group: 'Today' }, with an id and a badge when it has them.
function isGroup(item) {
	return textOf(item?.group) !== '';
}
/**
 * An event's key: its id, else its label and time, else its place. A feed
 * that grows at the top keeps its rows, so they do not arrive again.
 * @param {object} item - The event.
 * @param {number} index - Its place in items.
 * @returns {string} The key, which selectedId holds.
 */
function eventKey(item, index) {
	const id = textOf(item?.id);
	if (id !== '') {
		return id;
	}
	const label = textOf(item?.label);
	const time = textOf(item?.time);
	if (label === '' && time === '') {
		return `${index}`;
	}
	return `${label}·${time}`;
}
/**
 * The tone of the event after each one, skipping group rows. A gradient
 * rail runs from each event's tone into it. '' after the last event.
 * @param {Array<object>} items - The timeline's items.
 * @returns {Array<string>} One tone per item.
 */
function nextTones(items) {
	const count = items.length;
	const tones = new Array(count).fill('');
	let next = '';
	for (let index = count - 1; index >= 0; index -= 1) {
		tones[index] = next;
		if (!isGroup(items[index])) {
			next = textOf(items[index]?.tone) || 'neutral';
		}
	}
	return tones;
}
function rowKey(row) {
	return row.key;
}
// The app's class for one part of an event: the event's own, else the timeline's, else none.
function partClass(own, shared) {
	if (isWebComponentClass(own)) {
		return own;
	}
	return isWebComponentClass(shared) ? shared : null;
}
/*
 * A stream of events on a rail, vertical or horizontal. Each event is a
 * marker (a dot, a disc with its glyph, a number, or a ring) and its time,
 * label, badge and description, on the side align names. The rows are built
 * from items by syncRows, so a row reads only its own fields.
 */
export class UITimeline extends WebComponent {
	static url = import.meta.url;
	static styles = {
		timeline: './index.css',
	};
	static state = {
		/*
		 * Events: { id, time, label, description, tone, icon, tooltip, badge }, an
		 * event's own contentComponent, labelComponent, descriptionComponent or
		 * timeComponent, and any fields of the app's. { group, id?, badge? }
		 * heads the events after it.
		 */
		items: [],
		// vertical · horizontal.
		orientation: 'vertical',
		// normal · compact.
		density: 'normal',
		// The side the events sit on: start (after the rail) · end (before it) · alternate.
		align: 'start',
		// auto (a disc with the event's icon, else a dot) · dot · icon (a disc for every event) · number · ring.
		marker: 'auto',
		// The rail between events: solid · dashed · dotted · gradient (each event's tone into the next) · none.
		line: 'solid',
		// Where the time sits: above (over the label) · end (at the end of the label's line) · opposite (across the rail).
		timePosition: 'above',
		// A press, Enter or Space picks an event and holds its key in selectedId.
		selectable: false,
		// The picked event's key: its id, else its label and time.
		selectedId: '',
		// The key of the event a run is on: a halo and a wash in its tone, and aria-current. Not a pick; selectable may stay off.
		currentId: '',
		/*
		 * The app's WebComponent classes for richer content than text. Each mounts
		 * with the event as its state, and an event's own class wins.
		 * contentComponent draws every event's whole content: the time beside the
		 * label, the label, the badge and the description. labelComponent draws
		 * the label (the event's title), descriptionComponent the description and
		 * timeComponent the time, each in the built-in one's place. The time
		 * component mounts once, in the place timePosition shows.
		 */
		contentComponent: null,
		labelComponent: null,
		descriptionComponent: null,
		timeComponent: null,
		// Built by syncRows from the keys above; not host input.
		rows: [],
	};
	onConnect() {
		this.observe(DECORATION_KEYS, this.reflectDecoration, {
			immediate: true,
		});
		this.observe(ROW_KEYS, this.syncRows, {
			immediate: true,
		});
	}
	// Enumerated looks ride host data attributes; the host is not template-rendered.
	reflectDecoration() {
		this.dataset.orientation = this.state.orientation === 'horizontal' ? 'horizontal' : 'vertical';
		this.dataset.density = this.state.density;
		this.dataset.align = this.state.align === 'alternate' ? 'alternate' : this.sideOf(0);
		this.dataset.marker = this.state.marker;
		this.dataset.line = this.state.line;
		this.dataset.time = this.timePlace();
		this.dataset.selectable = this.state.selectable === true ? 'true' : 'false';
	}
	// Where the time shows. Alternating events leave the side across the rail free, so the time always sits there.
	timePlace() {
		return this.state.align === 'alternate' ? 'opposite' : this.state.timePosition;
	}
	isHorizontal() {
		return this.state.orientation === 'horizontal';
	}
	listRole() {
		return this.state.selectable === true ? 'listbox' : 'list';
	}
	sideOf(order) {
		if (this.state.align === 'alternate') {
			return order % 2 === 0 ? 'start' : 'end';
		}
		return SIDES.has(this.state.align) ? this.state.align : 'start';
	}
	// An event's own marker wins over the timeline's.
	markerOf(item) {
		const own = textOf(item?.marker);
		switch (MARKERS.has(own) ? own : this.state.marker) {
			case 'dot': {
				return 'dot';
			}
			case 'ring': {
				return 'ring';
			}
			case 'number': {
				return 'number';
			}
			case 'icon': {
				return 'disc';
			}
			default: {
				return textOf(item?.icon) === '' ? 'dot' : 'disc';
			}
		}
	}
	/*
	 * The app's class for an event's whole content. The event's own parts come
	 * first: one that names its own label, description or time class keeps the
	 * built-in head, whatever the timeline's content class. Anything that is not
	 * a WebComponent class keeps the built-in words.
	 */
	contentPart(item) {
		if (isWebComponentClass(item?.contentComponent)) {
			return item.contentComponent;
		}
		if (isWebComponentClass(item?.labelComponent) || isWebComponentClass(item?.descriptionComponent) || isWebComponentClass(item?.timeComponent)) {
			return null;
		}
		return partClass(null, this.state.contentComponent);
	}
	// A heading with an id keeps its row when events arrive above it.
	groupRow(item, index, order) {
		const label = textOf(item.group);
		const id = textOf(item?.id);
		return {
			kind: 'group',
			key: id === '' ? `group·${label}·${index}` : `group·${id}`,
			label,
			badge: textOf(item?.badge),
			side: this.sideOf(order),
		};
	}
	/*
	 * An app part mounts with the event's own fields as its state, plus its key
	 * as id, its place in items, its tone, its side and whether it is picked.
	 * A content component takes the time, the label, the badge and the
	 * description. A label, a description or a time component takes that one
	 * part, and they combine. Each lists one row keyed id:tag, so a new class
	 * mounts afresh and a changed event reaches the mounted one. The time
	 * renders in each of its places, so its component lists its row only in
	 * the place timePlace shows.
	 */
	eventRow(item, index, order, nextTone) {
		const key = eventKey(item, index);
		const tone = textOf(item?.tone) || 'neutral';
		const label = textOf(item?.label);
		const time = textOf(item?.time);
		const side = this.sideOf(order);
		const selectable = this.state.selectable === true;
		const selected = selectable && key === textOf(this.state.selectedId);
		const current = key === textOf(this.state.currentId);
		const contentComponent = this.contentPart(item);
		const labelComponent = contentComponent ? null : partClass(item?.labelComponent, this.state.labelComponent);
		const descriptionComponent = contentComponent ? null : partClass(item?.descriptionComponent, this.state.descriptionComponent);
		const timeComponent = contentComponent ? null : partClass(item?.timeComponent, this.state.timeComponent);
		const partState = contentComponent || labelComponent || descriptionComponent || timeComponent ? {
			...unwrapBoardItem(item),
			id: key,
			index,
			tone,
			side,
			selected,
		} : null;
		const contentRows = appContentRows(contentComponent, partState);
		const labelRows = appContentRows(labelComponent, partState);
		const descriptionRows = appContentRows(descriptionComponent, partState);
		const timeRows = appContentRows(timeComponent, partState);
		const drawn = contentRows.length === 0;
		const description = descriptionRows.length === 0 ? textOf(item?.description) : '';
		const hasTime = time !== '' || timeRows.length > 0;
		const place = this.timePlace();
		return {
			kind: 'event',
			key,
			index,
			// The words the label span draws; a label component draws its own.
			label: labelRows.length === 0 ? label : '',
			// The words the time spans draw; a time component draws its own.
			time: timeRows.length === 0 ? time : '',
			hasTime,
			// The time over the label or at its end; a content component draws its own.
			timed: drawn && hasTime,
			drawn,
			description,
			described: drawn && (description !== '' || descriptionRows.length > 0),
			contentComponent,
			contentRows,
			labelComponent,
			labelRows,
			descriptionComponent,
			descriptionRows,
			timeComponent,
			timeOppositeRows: place === 'opposite' ? timeRows : NO_ROWS,
			timeAboveRows: place === 'above' ? timeRows : NO_ROWS,
			timeEndRows: place === 'end' ? timeRows : NO_ROWS,
			badge: textOf(item?.badge),
			tooltip: textOf(item?.tooltip) || label,
			tone,
			nextTone,
			marker: this.markerOf(item),
			glyph: textOf(item?.icon) || toneIcon(tone),
			// A disc's glyph turns, for an event still under way.
			spin: item?.spin === true,
			number: `${order + 1}`,
			side,
			selected,
			current,
			ariaCurrent: current ? 'step' : '',
			role: selectable ? 'option' : 'listitem',
			tabIndex: selectable ? '0' : '',
			ariaSelected: selectable ? `${selected}` : '',
			style: `--timeline-order: ${Math.min(order, STAGGER_ROWS)}`,
		};
	}
	// Group rows head the events after them; event rows count their order for the numbers, the sides and the intro.
	syncRows() {
		const items = isArray(this.state.items) ? this.state.items : [];
		const tones = nextTones(items);
		const rows = [];
		const count = items.length;
		let order = 0;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (isGroup(item)) {
				rows.push(this.groupRow(item, index, order));
			} else {
				rows.push(this.eventRow(item, index, order, tones[index]));
				order += 1;
			}
		}
		this.state.rows = rows;
	}
	// Every press reports the event; a selectable timeline also holds it.
	selectRow(row) {
		if (row?.kind !== 'event') {
			return;
		}
		if (this.state.selectable === true) {
			this.state.selectedId = row.key;
		}
		this.emit('timeline:select', {
			item: this.state.items[row.index],
			index: row.index,
		});
	}
	handleItemClick(domEvent, row) {
		this.selectRow(row);
	}
	handleItemKey(domEvent, row) {
		if (this.state.selectable !== true || (domEvent.key !== 'Enter' && domEvent.key !== ' ')) {
			return;
		}
		domEvent.preventDefault();
		this.selectRow(row);
	}
	/*
	 * One row. A group row keeps the rail running and names what follows it.
	 * An event row is three cells on the list's tracks: the opposite side (the
	 * time, when it sits across the rail), the rail (the marker and the line on
	 * to the next event) and the body. The time renders in each of its places
	 * and the host's data-time shows one. The app's content component fills the
	 * body in place of the built-in words; its label and description components
	 * sit in the label's and the description's places and take their text style.
	 * A row is a light list partial and takes no part, so each optional piece
	 * in it keeps ?hidden.
	 */
	timelineRow(row) {
		if (row.kind === 'group') {
			return this.partial`
				<div class="timeline-group" role="presentation" data-side=${row.side}>
					<div class="timeline-rail"><span class="timeline-line"></span></div>
					<div class="timeline-body" data-direction="column">
						<span class="timeline-group-head" data-direction="row" data-align="center" data-gap="xs">
							<span class="timeline-group-label">${row.label}</span>
							<ui-badge class="timeline-badge" .state.label=${row.badge} .state.size=${'sm'} ?hidden=${!row.badge}></ui-badge>
						</span>
					</div>
				</div>`;
		}
		return this.partial`
			<div class="timeline" role=${row.role} tabindex=${row.tabIndex} aria-selected=${row.ariaSelected} aria-current=${row.ariaCurrent} data-tone=${row.tone} data-marker=${row.marker} data-side=${row.side} ?data-timed=${row.timed} ?data-selected=${row.selected} ?data-current=${row.current} style=${row.style} @click=${this.handleItemClick} @keydown=${this.handleItemKey}>
				<div class="timeline-opposite">
					<span class="timeline-time timeline-time-opposite" ?hidden=${!row.hasTime}>${row.time}${this.each(row.timeOppositeRows, row.timeComponent, rowKey)}</span>
				</div>
				<div class="timeline-rail">
					<span class="timeline-marker" tooltip=${row.tooltip}>
						<ui-icon class="timeline-glyph" .state.name=${row.glyph} .state.size=${'xs'} ?spin=${row.spin} ?hidden=${row.marker !== 'disc'}></ui-icon>
						<span class="timeline-number" ?hidden=${row.marker !== 'number'}>${row.number}</span>
					</span>
					<span class="timeline-line" data-tone=${row.nextTone}></span>
				</div>
				<div class="timeline-body" data-direction="column" data-gap="2xs">
					<span class="timeline-time timeline-time-above" ?hidden=${!row.timed}>${row.time}${this.each(row.timeAboveRows, row.timeComponent, rowKey)}</span>
					<span class="timeline-head" data-direction="row" data-wrap data-align="center" data-column-gap="sm" data-row-gap="2xs" ?hidden=${!row.drawn}>
						<span class="timeline-label">${row.label}${this.each(row.labelRows, row.labelComponent, rowKey)}</span>
						<ui-badge class="timeline-badge" .state.label=${row.badge} .state.tone=${row.tone} .state.size=${'sm'} ?hidden=${!row.badge}></ui-badge>
						<span class="timeline-time timeline-time-end" ?hidden=${!row.timed}>${row.time}${this.each(row.timeEndRows, row.timeComponent, rowKey)}</span>
					</span>
					<span class="timeline-description" ?hidden=${!row.described}>${row.description}${this.each(row.descriptionRows, row.descriptionComponent, rowKey)}</span>
					${this.each(row.contentRows, row.contentComponent, rowKey)}
				</div>
			</div>`;
	}
	render() {
		this.html`
			${() => {
				// The horizontal strip scrolls sideways; its arrows show while it overflows and a drag pans it.
				if (this.isHorizontal()) {
					return this.htmlElement`
						<ui-scroll-area class="timeline-strip" .state.orientation=${'horizontal'} .state.maxHeight=${''} .state.scrollbar=${'none'} .state.arrows=${'auto'} .state.grabPan=${true} .state.padding=${'xs 0'}>
							<div class="timeline-list" role=${this.listRole}>${this.list('rows', this.timelineRow, rowKey)}</div>
						</ui-scroll-area>
					`;
				}
				return this.htmlElement`
					<div class="timeline-list" role=${this.listRole}>${this.list('rows', this.timelineRow, rowKey)}</div>
				`;
			}}
		`;
	}
}
customElements.define('ui-timeline', UITimeline);
