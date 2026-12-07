/*
 * The inspector beside the network chart's plane: the picked device, link
 * or group as a header with its status and actions, then its fields in
 * sections, then the links or the groups under it. Read, each section lists
 * what is known; editing, every field is a labelled input. Each region floats
 * as its own metro part. In the chart's popover (peek) it reads only, as one
 * stack inside the popover's part. It holds no data of its own: the chart
 * writes its whole state from inspectorState() and turns its events into
 * changes.
 */
import 'uwc/alert/index.js';
import 'uwc/badge/index.js';
import 'uwc/button/index.js';
import 'uwc/button-group/index.js';
import 'uwc/close-button/index.js';
import 'uwc/detail-list/index.js';
import 'uwc/empty-state/index.js';
import 'uwc/field/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/input/index.js';
import 'uwc/item/index.js';
import 'uwc/menu/index.js';
import 'uwc/text/index.js';
import 'uwc/textarea/index.js';
import { WebComponent } from 'uwc';
import { fillText } from 'uwc/core/format/text.js';
import { playTileIntro } from 'uwc/core/metro/tileMotion.js';
import { accessAllows } from './edits.js';
import {
	deviceLabel,
	idText,
	joinLine,
	recordOf,
	speedText,
	wordOf,
} from './network.js';
const NO_TONE = 'neutral';
const UNIT_SPACE = String.fromCodePoint(0xA0);
function statusMark(statuses, raw) {
	const key = idText(raw);
	if (key === '') {
		return {
			word: '',
			tone: NO_TONE,
		};
	}
	return {
		word: wordOf(statuses, key),
		tone: idText(recordOf(statuses, key)?.tone) || NO_TONE,
	};
}
// A status that asks for a look (degraded, down, maintenance) lights the disc in its tone. Online and unknown stay calm.
function asksForLook(tone) {
	return tone !== NO_TONE && tone !== 'success';
}
/**
 * The fields grouped under their section headings, in the order each
 * section's first field has. A field with no section goes under the
 * fallback heading, and one with no key is skipped.
 * @param {object[]} fields - The field list.
 * @param {string} fallback - The heading for a field with no section.
 * @returns {{heading: string, fields: object[]}[]} The sections.
 */
function sectionsOf(fields, fallback) {
	const sections = [];
	const byHeading = new Map();
	const count = fields.length;
	for (let index = 0; index < count; index += 1) {
		const field = fields[index];
		if (idText(field?.key) === '') {
			continue;
		}
		const heading = idText(field.section) || fallback;
		let section = byHeading.get(heading);
		if (!section) {
			section = {
				heading,
				fields: [],
			};
			byHeading.set(heading, section);
			sections.push(section);
		}
		section.fields.push(field);
	}
	return sections;
}
/**
 * What a record holds, by section: each field with a value is a pair for
 * ui-detail-list, and a section with nothing known is left out, so the
 * inspector reads as what is known. The field the title already shows is
 * not listed again.
 * @param {object[]} fields - The field list.
 * @param {object} record - The record the fields read.
 * @param {object} words - The chart's words.
 * @param {string[]} names - What fills {0} and {1} in a field's words.
 * @param {string} [titleKey] - The key of the field the title shows.
 * @returns {object[]} Sections: { id, heading, items, wrap }.
 */
export function readSections(fields, record, words, names, titleKey = '') {
	const rows = [];
	const sections = sectionsOf(fields, words.details);
	const count = sections.length;
	for (let index = 0; index < count; index += 1) {
		const items = [];
		let wrap = false;
		const sectionFields = sections[index].fields;
		const fieldCount = sectionFields.length;
		for (let cursor = 0; cursor < fieldCount; cursor += 1) {
			const field = sectionFields[cursor];
			const key = idText(field.key);
			const value = idText(record[key]);
			if (value === '' || key === titleKey) {
				continue;
			}
			const unit = idText(field.unit);
			items.push({
				key,
				label: fillText(field.label || key, ...names),
				// A no-break space keeps the unit on its value's line.
				value: unit === '' ? value : `${value}${UNIT_SPACE}${unit}`,
				mono: field.mono === true,
				copy: field.copy === true,
			});
			wrap = wrap || field.long === true;
		}
		// A lone field whose words repeat its heading (Notes under Notes) lists its value alone.
		if (items.length === 1 && items[0].label === sections[index].heading) {
			items[0].label = '';
		}
		if (items.length > 0) {
			rows.push({
				id: sections[index].heading,
				heading: sections[index].heading,
				items,
				wrap,
			});
		}
	}
	return rows;
}
/**
 * Every field of a record as a labelled input, each section's heading
 * before its fields, for the inspector's form.
 * @param {object[]} fields - The field list.
 * @param {object} record - The record the fields read.
 * @param {object} words - The chart's words.
 * @param {string[]} names - What fills {0} and {1} in a field's words.
 * @returns {object[]} Form rows: a heading { id, label, field: false }, or a field { id, key, label, value, placeholder, inputType, unit, long, field: true, aria }.
 */
