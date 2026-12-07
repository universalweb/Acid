/**
 * <i0-component name="network-chart" tag="ui-network-chart" version="2.3.4">
 *
 * NAME: network-chart
 * TAG: ui-network-chart
 * CATEGORY: base>data>trees
 * TAGS: network, topology, infrastructure, router, firewall, switch, server, device, inventory, monitoring, graph, admin
 * VERSION: 2.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A map of an IT network: routers, firewalls, switches, servers, AI
 * servers and clients, ranked by tier, with their links, status and
 * groups. An admin finds a device by name, address, host name or MAC,
 * opens its details over the map with a card's details button, drags a
 * card to a new place, filters and groups the map, and with editing on
 * changes it in place: each edit is a cancelable event the host carries
 * out on the real equipment. Every kind, medium, status, group kind and
 * word is a table the caller extends.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-network-chart
 *   .state.items=${this.state.devices}
 *   .state.links=${this.state.links}></ui-network-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   devices: [
 *     {
 *       id: 'isp',
 *       label: 'Internet',
 *       kind: 'internet',
 *     },
 *     {
 *       id: 'fw-01',
 *       kind: 'firewall',
 *       address: '10.0.0.1',
 *       status: 'online',
 *     },
 *     {
 *       id: 'core-sw',
 *       kind: 'core-switch',
 *       address: '10.0.0.2',
 *       status: 'degraded',
 *     },
 *     {
 *       id: 'web-01',
 *       kind: 'server',
 *       address: '10.0.1.10',
 *     },
 *   ],
 *   links: [
 *     {
 *       from: 'isp',
 *       to: 'fw-01',
 *       relation: 'wan',
 *     },
 *     {
 *       from: 'fw-01',
 *       to: 'core-sw',
 *       relation: 'fiber',
 *       speed: 10000,
 *     },
 *     {
 *       from: 'core-sw',
 *       to: 'web-01',
 *       relation: 'copper',
 *       speed: 1000,
 *       status: 'down',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * network-chart:select { id:string, item:object }
 * network-chart:focus { id:string, item:object }
 * network-chart:toggle { id:string, expanded, folded:array, item:object }
 * network-chart:change { op:add, update or remove, target:device, link or group, id:string, item:object, changes:object or undefined, links:array or undefined }
 * network-chart:move { id:string, x:number, y:number, moved:object, item:object or null }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-org-chart
 * ui-tree
 * ui-search-input
 * ui-multi-select
 * ui-inplace
 * ui-toggle-group
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/menu/index.js';
import 'uwc/multi-select/index.js';
import 'uwc/search-input/index.js';
import 'uwc/select/index.js';
import 'uwc/toggle-group/index.js';
import './popover.js';
import {
	isArray,
	isPlainObject,
	WebComponent,
} from 'uwc';
import {
	fillText,
	mergeWords,
} from 'uwc/core/format/text.js';
import {
	hasMoves,
	mergeTable,
} from 'uwc/org-chart/index.js';
import {
	accessAllows,
	applyNetworkChange,
	changeFlag,
	fieldOf,
	fieldValue,
	groupRecord,
	idsOf,
	linksTouching,
	linksWithIds,
} from './edits.js';
import {
	inspectorState,
	kindItems,
} from './inspector.js';
import {
	cardKinds,
	chartEdges,
	chartGroups,
	chartItems,
	deviceLabel,
	deviceList,
	devicesById,
	filterOptions,
	findDevice,
	freeId,
	groupOptions,
	idText,
	keptDevices,
	linesOf,
	linkList,
	paintRelations,
	paintStatuses,
	rankDevices,
	shownIds,
} from './network.js';
import {
	CATEGORIES,
	DEVICE_FIELDS,
	GROUP_FIELDS,
	GROUP_KINDS,
	KINDS,
	LINK_FIELDS,
	MEDIA,
	STATUSES,
} from './vocabulary.js';
/*
 * Every word the chart shows or speaks. A caller's words merge over these
 * one key at a time. {0} and {1} fill with the names a message is about.
 */
