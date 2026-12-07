/**
 * <i0-component name="comparison-table" tag="ui-comparison-table" version="1.1.6">
 *
 * NAME: comparison-table
 * TAG: ui-comparison-table
 * CATEGORY: base>data>collections>tables
 * TAGS: comparison, compare, pricing, plans, features, benchmark, table, matrix
 * VERSION: 1.1.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-comparison-table — A table that compares options side by side, one
 * column per option and one row per feature, with the best value in
 * each row marked. A row may also hold a measure, rows group under
 * headings, and one column can be featured.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-comparison-table .state.columns=${this.state.plans} .state.rows=${this.state.features}
 *   .state.labelHeading=${'Plan'} .state.featured=${'team'}></ui-comparison-table>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   plans: [
 *     { id: 'starter', label: 'Starter', caption: '$0 a month' },
 *     { id: 'team', label: 'Team', caption: '$12 a seat' },
 *     { id: 'business', label: 'Business', caption: '$24 a seat' },
 *   ],
 *   features: [
 *     { id: 'seats', group: 'Usage', label: 'Seats', better: 'higher', values: { starter: 3, team: 50, business: 500 } },
 *     { id: 'storage', group: 'Usage', label: 'Storage', caption: 'Per seat', format: 'compact', better: 'higher',
 *       values: { starter: { value: 5, text: '5 GB' }, team: { value: 100, text: '100 GB' }, business: { value: 1000, text: '1 TB' } } },
 *     { id: 'sso', group: 'Security', label: 'Single sign-on', values: { starter: false, team: false, business: true } },
 *     { id: 'audit', group: 'Security', label: 'Audit log', values: { starter: false, team: true, business: { value: true, text: '1 year' } } },
 *     { id: 'support', group: 'Security', label: 'Support', values: { team: 'Email', business: 'Phone' } },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * comparison-table:select { id:string (the column's id), column:object (the column as given), selected:boolean (true when the press featured it, false when it cleared it) }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-table
 * ui-tree-table
 * ui-ai-benchmark-chart
 * ui-scroll-area
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/scroll-area/index.js';
import {
	isArray, isBoolean, isNumber, isPlainObject, isString, noValue, WebComponent,
} from 'uwc';
import { formatMeasure } from 'uwc/core/format/number.js';
import { HoverPill } from 'uwc/core/indicator/hoverPill.js';
// A cell is a value, or { value, text } when its words differ from its value.
function cellParts(raw) {
	if (isPlainObject(raw)) {
		return {
			value: raw.value,
			text: isString(raw.text) ? raw.text : '',
		};
	}
	return {
		value: raw,
		text: '',
	};
}
// Only a finite number is a measure: it prints through formatMeasure and can be the best in its row.
function isMeasure(value) {
	return isNumber(value) && Number.isFinite(value);
}
/*
 * The best measure in a row, or null. A row names its direction in better
 * (higher or lower). The best is marked only where it says something: two
 * measures at least, and not all the same. A tie for the best marks each.
 */
function bestMeasure(row, columnIds) {
	const better = row.better;
	if (better !== 'higher' && better !== 'lower') {
		return null;
	}
	const count = columnIds.length;
	let best = null;
	let worst = null;
	let measured = 0;
	for (let index = 0; index < count; index += 1) {
		const value = cellParts(row.values?.[columnIds[index]]).value;
		if (!isMeasure(value)) {
			continue;
		}
		measured += 1;
		if (best === null) {
			best = value;
			worst = value;
		} else if (better === 'higher') {
			best = Math.max(best, value);
			worst = Math.min(worst, value);
		} else {
			best = Math.min(best, value);
			worst = Math.max(worst, value);
		}
	}
	if (measured < 2 || best === worst) {
		return null;
	}
	return best;
}
/*
 * One row of the table: the head, a group's heading or a row of values. The
 * host and its row are subgrids of the table, so every label and every value
 * shares its column's track whichever row it sits in.
 */