export function formRows(fields, record, words, names) {
	const rows = [];
	const sections = sectionsOf(fields, words.details);
	const count = sections.length;
	for (let index = 0; index < count; index += 1) {
		rows.push({
			id: `section-${index}`,
			label: sections[index].heading,
			field: false,
		});
		const sectionFields = sections[index].fields;
		const fieldCount = sectionFields.length;
		for (let cursor = 0; cursor < fieldCount; cursor += 1) {
			const field = sectionFields[cursor];
			const key = idText(field.key);
			const label = fillText(field.label || key, ...names);
			rows.push({
				id: key,
				key,
				label,
				value: idText(record[key]),
				// A record with no label is named by its id, so the empty name shows it.
				placeholder: key === 'label' ? idText(record.id) : '',
				inputType: field.number === true ? 'number' : 'text',
				unit: idText(field.unit),
				long: field.long === true,
				field: true,
				aria: {
					label,
				},
			});
		}
	}
	return rows;
}
// Read, the sections; editing, the form.
function fillFields(state, fields, record, names, titleKey) {
	if (state.editing) {
		state.fields = formRows(fields, record, state.words, names);
		return;
	}
	state.sections = readSections(fields, record, state.words, names, titleKey);
}
/**
 * What an editable record offers: the form (edit), Connect (create) and
 * Delete (remove). Access turns each off on its own, and a chart that is not
 * editable offers none.
 * @param {object} context - The chart's editable and access.
 * @returns {{edit: boolean, create: boolean, remove: boolean}} The rights.
 */
function editRights(context) {
	const editable = context.editable === true;
	return {
		edit: editable && accessAllows(context.access, 'canEdit'),
		create: editable && accessAllows(context.access, 'canCreate'),
		remove: editable && accessAllows(context.access, 'canDelete'),
	};
}
/**
 * The button group: Edit, or Done while editing, and Connect on a device
 * that is not already waiting for its other end, each while its right holds.
 * @param {object} state - The inspector's state so far.
 * @param {object} rights - From editRights().
 * @param {boolean} connects - The record is a device.
 * @returns {object[]} Button group rows: { value, text, leadicon }.
 */
function actionItems(state, rights, connects) {
	const words = state.words;
	const items = [];
	if (rights.edit) {
		items.push({
			value: 'edit',
			text: state.editing ? words.done : words.edit,
			leadicon: state.editing ? 'check' : 'pencil',
		});
	}
	if (connects && rights.create && state.connecting === false) {
		items.push({
			value: 'connect',
			text: words.connect,
			leadicon: 'cable',
		});
	}
	return items;
}
function categoryKey(record, categories) {
	const category = idText(record.category);
	if (recordOf(categories, category) !== null) {
		return category;
	}
	return 'other';
}
/**
 * The kind picker's rows: a heading per category, in the category table's
 * order, over that category's kinds.
 * @param {object} kinds - Kind table.
 * @param {object} categories - Category table.
 * @returns {object[]} Menu items.
 */