export const WORDS = Object.freeze({
	name: 'Network',
	search: 'Find a host, IP or MAC',
	kinds: 'Kinds',
	allKinds: 'All kinds',
	statuses: 'Statuses',
	allStatuses: 'All statuses',
	groupBy: 'Group by',
	none: 'None',
	ranking: 'Rank by',
	tiers: 'Tiers',
	hops: 'Hops',
	direction: 'Direction',
	down: 'Down',
	right: 'Right',
	add: 'Add device',
	details: 'Details',
	showDetails: 'Show details',
	emptyHeading: 'Nothing picked',
	empty: 'Select a device to see its details.',
	edit: 'Edit',
	done: 'Done',
	links: 'Links',
	groups: 'Groups',
	groupDevices: 'Devices: {0}',
	kind: 'Kind',
	status: 'Status',
	noStatus: 'No status',
	medium: 'Medium',
	linkHeading: '{0} to {1}',
	back: 'Back',
	connect: 'Connect',
	connecting: 'Press the device to link {0} to.',
	cancel: 'Cancel',
	remove: 'Delete',
	removeDevice: 'Delete {0}?',
	removeDeviceLinks: 'Links deleted with it: {0}.',
	removeLink: 'Delete the link from {0} to {1}?',
});
export {
	networkFromRecords,
	parseNetworkLines,
} from './fromRecords.js';
export {
	DOCUMENT_KEYS,
	networkProblems,
} from './problems.js';
export { applyNetworkChange };
// A link made by connecting two devices starts as the common cable, and its medium is picked next.
const NEW_LINK_MEDIUM = 'copper';
function linkById(links, id) {
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		if (idText(links[index].id) === id) {
			return links[index];
		}
	}
	return null;
}
function fieldList(given, defaults) {
	return isArray(given) ? given : defaults;
}
export class UINetworkChart extends WebComponent {
	static url = import.meta.url;
	static styles = {
		networkChart: './index.css',
	};
	static state = {
		/*
		 * The records, the tables, the lines and the field lists below are the
		 * network document an AI tool writes, and skills/uwc/network-chart.md
		 * is its standard. A record-shape change edits that file in the same
		 * commit and bumps its version.
		 */
		// Devices: { id, label, kind, status?, address?, hostname?, mac?, dns?, vendor?, model?, os?, site?, zone?, subnet?, vlan?, rack?, tier?, metrics?, notes?, icon?, aria? }.
		items: [],
		// Links: { id?, from, to, relation?, status?, speed?, fromPort?, toPort?, utilization?, label?, flow? }. relation is the medium.
		links: [],
		// Groups: { id, kind, label?, cidr?, vlanId?, icon?, tone?, notes? }. A device's field named by kind holds the group's id.
		groups: [],
		// Caller tables, merged over the built-in ones one record at a time.
		kinds: {},
		relations: {},
		statuses: {},
		groupKinds: {},
		categories: {},
		// Which fields fill a card's two lines and a link's chip: { author, description, link }.
		lines: {},
		// The inspector's field lists. null keeps the built-in list.
		deviceFields: null,
		linkFields: null,
		groupFields: null,
		words: {},
		// tiers or hops.
		ranking: 'tiers',
		// A group kind, or empty for no groups.
		groupBy: '',
		direction: 'down',
		value: '',
		focus: '',
		focusHops: 1,
		// The devices whose onward links are folded. A fold on the map writes it, so a render binds what is drawn.
		folded: [],
		// The picked filters. Nothing picked shows every device.
		shownCategories: [],
		shownStatuses: [],
		toolbar: true,
		// The details region beside the plane. It keeps its place while nothing is picked, so a pick never moves the map. Off, the details open only in the popover, and the chart reads only.
		inspector: true,
		// A press on a device opens its details over the map, out of its card.
		popover: true,
		// A mouse or a pen drags a card to a new place, and its links follow it.
		movable: true,
		// Where drags put cards: { [id]: { x, y } }, in pixels from where the layout puts each one. A drag writes it, so a render binds what is drawn.
		moved: {},
		// How a device name too long for its card shows: end, start or none. The map's cards take it.
		nameOverflow: 'end',
		// Edits on: the inspector's fields, Add device, Connect and Delete. Off, the chart reads only.
		editable: false,
		// Which edits an editable chart allows: { canEdit, canCreate, canDelete }. A flag set to false turns that edit off; null leaves them all on.
		access: null,
		// The inspector's form is open: Edit opens it, Done closes it, and a device or link just made opens in it.
		editing: false,
		// The device a link is being drawn from, while Connect waits for the other end.
		connecting: '',
		// The link or the group the inspector shows instead of the picked device.
		linkId: '',
		groupId: '',
		aria: {},
		// Derived for the inner chart, the toolbar and the inspector.
		chartItems: [],
		chartEdges: [],
		chartGroups: [],
		chartRanks: null,
		chartKinds: {},
		chartRelations: {},
		chartStatuses: {},
		chartAria: {},
		// The details button on every card while the popover is on: { icon, label }.
		cardAction: {},
		wordTable: {},
		categoryOptions: [],
		statusOptions: [],
		groupChoices: [],
		addChoices: [],
		rankingChoices: [],
		directionChoices: [],
		rankingAria: {},
		directionAria: {},
		inspectorView: {},
		// The popover's read-only view of the same pick.
		peekView: {},
	};
	onInit() {
		// The merged tables, the devices the filters keep (which search looks through), every device by id, and the groups drawn.
		this.vocab = null;
		this.shownDevices = [];
		this.deviceIndex = new Map();
		this.groupRows = [];
		this.groupCounts = new Map();
		// The ids the filters keep, and the device the popover is open on (empty while it is closed).
		this.shown = new Set();
		this.peekId = '';
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'items', 'links', 'groups', 'kinds', 'relations', 'statuses', 'groupKinds', 'categories', 'lines', 'words', 'ranking', 'groupBy', 'shownCategories', 'shownStatuses',
		], this.derive);
		this.observe([
			'words', 'aria', 'popover',
		], this.syncWords);
		this.observe([
			'value', 'linkId', 'groupId', 'connecting', 'editable', 'access', 'inspector', 'editing', 'deviceFields', 'linkFields', 'groupFields', 'popover',
		], this.syncInspector);
		// A new ranking, grouping or direction lays the map out afresh, so the cards drags moved go back.
		this.observe([
			'ranking', 'groupBy', 'direction',
		], this.clearMoved);
		this.derive();
		this.syncWords();
	}
	/**
	 * The words with the caller's over the built-in ones.
	 * @returns {object} Words by key.
	 */
	wordsOf() {
		return mergeWords(WORDS, this.state.words);
	}
	/**
	 * The tables the chart reads, the caller's records over the built-in ones.
	 * @returns {object} kinds, relations, statuses, groupKinds and categories.
	 */
	vocabulary() {
		return {
			kinds: mergeTable(KINDS, this.state.kinds),
			relations: mergeTable(MEDIA, this.state.relations),
			statuses: mergeTable(STATUSES, this.state.statuses),
			groupKinds: mergeTable(GROUP_KINDS, this.state.groupKinds),
			categories: mergeTable(CATEGORIES, this.state.categories),
		};
	}
	/*
	 * One pass from the records to the inner chart's state. Every rank is
	 * taken over the whole network, so a filter hides devices without moving
	 * the ones it keeps to another rank.
	 */
	derive() {
		const vocab = this.vocabulary();
		const words = this.wordsOf();
		const devices = deviceList(this.state.items);
		const records = linkList(this.state.links);
		const shown = shownIds(devices, vocab, this.state.shownCategories, this.state.shownStatuses);
		const kept = keptDevices(devices, shown);
		const lines = linesOf(this.state.lines);
		const grouped = chartGroups(kept, this.state.groups, this.state.groupBy, vocab.groupKinds);
		const options = filterOptions(devices, vocab);
		const ranks = rankDevices(devices, records, vocab.kinds, this.state.ranking);
		this.vocab = vocab;
		this.shown = shown;
		this.shownDevices = kept;
		this.deviceIndex = devicesById(devices);
		this.groupRows = grouped.rows;
		this.groupCounts = countGroups(grouped.of);
		this.assignState({
			chartItems: chartItems(kept, vocab.kinds, lines, grouped.of),
			chartEdges: chartEdges(records, ranks, shown, lines.link, vocab.relations),
			chartGroups: grouped.rows,
			chartRanks: ranks,
			chartKinds: cardKinds(vocab.kinds),
			chartRelations: paintRelations(vocab.relations),
			chartStatuses: paintStatuses(vocab.statuses),
			categoryOptions: options.categories,
			statusOptions: options.statuses,
			groupChoices: groupOptions(devices, vocab.groupKinds, words.none),
			addChoices: kindItems(vocab.kinds, vocab.categories),
		});
		this.syncInspector();
	}
	syncWords() {
		const words = this.wordsOf();
		this.assignState({
			wordTable: words,
			rankingChoices: [
				{
					value: 'tiers',
					label: words.tiers,
				},
				{
					value: 'hops',
					label: words.hops,
				},
			],
			directionChoices: [
				{
					value: 'down',
					label: words.down,
				},
				{
					value: 'right',
					label: words.right,
				},
			],
			rankingAria: {
				label: words.ranking,
			},
			directionAria: {
				label: words.direction,
			},
			chartAria: {
				label: words.name,
				...(isPlainObject(this.state.aria) ? this.state.aria : {}),
			},
			cardAction: this.state.popover === true ? {
				icon: 'info',
				label: words.showDetails,
			} : {},
		});
	}
	/*
	 * The inspector shows the link or group it was sent to, else the picked
	 * device, else the groups. A link or a group that is gone falls back. The
	 * popover reads the same pick, never as a form.
	 */
	syncInspector() {
		if (this.vocab === null) {
			return;
		}
		const words = this.wordsOf();
		const links = linksWithIds(this.state.links);
		const deviceId = idText(this.state.value);
		const device = this.deviceOf(deviceId);
		const link = linkById(links, idText(this.state.linkId));
		const groupBy = idText(this.state.groupBy);
		const groupId = idText(this.state.groupId);
		const context = {
			mode: this.inspectorMode(device, link, groupBy, groupId),
			editable: this.editsOn(),
			editing: this.state.editing === true,
			words,
			vocab: this.vocab,
			devices: this.deviceIndex,
			device,
			deviceLinks: device === null ? [] : linksTouching(links, deviceId),
			link,
			access: this.state.access,
			group: {
				id: groupId,
				kind: groupBy,
				record: groupRecord(this.state.groups, groupBy, groupId),
			},
			groupRows: this.groupListRows(words),
			fields: {
				device: fieldList(this.state.deviceFields, DEVICE_FIELDS),
				link: fieldList(this.state.linkFields, LINK_FIELDS),
				group: fieldList(this.state.groupFields, GROUP_FIELDS),
			},
			connecting: this.connectingName(),
		};
		this.assignState({
			inspectorView: inspectorState(context),
			peekView: inspectorState({
				...context,
				editable: false,
				editing: false,
				connecting: '',
				peek: true,
			}),
		});
		// The popover is about one device: once that device is no longer picked or shown, or the popover is off, it closes.
		if (this.peekId !== '' && (this.state.popover !== true || deviceId !== this.peekId || !this.shown.has(deviceId))) {
			this.closePeek();
		}
	}
	inspectorMode(device, link, groupBy, groupId) {
		if (link !== null) {
			return 'link';
		}
		if (groupBy !== '' && groupId !== '' && this.groupCounts.has(groupId)) {
			return 'group';
		}
		if (device !== null) {
			return 'device';
		}
		return 'empty';
	}
	// The groups drawn, as rows the inspector lists when nothing is picked.
	groupListRows(words) {
		const rows = [];
		const count = this.groupRows.length;
		for (let index = 0; index < count; index += 1) {
			const group = this.groupRows[index];
			rows.push({
				id: group.id,
				label: group.label,
				detail: fillText(words.groupDevices, this.groupCounts.get(group.id) || 0),
				icon: group.icon || 'layers',
				statusWord: '',
				statusTone: 'neutral',
			});
		}
		return rows;
	}
	connectingName() {
		const source = this.deviceOf(idText(this.state.connecting));
		return source === null ? '' : deviceLabel(source);
	}
	/**
	 * The caller's device record for an id.
	 * @param {string} id - Device id.
	 * @returns {object|null} The record, or null.
	 */
	deviceOf(id) {
		return this.deviceIndex.get(id) ?? null;
	}
	/*
	 * Edits happen in the inspector: the popover reads only, so a chart
	 * without its inspector reads only too, whatever editable says.
	 */
	editsOn() {
		return this.state.editable === true && this.state.inspector === true;
	}
	/**
	 * Whether the chart offers one kind of edit: it is editable, with its
	 * inspector, and access leaves that edit on.
	 * @param {string} flag - canEdit, canCreate or canDelete.
	 * @returns {boolean} True when the edit is offered.
	 */
	editAllowed(flag) {
		return this.editsOn() && accessAllows(this.state.access, flag);
	}
	/**
	 * Announce one change. The host prevents it to keep the chart as it is,
	 * for instance while it pushes the change to the device first. A change
	 * the chart does not offer (read only, or turned off by access) is
	 * refused before it is announced.
	 * @param {object} change - `{ op, target, id, item, changes? }`.
	 * @returns {boolean} False when the chart refused it or the host prevented it.
	 */
	commit(change) {
		if (this.editAllowed(changeFlag(change)) === false) {
			return false;
		}
		return this.emit('network-chart:change', change, {
			cancelable: true,
		});
	}
	/**
	 * The working copy with one change applied, as new items, links and groups.
	 * @param {object} change - A change the host let through.
	 * @returns {{items: object[], links: object[], groups: object[]}} The records.
	 */
	applied(change) {
		return applyNetworkChange({
			items: this.state.items,
			links: this.state.links,
			groups: this.state.groups,
		}, change);
	}
	// Announce a change, and apply it unless the host prevented it.
	edit(change) {
		if (this.commit(change) !== false) {
			this.assignState(this.applied(change));
		}
	}
	// Pick a device: the inspector shows it, and the host hears network-chart:select.
	pickDevice(id) {
		this.assignState({
			value: id,
			linkId: '',
			groupId: '',
		});
		this.emit('network-chart:select', {
			id,
			item: this.deviceOf(id),
		});
	}
	/*
	 * A press picks the device and the inspector shows it. An open popover
	 * follows the press to that card. While Connect waits, a press on another
	 * device draws the link to it, and the inspector shows that link.
	 */
	handleSelect(domEvent) {
		domEvent.stopPropagation();
		const id = idText(domEvent.detail?.data?.id);
		const source = idText(this.state.connecting);
		const following = this.peekId !== '';
		this.pickDevice(id);
		if (source !== '' && source !== id) {
			this.connect(source, id);
		}
		if (following) {
			this.peekAt(id);
		}
	}
	/*
	 * A card's details button opens the popover out of that card and picks
	 * the device. On the card the popover is open on, it closes it.
	 */
	handleCardAction(domEvent) {
		domEvent.stopPropagation();
		const id = idText(domEvent.detail?.data?.id);
		if (id === '') {
			return;
		}
		if (this.peekId === id) {
			this.closePeek();
			return;
		}
		if (idText(this.state.value) !== id) {
			this.pickDevice(id);
		}
		this.peekAt(id);
	}
	/**
	 * Open the details over the map, out of the card drawn for an id, or glide
	 * them over to it when they are open on another card.
	 * @param {string} id - The device.
	 * @returns {void}
	 */
	peekAt(id) {
		if (this.state.popover !== true) {
			return;
		}
		const anchor = this.refs.plane?.nodeAnchor(id) ?? null;
		if (anchor === null) {
			this.closePeek();
			return;
		}
		this.peekId = id;
		this.refs.peek?.openAt(anchor);
	}
	closePeek() {
		this.peekId = '';
		this.refs.peek?.close();
	}
	// The open popover takes its new size and place after its details change: a link opened from it, or Back.
	replacePeek() {
		if (this.peekId !== '') {
			this.peekAt(this.peekId);
		}
	}
	/*
	 * A click on the map that lands on no card (the plane, a group's box, Show
	 * all) closes the popover. A press on a card picks or focuses it instead,
	 * and a pan swallows its own click.
	 */
	handleMapClick(domEvent) {
		if (this.peekId !== '' && !pathHasCard(domEvent.composedPath())) {
			this.closePeek();
		}
	}
	/*
	 * The details have closed: the chart's own close, Escape, a press outside or
	 * a scroll. Focus they held has gone back to what had it as they opened, a
	 * card's details button.
	 */
	handlePeekClose(domEvent) {
		domEvent.stopPropagation();
		this.peekId = '';
	}
	handleInspectorClose(domEvent) {
		domEvent.stopPropagation();
		this.closePeek();
	}
	// A focus moves the cards, so the popover closes first.
	handleFocus(domEvent) {
		domEvent.stopPropagation();
		const id = idText(domEvent.detail?.data?.id);
		this.closePeek();
		this.state.focus = id;
		this.emit('network-chart:focus', {
			id,
			item: this.deviceOf(id),
		});
	}
	/*
	 * The inner chart has written its folds by now. The chart keeps the same
	 * list, or its next render would bind the old one back over them. A fold
	 * moves the cards, so the popover closes.
	 */
	handleToggle(domEvent) {
		domEvent.stopPropagation();
		const id = idText(domEvent.detail?.data?.id);
		const folded = Array.from(domEvent.currentTarget?.state?.folded ?? []);
		this.closePeek();
		this.state.folded = folded;
		this.emit('network-chart:toggle', {
			id,
			expanded: domEvent.detail?.data?.expanded === true,
			folded,
			item: this.deviceOf(id),
		});
	}
	// A drag lifts a card out from under the popover, so it closes as the card lifts.
	handleCardGrab(domEvent) {
		domEvent.stopPropagation();
		this.closePeek();
	}
	/*
	 * A drag put a card down, or Reset layout put every card back (no id). The
	 * chart keeps the table the inner chart drew, so its next render binds it.
	 */
	handleCardMove(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		const id = idText(data?.id);
		const moved = isPlainObject(data?.moved) ? data.moved : {};
		this.state.moved = moved;
		this.emit('network-chart:move', {
			id,
			x: Number(data?.x) || 0,
			y: Number(data?.y) || 0,
			moved,
			item: id === '' ? null : this.deviceOf(id),
		});
	}
	clearMoved() {
		if (hasMoves(this.state.moved)) {
			this.state.moved = {};
		}
	}
	// Escape ends a Connect that is still waiting for its other end.
	handleKey(domEvent) {
		if (domEvent.key === 'Escape' && idText(this.state.connecting) !== '') {
			domEvent.preventDefault();
			this.state.connecting = '';
		}
	}
	/**
	 * Select the device a query names, and announce it. A query that names
	 * none changes nothing.
	 * @param {*} query - The words typed.
	 * @returns {string} The device id, or empty.
	 */
	selectMatch(query) {
		const id = findDevice(this.shownDevices, query);
		if (id === '' || id === String(this.state.value ?? '')) {
			return id;
		}
		this.assignState({
			value: id,
			linkId: '',
			groupId: '',
		});
		this.emit('network-chart:select', {
			id,
			item: this.deviceOf(id),
		});
		return id;
	}
	// Typing selects the first match, so the card it names shows its ring.
	handleSearch(domEvent) {
		domEvent.stopPropagation();
		this.selectMatch(domEvent.detail?.data?.value);
	}
	// Enter also focuses the match, so the chart shows it with its neighbours.
	handleSubmit(domEvent) {
		domEvent.stopPropagation();
		const id = this.selectMatch(domEvent.detail?.data?.value);
		if (id === '' || id === String(this.state.focus ?? '')) {
			return;
		}
		this.state.focus = id;
		this.emit('network-chart:focus', {
			id,
			item: this.deviceOf(id),
		});
	}
	handleCategories(domEvent) {
		domEvent.stopPropagation();
		this.state.shownCategories = domEvent.detail?.data?.values ?? [];
	}
	handleStatuses(domEvent) {
		domEvent.stopPropagation();
		this.state.shownStatuses = domEvent.detail?.data?.values ?? [];
	}
	handleGroupBy(domEvent) {
		domEvent.stopPropagation();
		this.assignState({
			groupBy: idText(domEvent.detail?.data?.value),
			groupId: '',
		});
	}
	handleRanking(domEvent) {
		domEvent.stopPropagation();
		this.state.ranking = domEvent.detail?.data?.value === 'hops' ? 'hops' : 'tiers';
	}
	handleDirection(domEvent) {
		domEvent.stopPropagation();
		this.state.direction = domEvent.detail?.data?.value === 'right' ? 'right' : 'down';
	}
	// A control event the chart does not read stays inside it.
	handleQuiet(domEvent) {
		domEvent.stopPropagation();
	}
	handleAdd(domEvent) {
		domEvent.stopPropagation();
		const kind = idText(domEvent.detail?.data?.value);
		if (kind !== '') {
			this.addDevice(kind);
		}
	}
	/**
	 * Add a device of a kind, named by a free id, and pick it so its fields
	 * open in the inspector.
	 * @param {string} kind - The kind.
	 * @returns {void}
	 */
	addDevice(kind) {
		const id = freeId(kind, new Set(this.deviceIndex.keys()));
		const item = {
			id,
			label: id,
			kind,
		};
		const change = {
			op: 'add',
			target: 'device',
			id,
			item,
		};
		if (this.commit(change) === false) {
			return;
		}
		this.assignState({
			...this.applied(change),
			value: id,
			linkId: '',
			groupId: '',
			editing: true,
		});
		this.emit('network-chart:select', {
			id,
			item,
		});
	}
	/**
	 * Draw a link from one device to another. The inspector shows it next, so
	 * its medium and ports are set from there.
	 * @param {string} from - The device Connect started at.
	 * @param {string} to - The device pressed next.
	 * @returns {void}
	 */
	connect(from, to) {
		const links = linksWithIds(this.state.links);
		const id = freeId(`link-${links.length}`, idsOf(links));
		const change = {
			op: 'add',
			target: 'link',
			id,
			item: {
				id,
				from,
				to,
				relation: NEW_LINK_MEDIUM,
			},
		};
		if (this.commit(change) === false) {
			this.state.connecting = '';
			return;
		}
		this.assignState({
			...this.applied(change),
			connecting: '',
			linkId: id,
			editing: true,
		});
	}
	handleInspectorField(domEvent) {
		domEvent.stopPropagation();
		const key = idText(domEvent.detail?.data?.key);
		const raw = domEvent.detail?.data?.value;
		if (key === '') {
			return;
		}
		const mode = this.state.inspectorView.mode;
		if (mode === 'link') {
			this.editLink(idText(this.state.linkId), key, raw);
			return;
		}
		if (mode === 'group') {
			this.editGroup(idText(this.state.groupId), key, raw);
			return;
		}
		if (mode === 'device') {
			this.editDevice(idText(this.state.value), key, raw);
		}
	}
	editDevice(id, key, raw) {
		const item = this.deviceOf(id);
		if (item === null) {
			return;
		}
		const value = fieldValue(fieldOf(fieldList(this.state.deviceFields, DEVICE_FIELDS), key), raw);
		if (idText(item[key]) === idText(value)) {
			return;
		}
		this.edit({
			op: 'update',
			target: 'device',
			id,
			item,
			changes: {
				[key]: value,
			},
		});
	}
	editLink(id, key, raw) {
		const links = linksWithIds(this.state.links);
		const item = linkById(links, id);
		if (item === null) {
			return;
		}
		const value = fieldValue(fieldOf(fieldList(this.state.linkFields, LINK_FIELDS), key), raw);
		if (idText(item[key]) === idText(value)) {
			return;
		}
		this.edit({
			op: 'update',
			target: 'link',
			id,
			item,
			changes: {
				[key]: value,
			},
		});
	}
	editGroup(id, key, raw) {
		const kind = idText(this.state.groupBy);
		const record = groupRecord(this.state.groups, kind, id);
		const value = fieldValue(fieldOf(fieldList(this.state.groupFields, GROUP_FIELDS), key), raw);
		if (idText(record?.[key]) === idText(value)) {
			return;
		}
		this.edit({
			op: record === null ? 'add' : 'update',
			target: 'group',
			id,
			item: record ?? {
				id,
				kind,
			},
			changes: {
				[key]: value,
			},
		});
	}
	handleInspectorRemove(domEvent) {
		domEvent.stopPropagation();
		const mode = this.state.inspectorView.mode;
		if (mode === 'link') {
			this.removeLink(idText(this.state.linkId));
			return;
		}
		if (mode === 'device') {
			this.removeDevice(idText(this.state.value));
		}
	}
	/**
	 * Remove a device and every link with an end at it, in one change.
	 * @param {string} id - The device.
	 * @returns {void}
	 */
	removeDevice(id) {
		const item = this.deviceOf(id);
		if (item === null) {
			return;
		}
		const change = {
			op: 'remove',
			target: 'device',
			id,
			item,
			links: linksTouching(linksWithIds(this.state.links), id),
		};
		if (this.commit(change) === false) {
			return;
		}
		this.assignState({
			...this.applied(change),
			value: '',
			focus: idText(this.state.focus) === id ? '' : this.state.focus,
			linkId: '',
			connecting: '',
		});
	}
	removeLink(id) {
		const item = linkById(linksWithIds(this.state.links), id);
		if (item === null) {
			return;
		}
		const change = {
			op: 'remove',
			target: 'link',
			id,
			item,
		};
		if (this.commit(change) === false) {
			return;
		}
		this.assignState({
			...this.applied(change),
			linkId: '',
		});
	}
	// A link row opens that link, and a group row opens that group.
	handleInspectorOpen(domEvent) {
		domEvent.stopPropagation();
		const id = idText(domEvent.detail?.data?.id);
		const mode = this.state.inspectorView.mode;
		if (mode === 'device') {
			this.state.linkId = id;
			this.replacePeek();
			return;
		}
		if (mode === 'empty') {
			this.state.groupId = id;
		}
	}
	handleInspectorBack(domEvent) {
		domEvent.stopPropagation();
		this.assignState({
			linkId: '',
			groupId: '',
		});
		this.replacePeek();
	}
	handleInspectorConnect(domEvent) {
		domEvent.stopPropagation();
		const id = idText(this.state.value);
		if (this.deviceOf(id) !== null) {
			this.state.connecting = id;
		}
	}
	handleInspectorCancel(domEvent) {
		domEvent.stopPropagation();
		this.state.connecting = '';
	}
	// Edit opens the form and Done closes it. It stays open from one pick to the next.
	handleInspectorEdit(domEvent) {
		domEvent.stopPropagation();
		this.state.editing = domEvent.detail?.data?.editing === true;
	}
	categoriesHidden() {
		return this.state.categoryOptions.length < 2;
	}
	statusesHidden() {
		return this.state.statusOptions.length < 1;
	}
	groupsHidden() {
		return this.state.groupChoices.length < 2;
	}
	addHidden() {
		return this.editAllowed('canCreate') === false;
	}
	inspectorHidden() {
		return this.state.inspector !== true;
	}
	render() {
		this.html`
			<div class="network-chart" data-direction="column" data-gap="sm" @keydown=${this.handleKey}>
				<div class="network-chart-toolbar" data-direction="row" data-wrap data-align="center" data-gap="sm" ?hidden=${!this.state.toolbar}>
					<ui-search-input class="network-chart-search" .state.placeholder=${this.state.wordTable.search} .state.size=${'sm'} @search-input:search=${this.handleSearch} @search-input:submit=${this.handleSubmit} @search-input:input=${this.handleQuiet} @search-input:change=${this.handleQuiet}></ui-search-input>
					<div class="network-chart-controls" data-direction="row" data-wrap data-align="center" data-gap="sm">
						<ui-menu ?hidden=${this.addHidden} .state.text=${this.state.wordTable.add} .state.size=${'sm'} .state.items=${this.state.addChoices} .state.filter=${true} @menu:select=${this.handleAdd} @menu:open=${this.handleQuiet} @menu:close=${this.handleQuiet}></ui-menu>
						<ui-multi-select ?hidden=${this.categoriesHidden} .state.label=${this.state.wordTable.kinds} .state.placeholder=${this.state.wordTable.allKinds} .state.size=${'sm'} .state.items=${this.state.categoryOptions} .state.values=${this.state.shownCategories} @multi-select:change=${this.handleCategories} @multi-select:select=${this.handleQuiet}></ui-multi-select>
						<ui-multi-select ?hidden=${this.statusesHidden} .state.label=${this.state.wordTable.statuses} .state.placeholder=${this.state.wordTable.allStatuses} .state.size=${'sm'} .state.items=${this.state.statusOptions} .state.values=${this.state.shownStatuses} @multi-select:change=${this.handleStatuses} @multi-select:select=${this.handleQuiet}></ui-multi-select>
						<ui-select ?hidden=${this.groupsHidden} .state.label=${this.state.wordTable.groupBy} .state.size=${'sm'} .state.items=${this.state.groupChoices} .state.value=${this.state.groupBy} @select:change=${this.handleGroupBy} @select:select=${this.handleQuiet}></ui-select>
						<ui-toggle-group .state.size=${'sm'} .state.items=${this.state.rankingChoices} .state.value=${this.state.ranking} .state.aria=${this.state.rankingAria} @toggle-group:change=${this.handleRanking}></ui-toggle-group>
						<ui-toggle-group .state.size=${'sm'} .state.items=${this.state.directionChoices} .state.value=${this.state.direction} .state.aria=${this.state.directionAria} @toggle-group:change=${this.handleDirection}></ui-toggle-group>
					</div>
				</div>
				<div class="network-chart-body" data-direction="row" data-wrap data-align="start" data-gap="md"
					@network-inspector:field=${this.handleInspectorField}
					@network-inspector:edit=${this.handleInspectorEdit}
					@network-inspector:remove=${this.handleInspectorRemove}
					@network-inspector:open=${this.handleInspectorOpen}
					@network-inspector:back=${this.handleInspectorBack}
					@network-inspector:connect=${this.handleInspectorConnect}
					@network-inspector:cancel=${this.handleInspectorCancel}
					@network-inspector:close=${this.handleInspectorClose}>
					<ui-network-popover #peek class="network-chart-plane" .state.aria.label=${this.state.peekView.heading} @network-popover:open=${this.handleQuiet} @network-popover:close=${this.handlePeekClose}>
						<ui-org-chart slot="map" #plane
							.state.items=${this.state.chartItems}
							.state.edges=${this.state.chartEdges}
							.state.groups=${this.state.chartGroups}
							.state.ranks=${this.state.chartRanks}
							.state.kinds=${this.state.chartKinds}
							.state.relations=${this.state.chartRelations}
							.state.statuses=${this.state.chartStatuses}
							.state.direction=${this.state.direction}
							.state.value=${this.state.value}
							.state.focus=${this.state.focus}
							.state.focusHops=${this.state.focusHops}
							.state.folded=${this.state.folded}
							.state.aria=${this.state.chartAria}
							.state.cardAction=${this.state.cardAction}
							.state.movable=${this.state.movable}
							.state.moved=${this.state.moved}
							.state.nameOverflow=${this.state.nameOverflow}
							@org-chart:select=${this.handleSelect}
							@org-chart:action=${this.handleCardAction}
							@org-chart:grab=${this.handleCardGrab}
							@org-chart:move=${this.handleCardMove}
							@org-chart:focus=${this.handleFocus}
							@org-chart:toggle=${this.handleToggle}
							@click=${this.handleMapClick}></ui-org-chart>
						<ui-network-inspector #peekview .state=${this.state.peekView}></ui-network-inspector>
					</ui-network-popover>
					<ui-network-inspector class="network-chart-inspector" ?hidden=${this.inspectorHidden} .state=${this.state.inspectorView}></ui-network-inspector>
				</div>
			</div>
		`;
	}
}
// Whether a press went through a card of the map.
function pathHasCard(path) {
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		if (path[index].localName === 'ui-org-node') {
			return true;
		}
	}
	return false;
}
// How many shown devices each group holds.
function countGroups(groupOf) {
	const counts = new Map();
	const values = [...groupOf.values()];
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		counts.set(values[index], (counts.get(values[index]) || 0) + 1);
	}
	return counts;
}
customElements.define('ui-network-chart', UINetworkChart);