export class UIComparisonRow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		comparisonRow: './row.css',
	};
	static state = {
		id: '',
		// head, group or row.
		kind: 'row',
		label: '',
		caption: '',
		// The columns a group's heading spans, the label column included.
		span: 1,
		cells: [],
	};
	labelRole() {
		return this.state.kind === 'head' ? 'columnheader' : 'rowheader';
	}
	labelSpan() {
		return this.state.kind === 'group' ? String(this.state.span) : '';
	}
	// The head's words sit on its last line, with the column heads beside them.
	labelJustify() {
		return this.state.kind === 'head' ? 'end' : 'center';
	}
	cellKey(cell) {
		return cell.id;
	}
	handlePick(domEvent, item) {
		this.emit('comparison-row:select', {
			id: item.id,
		});
	}
	/*
	 * A column's head is a button when the table is selectable. A group's cells
	 * are bands under its heading that keep the featured column's tint unbroken.
	 * A value cell holds a mark, the words and a dash, and shows the one its
	 * value calls for. Those pieces stay hidden attributes (keep:light): a row
	 * function takes no part, and each flag is the cell's own value.
	 */
	renderCell(cell) {
		if (cell.pick) {
			return this.partial`<div class="comparison-cell" role="columnheader" data-kind="head" ?data-featured=${cell.featured}>
				<button type="button" class="comparison-head comparison-pick" data-direction="column" data-align="center" data-gap="2xs"
					aria-pressed=${cell.featured ? 'true' : 'false'} @click=${this.handlePick}>
					<span class="comparison-head-label">${cell.label}</span>
					<span class="comparison-head-caption" ?hidden=${!cell.caption}>${cell.caption}</span>
				</button>
			</div>`;
		}
		if (cell.head) {
			return this.partial`<div class="comparison-cell" role="columnheader" data-kind="head" ?data-featured=${cell.featured}>
				<div class="comparison-head" data-direction="column" data-align="center" data-gap="2xs">
					<span class="comparison-head-label">${cell.label}</span>
					<span class="comparison-head-caption" ?hidden=${!cell.caption}>${cell.caption}</span>
				</div>
			</div>`;
		}
		if (cell.band) {
			return this.partial`<div class="comparison-cell" data-kind="band" aria-hidden="true" ?data-featured=${cell.featured} style=${cell.place}></div>`;
		}
		return this.partial`<div class="comparison-cell" role="cell" data-kind=${cell.kind} ?data-best=${cell.best} ?data-featured=${cell.featured}
			data-direction="row" data-align="center" data-justify="center" data-gap="xs">
			<ui-icon class="comparison-mark" aria-hidden="true" ?hidden=${!cell.icon} .state.name=${cell.icon} .state.size=${'sm'}></ui-icon>
			<span class="comparison-value" ?hidden=${!cell.text}>${cell.text}</span>
			<span class="comparison-none" aria-hidden="true" ?hidden=${cell.kind !== 'none'}>—</span>
			<span class="visually-hidden" ?hidden=${!cell.speech}>${cell.speech}</span>
		</div>`;
	}
	// The label's caption line is in the DOM only while the row has a caption.
	captionPart() {
		if (!this.state.caption) {
			return '';
		}
		return this.htmlElement`<span class="comparison-label-caption">${this.state.caption}</span>`;
	}
	render() {
		this.html`
			<div class="comparison-row" role="row" data-grid data-columns="subgrid" data-span="all" data-kind=${this.state.kind}>
				<div class="comparison-label" role=${this.labelRole} aria-colspan=${this.labelSpan} data-direction="column" data-justify=${this.labelJustify} data-gap="2xs">
					<span class="comparison-label-text">${this.state.label}</span>
					${this.captionPart}
				</div>
				${this.list('cells', this.renderCell, this.cellKey)}
			</div>
		`;
	}
}
customElements.define('ui-comparison-row', UIComparisonRow);
export class UIComparisonTable extends WebComponent {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		rowPill: '../../core/table/row-pill.css',
		comparisonTable: './index.css',
	};
	static state = {
		heading: '',
		caption: '',
		labelHeading: '',
		columns: [],
		rows: [],
		featured: '',
		selectable: false,
		tone: 'accent',
		footnote: '',
		yesLabel: 'Yes',
		noLabel: 'No',
		noneLabel: 'No value',
		bestLabel: 'Best',
		// Written by the table: the head's cells and every row under it.
		headCells: [],
		rowItems: [],
	};
	// The row pill, as ui-table draws it, over the value rows: the head and a group's heading take none.
	rowPill = new HoverPill(this, {
		pill: 'row_pill',
		items: 'rowHolders',
		lights: 'rowLights',
	});
	onDisconnect() {
		this.rowPill.hide();
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'columns',
			'rows',
			'featured',
			'selectable',
			'yesLabel',
			'noLabel',
			'noneLabel',
			'bestLabel',
		], this.syncTable, {
			immediate: true,
		});
	}
	columnIds() {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const count = columns.length;
		const ids = new Array(count);
		for (let index = 0; index < count; index += 1) {
			ids[index] = String(columns[index]?.id ?? index);
		}
		return ids;
	}
	featuredId() {
		return noValue(this.state.featured) ? '' : String(this.state.featured);
	}
	/*
	 * Every row and cell is rebuilt as a new object. A nested list only hears a
	 * new item, so a change of featured column reaches each cell this way.
	 */
	syncTable() {
		const columnIds = this.columnIds();
		const featured = this.featuredId();
		this.state.headCells = this.headCells(columnIds, featured);
		this.state.rowItems = this.bodyRows(columnIds, featured);
	}
	headCells(columnIds, featured) {
		const columns = this.state.columns;
		const pick = this.state.selectable === true;
		const count = columnIds.length;
		const cells = new Array(count);
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			cells[index] = {
				id: columnIds[index],
				head: true,
				pick,
				label: String(column?.label ?? columnIds[index]),
				caption: isString(column?.caption) ? column.caption : '',
				featured: columnIds[index] === featured,
			};
		}
		return cells;
	}
	// A heading goes in front of each run of rows that share a group.
	bodyRows(columnIds, featured) {
		const rows = isArray(this.state.rows) ? this.state.rows : [];
		const count = rows.length;
		const items = [];
		let group = '';
		for (let index = 0; index < count; index += 1) {
			const row = rows[index] ?? {};
			const rowId = String(row.id ?? index);
			const rowGroup = isString(row.group) ? row.group : '';
			if (rowGroup && rowGroup !== group) {
				items.push(this.groupRow(rowGroup, rowId, columnIds, featured));
			}
			group = rowGroup;
			items.push(this.bodyRow(row, rowId, columnIds, featured));
		}
		return items;
	}
	groupRow(label, rowId, columnIds, featured) {
		const count = columnIds.length;
		const cells = new Array(count);
		for (let index = 0; index < count; index += 1) {
			cells[index] = {
				id: `${rowId}:band:${columnIds[index]}`,
				band: true,
				place: `grid-column: ${index + 2}`,
				featured: columnIds[index] === featured,
			};
		}
		return {
			id: `group:${rowId}`,
			kind: 'group',
			label,
			caption: '',
			span: count + 1,
			cells,
		};
	}
	bodyRow(row, rowId, columnIds, featured) {
		const best = bestMeasure(row, columnIds);
		const count = columnIds.length;
		const cells = new Array(count);
		for (let index = 0; index < count; index += 1) {
			const columnId = columnIds[index];
			cells[index] = this.bodyCell(row, `${rowId}:${columnId}`, cellParts(row.values?.[columnId]), best, columnId === featured);
		}
		return {
			id: rowId,
			kind: 'row',
			label: String(row.label ?? rowId),
			caption: isString(row.caption) ? row.caption : '',
			span: 1,
			cells,
		};
	}
	/*
	 * true and false are a check and a cross, a measure prints through
	 * formatMeasure in the row's format and currency, a string is shown as it
	 * is, and nothing is a dash. The words a mark stands for are spoken.
	 */
	bodyCell(row, cellId, parts, best, featured) {
		const value = parts.value;
		const cell = {
			id: cellId,
			kind: 'none',
			text: parts.text,
			icon: '',
			speech: '',
			best: false,
			featured,
		};
		if (isBoolean(value)) {
			cell.kind = value ? 'yes' : 'no';
			cell.icon = value ? 'check' : 'x';
			cell.speech = value ? this.state.yesLabel : this.state.noLabel;
			return cell;
		}
		if (isMeasure(value)) {
			cell.kind = 'number';
			cell.text = parts.text || formatMeasure(value, row.format, row.currency);
			cell.best = value === best;
			cell.speech = cell.best ? this.state.bestLabel : '';
			return cell;
		}
		if (isString(value) && value !== '') {
			cell.kind = 'text';
			cell.text = parts.text || value;
			return cell;
		}
		if (parts.text) {
			cell.kind = 'text';
			return cell;
		}
		cell.speech = this.state.noneLabel;
		return cell;
	}
	// A press on a column's head features it, and a second press clears it.
	handleColumnSelect(domEvent) {
		domEvent.stopPropagation();
		const id = String(domEvent.detail?.data?.id ?? '');
		if (!id || this.state.selectable !== true) {
			return;
		}
		const selected = this.featuredId() !== id;
		const index = this.columnIds().indexOf(id);
		this.state.featured = selected ? id : '';
		this.emit('comparison-table:select', {
			id,
			column: index === -1 ? null : this.state.columns[index],
			selected,
		});
	}
	rowKey(item) {
		return item.id;
	}
	rowHolders() {
		return [this.refs.grid];
	}
	rowLights(row) {
		return row?.state?.kind === 'row';
	}
	handleRowOver(domEvent) {
		this.rowPill.pointerOver(domEvent);
	}
	handleRowLeave() {
		this.rowPill.pointerLeave();
	}
	handleRowFocusIn(domEvent) {
		this.rowPill.focusIn(domEvent);
	}
	handleRowFocusOut(domEvent) {
		this.rowPill.focusOut(domEvent, this.refs.grid);
	}
	tableLabel() {
		return this.state.heading || this.state.labelHeading || 'Comparison';
	}
	introHidden() {
		return !this.state.heading && !this.state.caption;
	}
	// The intro, its heading and its caption are in the DOM only while they have words.
	introPart() {
		if (this.introHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="comparison-intro" data-direction="column" data-gap="2xs">
				${this.headingPart}
				${this.introCaptionPart}
			</div>
		`;
	}
	headingPart() {
		if (!this.state.heading) {
			return '';
		}
		return this.htmlElement`<span class="comparison-heading">${this.state.heading}</span>`;
	}
	introCaptionPart() {
		if (!this.state.caption) {
			return '';
		}
		return this.htmlElement`<span class="comparison-caption">${this.state.caption}</span>`;
	}
	footnotePart() {
		if (!this.state.footnote) {
			return '';
		}
		return this.htmlElement`<p class="comparison-footnote">${this.state.footnote}</p>`;
	}
	gridStyle() {
		const count = isArray(this.state.columns) ? this.state.columns.length : 0;
		return `--comparison-columns: ${Math.max(count, 1)}`;
	}
	render() {
		this.html`
			<div class="comparison" data-direction="column" data-gap="md">
				${this.introPart}
				<ui-scroll-area class="comparison-scroll" .state.orientation=${'horizontal'} .state.maxHeight=${''}>
					<div #grid class="comparison-grid" role="table" aria-label=${this.tableLabel} data-tone=${this.state.tone} style=${this.gridStyle}
						@comparison-row:select=${this.handleColumnSelect}
						@pointerover=${this.handleRowOver}
						@pointerleave=${this.handleRowLeave}
						@focusin=${this.handleRowFocusIn}
						@focusout=${this.handleRowFocusOut}>
						<span #row_pill class="comparison-pill row-pill glide-pill" data-pace="fast" aria-hidden="true"></span>
						<ui-comparison-row .state.kind=${'head'} .state.label=${this.state.labelHeading} .state.cells=${this.state.headCells}></ui-comparison-row>
						${this.list('rowItems', UIComparisonRow, this.rowKey)}
					</div>
				</ui-scroll-area>
				${this.footnotePart}
			</div>
		`;
	}
}
customElements.define('ui-comparison-table', UIComparisonTable);