export function kindItems(kinds, categories) {
	const items = [];
	const kindKeys = Object.keys(kinds);
	const kindCount = kindKeys.length;
	const categoryKeys = Object.keys(categories);
	const categoryCount = categoryKeys.length;
	for (let index = 0; index < categoryCount; index += 1) {
		const category = categoryKeys[index];
		let headed = false;
		for (let kindIndex = 0; kindIndex < kindCount; kindIndex += 1) {
			const record = recordOf(kinds, kindKeys[kindIndex]);
			if (record === null || categoryKey(record, categories) !== category) {
				continue;
			}
			if (headed === false) {
				items.push({
					label: wordOf(categories, category),
					heading: true,
				});
				headed = true;
			}
			items.push({
				label: wordOf(kinds, kindKeys[kindIndex]),
				value: kindKeys[kindIndex],
				icon: idText(record.icon),
			});
		}
	}
	return items;
}
function statusItems(statuses, noneWord) {
	const items = [
		{
			label: noneWord,
			value: '',
		},
	];
	const keys = Object.keys(statuses);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const record = recordOf(statuses, keys[index]);
		if (record === null) {
			continue;
		}
		const tone = idText(record.tone);
		items.push({
			label: wordOf(statuses, keys[index]),
			value: keys[index],
			icon: idText(record.icon),
			iconTone: tone === '' || tone === NO_TONE ? 'muted' : tone,
		});
	}
	return items;
}
function mediumItems(relations) {
	const items = [];
	const keys = Object.keys(relations);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		if (recordOf(relations, keys[index]) !== null) {
			items.push({
				label: wordOf(relations, keys[index]),
				value: keys[index],
			});
		}
	}
	return items;
}
function picker(key, label, value, items) {
	return {
		id: key,
		key,
		label,
		value,
		items,
		filter: items.length > 12,
		aria: {
			label,
		},
	};
}
function nameOf(devices, id) {
	const device = devices.get(id);
	return device ? deviceLabel(device) : id;
}
function linkDetail(link, relations) {
	const relation = idText(link.relation);
	return joinLine([
		relation === '' ? '' : wordOf(relations, relation),
		speedText(link.speed),
	], '');
}
function linkRows(context, id) {
	const rows = [];
	const vocab = context.vocab;
	const links = context.deviceLinks;
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		const link = links[index];
		const other = idText(link.from) === id ? idText(link.to) : idText(link.from);
		const device = context.devices.get(other);
		const mark = statusMark(vocab.statuses, link.status);
		rows.push({
			id: idText(link.id),
			label: nameOf(context.devices, other),
			detail: linkDetail(link, vocab.relations),
			icon: idText(device?.icon) || idText(recordOf(vocab.kinds, idText(device?.kind))?.icon) || 'cable',
			statusWord: mark.word,
			statusTone: mark.tone,
		});
	}
	return rows;
}
function deviceView(state, context, rights) {
	const vocab = context.vocab;
	const words = context.words;
	const device = context.device;
	const kind = idText(device.kind);
	const mark = statusMark(vocab.statuses, device.status);
	state.heading = deviceLabel(device);
	state.caption = joinLine([
		kind === '' ? '' : wordOf(vocab.kinds, kind),
		idText(device.model),
	], state.heading);
	state.icon = idText(device.icon) || idText(recordOf(vocab.kinds, kind)?.icon) || 'box';
	state.statusWord = mark.word;
	state.statusTone = mark.tone;
	state.statusLit = asksForLook(mark.tone);
	state.recordKey = `device:${idText(device.id)}`;
	// The title is the device's name, so its label is not listed again.
	fillFields(state, context.fields.device, device, [], 'label');
	state.rows = linkRows(context, idText(device.id));
	state.rowsHeading = words.links;
	state.removeText = fillText(words.removeDevice, state.heading);
	state.removeDetail = context.deviceLinks.length > 0 ? fillText(words.removeDeviceLinks, context.deviceLinks.length) : '';
	if (state.editing) {
		state.pickers = [
			picker('kind', words.kind, kind, kindItems(vocab.kinds, vocab.categories)),
			picker('status', words.status, idText(device.status), statusItems(vocab.statuses, words.noStatus)),
		];
	}
	state.actions = actionItems(state, rights, true);
	state.removable = rights.remove;
}
function linkView(state, context, rights) {
	const vocab = context.vocab;
	const words = context.words;
	const link = context.link;
	const fromName = nameOf(context.devices, idText(link.from));
	const toName = nameOf(context.devices, idText(link.to));
	const mark = statusMark(vocab.statuses, link.status);
	state.heading = fillText(words.linkHeading, fromName, toName);
	state.caption = linkDetail(link, vocab.relations);
	state.icon = 'cable';
	state.statusWord = mark.word;
	state.statusTone = mark.tone;
	state.statusLit = asksForLook(mark.tone);
	state.recordKey = `link:${idText(link.id)}`;
	// The title names the two ends, so a link's own label is still listed.
	fillFields(state, context.fields.link, link, [fromName, toName], '');
	state.removeText = fillText(words.removeLink, fromName, toName);
	if (state.editing) {
		state.pickers = [
			picker('relation', words.medium, idText(link.relation), mediumItems(vocab.relations)),
			picker('status', words.status, idText(link.status), statusItems(vocab.statuses, words.noStatus)),
		];
	}
	state.actions = actionItems(state, rights, false);
	state.removable = rights.remove;
}
function groupView(state, context, rights) {
	const vocab = context.vocab;
	const group = context.group;
	const record = group.record ?? {
		id: group.id,
	};
	const kind = recordOf(vocab.groupKinds, group.kind);
	state.heading = idText(record.label) || group.id;
	state.caption = joinLine([
		wordOf(vocab.groupKinds, group.kind),
		idText(record.cidr),
	], state.heading);
	state.icon = idText(record.icon) || idText(kind?.icon) || 'layers';
	state.recordKey = `group:${group.id}`;
	fillFields(state, context.fields.group, record, [], 'label');
	state.actions = actionItems(state, rights, false);
}
/**
 * Everything the inspector shows. mode is empty, device, link or group, and
 * the context names the record of that mode.
 * @param {object} context - mode, editable, access ({ canEdit, canCreate, canDelete }, or null), editing, words, vocab, devices (a Map by id), device, deviceLinks, link, group ({ id, kind, record }), groupRows, fields ({ device, link, group }), connecting (the source's name, or empty) and peek (the popover's read-only view).
 * @returns {object} The inspector's state.
 */
export function inspectorState(context) {
	const words = context.words;
	const rights = editRights(context);
	const state = {
		mode: context.mode,
		peek: context.peek === true,
		recordKey: context.mode,
		editing: rights.edit && context.editing === true && context.mode !== 'empty',
		heading: '',
		caption: '',
		icon: '',
		statusWord: '',
		statusTone: NO_TONE,
		statusLit: false,
		pickers: [],
		sections: [],
		fields: [],
		rows: [],
		rowsHeading: '',
		rowsCaption: '',
		connecting: context.connecting !== '',
		connectText: fillText(words.connecting, context.connecting),
		actions: [],
		removable: false,
		removeText: '',
		removeDetail: '',
		words,
	};
	switch (context.mode) {
		case 'device': {
			deviceView(state, context, rights);
			break;
		}
		case 'link': {
			linkView(state, context, rights);
			break;
		}
		case 'group': {
			groupView(state, context, rights);
			break;
		}
		default: {
			state.rows = context.groupRows;
			state.rowsHeading = context.groupRows.length > 0 ? words.groups : '';
			break;
		}
	}
	state.rowsCaption = state.rows.length > 0 ? String(state.rows.length) : '';
	return state;
}
/**
 * `<ui-network-inspector>` — the details region of ui-network-chart: the
 * picked device, link or group with its status and actions, what is known
 * of it by section or, editing, a form of every field, and the links or
 * groups under it. The chart writes its whole state and turns its events
 * into changes.
 */
export class UINetworkInspector extends WebComponent {
	static url = import.meta.url;
	static styles = {
		metro: '../../core/metro/metro.css',
		networkInspector: './inspector.css',
	};
	static state = {
		// empty, device, link or group.
		mode: 'empty',
		// The popover's view: it reads only, as one stack inside the popover's part, with a close button.
		peek: false,
		// What is shown (mode and id). A new one plays the parts' arrival.
		recordKey: '',
		// The form is open: every field is an input, and the kind, status and medium menus show.
		editing: false,
		heading: '',
		caption: '',
		icon: '',
		statusWord: '',
		statusTone: NO_TONE,
		// The status asks for a look, so the disc fills with its tone.
		statusLit: false,
		// The kind, status and medium menus while editing: { key, label, value, items, filter, aria }.
		pickers: [],
		// What is known while reading, by section: { id, heading, items, wrap }. items are ui-detail-list pairs.
		sections: [],
		// The form while editing: a section heading { id, label, field: false } before its fields { id, key, label, value, placeholder, inputType, unit, long, field: true, aria }.
		fields: [],
		// The links of a device, or the groups when nothing is picked: { id, label, detail, icon, statusWord, statusTone }.
		rows: [],
		rowsHeading: '',
		rowsCaption: '',
		connecting: false,
		connectText: '',
		// The button group: Edit or Done, and Connect on a device, each while access allows it: { value, text, leadicon }.
		actions: [],
		// Delete shows: the record is a device or a link, and access allows deleting it.
		removable: false,
		removeText: '',
		removeDetail: '',
		words: {},
	};
	// Every new pick, and every open or close of the form, takes the next turn, so only the latest arrival plays.
	arrivalTurn = 0;
	// The record the parts last arrived for.
	arrivedKey = '';
	onConnect() {
		super.onConnect();
		this.observe(['recordKey', 'editing'], this.queueArrival);
	}
	/*
	 * A new pick's parts rise into place one after another on the metro beat,
	 * and so do the form's when it opens or closes. They start in the frame
	 * the new details first paint in. The popover's own morph is its motion,
	 * so its stack does not rise.
	 */
	async queueArrival() {
		this.arrivalTurn += 1;
		const turn = this.arrivalTurn;
		if (this.state.peek === true) {
			return;
		}
		await this.nextFrame();
		const parts = this.arrivingParts();
		if (turn !== this.arrivalTurn || parts.length === 0 || !this.refs.body) {
			return;
		}
		playTileIntro(parts, this.refs.body, 'rise');
	}
	// The parts on show, top to bottom. A new pick brings every part in; the form opening or closing brings in the details.
	arrivingParts() {
		const details = this.refs.details;
		if (this.arrivedKey === this.state.recordKey) {
			return details && details.hidden !== true ? [details] : [];
		}
		this.arrivedKey = this.state.recordKey;
		const parts = [];
		const regions = [
			this.refs.empty,
			this.refs.head,
			this.refs.details,
			this.refs.rows,
		];
		const count = regions.length;
		for (let index = 0; index < count; index += 1) {
			if (regions[index] && regions[index].hidden !== true) {
				parts.push(regions[index]);
			}
		}
		return parts;
	}
	// Beside the plane each region floats as its own part. In the popover they share the popover's.
	partClass() {
		return this.state.peek === true ? '' : 'metro-part';
	}
	emptyHidden() {
		return this.state.mode !== 'empty';
	}
	headHidden() {
		return this.state.mode === 'empty';
	}
	// A record with nothing known shows no details part at all, as a device with no links shows no rows.
	detailsHidden() {
		if (this.state.mode === 'empty') {
			return true;
		}
		return this.state.pickers.length === 0 && this.state.sections.length === 0 && this.state.fields.length === 0;
	}
	captionHidden() {
		return this.state.caption === '';
	}
	closeHidden() {
		return this.state.peek !== true;
	}
	backHidden() {
		return this.state.mode !== 'link' && this.state.mode !== 'group';
	}
	statusHidden() {
		return this.state.statusWord === '';
	}
	// The row holds the button group and Delete, so it shows while either has something to offer.
	actionsHidden() {
		return this.state.actions.length === 0 && this.state.removable !== true;
	}
	groupHidden() {
		return this.state.actions.length === 0;
	}
	removeHidden() {
		return this.state.removable !== true;
	}
	pickersHidden() {
		return this.state.pickers.length === 0;
	}
	sectionsHidden() {
		return this.state.sections.length === 0;
	}
	formHidden() {
		return this.state.fields.length === 0;
	}
	rowsHidden() {
		return this.state.rows.length === 0;
	}
	handleQuiet(domEvent) {
		domEvent.stopPropagation();
	}
	handleFieldChange(domEvent, field) {
		domEvent.stopPropagation();
		this.emit('network-inspector:field', {
			key: field.key,
			value: domEvent.detail?.data?.value ?? '',
		});
	}
	handlePick(domEvent, choice) {
		domEvent.stopPropagation();
		this.emit('network-inspector:field', {
			key: choice.key,
			value: domEvent.detail?.data?.value ?? '',
		});
	}
	handleRowSelect(domEvent, row) {
		domEvent.stopPropagation();
		this.emit('network-inspector:open', {
			id: row.id,
		});
	}
	handleBack(domEvent) {
		domEvent.stopPropagation();
		this.emit('network-inspector:back');
	}
	// Edit and Done ask the chart to open or close the form; Connect waits for the other end.
	handleAction(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value;
		if (value === 'edit') {
			this.emit('network-inspector:edit', {
				editing: this.state.editing !== true,
			});
			return;
		}
		if (value === 'connect') {
			this.emit('network-inspector:connect');
		}
	}
	handleCancel(domEvent) {
		domEvent.stopPropagation();
		this.emit('network-inspector:cancel');
	}
	// The popover's Close.
	handleClose(domEvent) {
		domEvent.stopPropagation();
		this.emit('network-inspector:close');
	}
	/*
	 * The delete asks first, from the button, and reports only a yes, so the
	 * chart never removes what was not confirmed.
	 */
	async handleRemove(domEvent) {
		domEvent.stopPropagation();
		const accepted = await this.confirm(this.state.removeText, {
			anchor: this.refs.remove,
			description: this.state.removeDetail,
			actionLabel: this.state.words.remove,
			actionIcon: 'trash-2',
		});
		if (accepted === true) {
			this.emit('network-inspector:remove');
		}
	}
	// A menu is a field like the inputs under it: the same label over its control, on the same tracks.
	pickerRow(choice) {
		return this.partial`
			<ui-field .state.label=${choice.label} .state.size=${'sm'}>
				<ui-menu .state.selection=${'single'} .state.size=${'sm'} .state.fullwidth=${true} .state.matchWidth=${true} .state.aria=${choice.aria} .state.items=${choice.items} .state.value=${choice.value} .state.filter=${choice.filter} @menu:change=${this.handlePick} @menu:select=${this.handleQuiet} @menu:open=${this.handleQuiet} @menu:close=${this.handleQuiet}></ui-menu>
			</ui-field>`;
	}
	// One section read: its heading over the pairs ui-detail-list lays out.
	sectionRow(section) {
		return this.partial`
			<div class="network-inspector-section" data-direction="column" data-gap="xs">
				<ui-text role="heading" aria-level="3" .state.text=${section.heading} .state.variant=${'overline'}></ui-text>
				<ui-detail-list class="network-inspector-pairs" .state.items=${section.items} .state.wrap=${section.wrap} @detail-list:copy=${this.handleQuiet}></ui-detail-list>
			</div>`;
	}
	/*
	 * The form is one grid: a section's heading takes the whole row, and its
	 * fields fill the columns under it. A long field takes the whole row too.
	 */
	formRow(row) {
		if (row.field !== true) {
			return this.partial`
				<ui-text data-span="all" role="heading" aria-level="3" .state.text=${row.label} .state.variant=${'overline'}></ui-text>`;
		}
		if (row.long === true) {
			return this.partial`
				<ui-field data-span="all" .state.label=${row.label} .state.size=${'sm'}>
					<ui-textarea .state.value=${row.value} .state.aria=${row.aria} @textarea:change=${this.handleFieldChange} @textarea:input=${this.handleQuiet}></ui-textarea>
				</ui-field>`;
		}
		return this.partial`
			<ui-field .state.label=${row.label} .state.size=${'sm'}>
					<ui-input .state.value=${row.value} .state.placeholder=${row.placeholder} .state.placeholderCase=${'none'} .state.type=${row.inputType} .state.size=${'sm'} .state.aria=${row.aria} @input:change=${this.handleFieldChange} @input:input=${this.handleQuiet} @input:focus=${this.handleQuiet} @input:blur=${this.handleQuiet}>
						<span slot="trailing" ?hidden=${row.unit === ''}>${row.unit}</span>
					</ui-input>
			</ui-field>`;
	}
	listRow(row) {
		return this.partial`
			<ui-item class="network-inspector-row" .state.heading=${row.label} .state.description=${row.detail} .state.icon=${row.icon} .state.mediaVariant=${'icon'} .state.size=${'sm'} .state.align=${'center'} .state.interactive=${true} .state.value=${row.id} @item:select=${this.handleRowSelect}>
				<ui-badge slot="actions" ?hidden=${row.statusWord === ''} .state.label=${row.statusWord} .state.tone=${row.statusTone} .state.dot=${true} .state.size=${'sm'}></ui-badge>
			</ui-item>`;
	}
	/*
	 * Each region is one part: the empty state, the head (the disc, the name,
	 * the status and the actions), the details (the menus and the sections,
	 * or the form) and the rows. No frame holds them: beside the plane each
	 * floats on its own fill, and in the popover they stack on the popover's.
	 */
	render() {
		this.html`
			<div class="network-inspector" #body data-direction="column" ?data-peek=${this.state.peek} role="region" aria-label=${this.state.words.details}>
				<ui-alert class="network-inspector-banner" .state.tone=${'info'} .state.variant=${'soft'} .state.layout=${'inline'} .state.icon=${'cable'} .state.open=${this.state.connecting}>
					<span>${this.state.connectText}</span>
					<ui-button slot="actions" .state.variant=${'outline'} .state.size=${'xs'} .state.text=${this.state.words.cancel} @button:click=${this.handleCancel}></ui-button>
				</ui-alert>
				<ui-empty-state #empty data-region="empty" class=${this.partClass} ?hidden=${this.emptyHidden} .state.icon=${'mouse-pointer-click'} .state.heading=${this.state.words.emptyHeading} .state.hint=${this.state.words.empty}></ui-empty-state>
				<div #head data-region="head" class=${this.partClass} data-direction="column" data-gap="md" ?hidden=${this.headHidden}>
					<div data-direction="row" data-align="center" data-gap="sm">
						<ui-icon-button data-flex="none" ?hidden=${this.backHidden} .state.icon=${'arrow-left'} .state.size=${'sm'} .state.tooltip=${this.state.words.back} @icon-button:click=${this.handleBack}></ui-icon-button>
						<span class="network-inspector-disc metro-disc" data-direction="row" data-align="center" data-justify="center" data-tone=${this.state.statusTone} ?data-lit=${this.state.statusLit} aria-hidden="true">
							<ui-icon .state.name=${this.state.icon} .state.size=${'md'}></ui-icon>
						</span>
						<div class="network-inspector-title" data-flex="1" data-direction="column" data-gap="2xs">
							<span class="network-inspector-heading" role="heading" aria-level="2">${this.state.heading}</span>
							<span class="network-inspector-caption" ?hidden=${this.captionHidden}>${this.state.caption}</span>
						</div>
						<ui-badge data-flex="none" ?hidden=${this.statusHidden} .state.label=${this.state.statusWord} .state.tone=${this.state.statusTone} .state.dot=${true}></ui-badge>
						<ui-close-button data-flex="none" ?hidden=${this.closeHidden} .state.size=${'sm'} @close-button:click=${this.handleClose}></ui-close-button>
					</div>
					<div class="network-inspector-actions" data-direction="row" data-wrap data-align="center" data-justify="between" data-gap="sm" ?hidden=${this.actionsHidden}>
						<ui-button-group ?hidden=${this.groupHidden} .state.variant=${'outline'} .state.size=${'sm'} .state.items=${this.state.actions} @button-group:click=${this.handleAction}></ui-button-group>
						<ui-button #remove ?hidden=${this.removeHidden} .state.variant=${'outline'} .state.tone=${'danger'} .state.size=${'sm'} .state.leadicon=${'trash-2'} .state.text=${this.state.words.remove} @button:click=${this.handleRemove}></ui-button>
					</div>
				</div>
				<div #details data-region="details" class=${this.partClass} data-direction="column" data-gap="md" ?hidden=${this.detailsHidden}>
					<div class="network-inspector-grid" data-grid data-gap="md" ?hidden=${this.pickersHidden}>${this.list('pickers', this.pickerRow)}</div>
					<div class="network-inspector-grid" data-grid data-gap="md" ?hidden=${this.sectionsHidden}>${this.list('sections', this.sectionRow)}</div>
					<div class="network-inspector-grid" data-grid data-gap="md" ?hidden=${this.formHidden}>${this.list('fields', this.formRow)}</div>
				</div>
				<div #rows data-region="rows" class=${this.partClass} data-direction="column" data-gap="xs" ?hidden=${this.rowsHidden}>
					<div data-direction="row" data-align="center" data-gap="xs">
						<ui-text role="heading" aria-level="3" .state.text=${this.state.rowsHeading} .state.variant=${'overline'}></ui-text>
						<ui-badge .state.label=${this.state.rowsCaption} .state.size=${'sm'} .state.tone=${'neutral'}></ui-badge>
					</div>
					<div class="network-inspector-grid network-inspector-list" data-grid data-column-gap="md" data-row-gap="2xs">${this.list('rows', this.listRow)}</div>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-network-inspector', UINetworkInspector);
