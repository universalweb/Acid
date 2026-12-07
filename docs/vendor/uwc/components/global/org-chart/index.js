/**
 * <i0-component name="org-chart" tag="ui-org-chart" version="1.9.6">
 *
 * NAME: org-chart
 * TAG: ui-org-chart
 * VERSION: 1.9.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A directed graph of cards. A tree lays out down the page, and a node
 * with two parents, or an edge that runs back, lays out in layers.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <button type="button" @click=${this.handleSelect}>Select</button>
 * <ui-org-chart
 *   .state.items=${this.state.people}
 *   .state.value=${this.state.picked}
 *   @org-chart:select=${this.handleChartSelect}></ui-org-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // org-chart:select detail.data is id, item.
 * static state = {
 *   picked: '',
 *   people: [
 *     {
 *       id: 'ada',
 *       label: 'Ada',
 *       author: 'Lead',
 *       children: [
 *         {
 *           id: 'bea',
 *           label: 'Bea',
 *         },
 *       ],
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = 'ada';
 * }
 * handleChartSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * org-chart:select { id:string, item:object }
 * org-chart:toggle { id:string, expanded }
 * org-chart:focus { id:string }
 * org-chart:action { id:string, item:object }
 * org-chart:grab { id:string, item:object }
 * org-chart:move { id:string, x:number, y:number, moved:object, item:object or null }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/legend/index.js';
import 'uwc/scroll-area/index.js';
import {
	classList,
	componentHTML,
	composeAria,
	createPointerDrag,
	dropUnsub,
	isArray,
	isPlainObject,
	isString,
	WebComponent,
} from 'uwc';
import { FOCUS_IN_PLACE } from 'uwc/core/dom/focus.js';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { wrapEnabledIndex } from 'uwc/core/dom/roving.js';
import {
	backEdges,
	graphFromItems,
	layeredLayout,
	treeLayout,
	visibleGraph,
} from 'uwc/core/layout/graph.js';
import { lengthPx, rootFontSize } from 'uwc/core/styles/length.js';
const MUTED = 'color-mix(in oklch, var(--text-muted) 35%, transparent)';
const SERIES_1 = 'var(--chart-series-1, oklch(0.655 0.19 293))';
const SERIES_2 = 'var(--chart-series-2, oklch(0.655 0.139 162))';
const SERIES_3 = 'var(--chart-series-3, oklch(0.655 0.143 64))';
const SERIES_4 = 'var(--chart-series-4, oklch(0.655 0.129 232))';
const SERIES_5 = 'var(--chart-series-5, oklch(0.655 0.19 358))';
const SERIES_6 = 'var(--chart-series-6, oklch(0.655 0.177 262))';
const BACK_DASH = '0.35rem 0.25rem';
const PLAIN = {
	color: MUTED,
	dash: 'none',
	arrow: false,
};
/*
 * One record per relation: a theme token, a dash, whether the stroke ends
 * in an arrow, the phrase a layered card speaks before the target's name,
 * and the inverse its target speaks before the source's name. An edge runs
 * from its source, so a reports edge reads "leads" on the manager and
 * "reports to" on the report. reports and prefix stay the quiet connector.
 * The six named links each take their own series slot and their own dash.
 * A back edge replaces that dash. An unknown word stays a plain line, is
 * its own phrase and has no inverse.
 */
const RELATIONS = {
	reports: {
		word: 'reports',
		phrase: 'leads',
		inverse: 'reports to',
		...PLAIN,
	},
	prefix: {
		word: 'prefix',
		phrase: 'extends to',
		inverse: 'extends',
		...PLAIN,
	},
	calls: {
		word: 'calls',
		phrase: 'calls',
		inverse: 'called by',
		color: SERIES_2,
		dash: 'none',
		arrow: true,
	},
	hands: {
		word: 'hands',
		phrase: 'hands to',
		inverse: 'handed from',
		color: SERIES_6,
		dash: '0.55rem 0.22rem',
		arrow: true,
	},
	waits: {
		word: 'waits',
		phrase: 'waits on',
		inverse: 'awaited by',
		color: SERIES_5,
		dash: '0.22rem 0.18rem',
		arrow: true,
	},
	remembers: {
		word: 'remembers',
		phrase: 'remembers',
		inverse: 'remembered by',
		color: SERIES_1,
		dash: '0.12rem 0.14rem 0.4rem 0.14rem',
		arrow: true,
	},
	cites: {
		word: 'cites',
		phrase: 'cites',
		inverse: 'cited by',
		color: SERIES_4,
		dash: '0.45rem 0.22rem',
		arrow: true,
	},
	about: {
		word: 'about',
		phrase: 'about',
		inverse: 'subject of',
		color: SERIES_3,
		dash: '0.1rem 0.22rem',
		arrow: true,
	},
};
/*
 * One record per status: a word, a glyph, a colour and a tone. A status
 * whose record has a dash also paints the edges that carry it, in its
 * colour and that dash, so a broken link never reads by colour alone.
 */
const STATUSES = {
	idle: {
		word: 'Idle',
		icon: 'circle',
		color: 'var(--text-muted)',
		tone: 'neutral',
	},
	running: {
		word: 'Running',
		icon: 'loader',
		color: 'var(--color-info)',
		tone: 'info',
	},
	done: {
		word: 'Done',
		icon: 'circle-check',
		color: 'var(--color-success)',
		tone: 'success',
	},
	failed: {
		word: 'Failed',
		icon: 'circle-x',
		color: 'var(--color-danger)',
		tone: 'danger',
	},
};
/* One record per kind: the icon its card draws, and its density. A compact kind is a pill. */
const KINDS = {
	person: {
		icon: 'user',
	},
	agent: {
		icon: 'bot',
	},
	tool: {
		icon: 'wrench',
	},
	model: {
		icon: 'cpu',
	},
	memory: {
		icon: 'brain',
	},
	bucket: {
		icon: 'database',
		density: 'compact',
	},
	file: {
		icon: 'file',
		density: 'compact',
	},
	directory: {
		icon: 'folder',
		density: 'compact',
	},
	entity: {
		icon: 'box',
		density: 'compact',
	},
};
/**
 * First non-empty string among candidates. Objects stay out of text spots.
 * @param {...*} candidates - Field values from the node item.
 * @returns {string} First non-empty string, or empty string.
 */
function firstText(...candidates) {
	const fieldCount = candidates.length;
	for (let index = 0; index < fieldCount; index += 1) {
		const value = candidates[index];
		if (isString(value) && value) {
			return value;
		}
	}
	return '';
}
/**
 * Resolve a raw org node by id. The walk remembers each object, so a
 * cycle in `children` ends, and there is no depth cap.
 * @param {object[]} items - Org roots.
 * @param {string} needle - Node id.
 * @returns {object|null} Raw item or null.
 */
function findOrgItem(items, needle) {
	if (isArray(items) === false || needle == null || needle === '') {
		return null;
	}
	const target = String(needle);
	const stack = [];
	const seen = new Set();
	const rootCount = items.length;
	for (let index = rootCount - 1; index >= 0; index -= 1) {
		stack.push(items[index]);
	}
	while (stack.length > 0) {
		const item = stack.pop();
		if (item == null || typeof item !== 'object' || seen.has(item)) {
			continue;
		}
		seen.add(item);
		if (String(item.id) === target) {
			return item;
		}
		const kids = item.children;
		if (isArray(kids) === false) {
			continue;
		}
		const kidCount = kids.length;
		for (let index = kidCount - 1; index >= 0; index -= 1) {
			stack.push(kids[index]);
		}
	}
	return null;
}
/**
 * A vocabulary table with the caller's records over the built-in ones. A
 * record for a known word merges over that word's record, so one field can
 * change alone. A new word adds a record.
 * @param {object} defaults - The built-in table.
 * @param {*} given - The caller's table.
 * @returns {object} The table to paint from.
 */
export function mergeTable(defaults, given) {
	if (isPlainObject(given) === false) {
		return defaults;
	}
	const merged = {
		...defaults,
	};
	const words = Object.keys(given);
	const wordCount = words.length;
	for (let index = 0; index < wordCount; index += 1) {
		const word = words[index];
		if (isPlainObject(given[word])) {
			merged[word] = {
				...merged[word],
				...given[word],
			};
		}
	}
	return merged;
}
/**
 * Paint and phrase for one relation. An unknown word is a plain line, and a
 * record that leaves a field out takes the plain line's value for it.
 * @param {object} relations - Relation table.
 * @param {string} relation - Edge relation, or empty.
 * @returns {{word: string, phrase: string, inverse: string, color: string, dash: string, arrow: boolean}} Paint.
 */
function paintOf(relations, relation) {
	const key = String(relation ?? '');
	const record = Object.hasOwn(relations, key) ? relations[key] : null;
	return {
		word: firstText(record?.word, key),
		phrase: firstText(record?.phrase, record?.word, key),
		inverse: firstText(record?.inverse),
		color: firstText(record?.color, MUTED),
		dash: firstText(record?.dash, 'none'),
		arrow: record?.arrow === true,
	};
}
/**
 * Status mark. An unknown word keeps the circle and the neutral tone.
 * @param {object} statuses - Status table.
 * @param {*} raw - Status field.
 * @returns {object|null} Word, glyph, colour, tone and edge dash, or null when unset.
 */
function statusOf(statuses, raw) {
	const key = String(raw ?? '').trim();
	if (key === '') {
		return null;
	}
	const record = Object.hasOwn(statuses, key) ? statuses[key] : null;
	return {
		word: firstText(record?.word, key),
		icon: firstText(record?.icon, 'circle'),
		color: firstText(record?.color, 'var(--text-muted)'),
		tone: firstText(record?.tone, 'neutral'),
		dash: firstText(record?.dash),
	};
}
/**
 * The icon and density of one kind. An unknown kind draws no icon.
 * @param {object} kinds - Kind table.
 * @param {*} kind - Kind field.
 * @returns {{icon: string, density: string}} Card look.
 */
function kindOf(kinds, kind) {
	const key = String(kind ?? '');
	const record = Object.hasOwn(kinds, key) ? kinds[key] : null;
	return {
		icon: firstText(record?.icon),
		density: record?.density === 'compact' ? 'compact' : 'card',
	};
}
/**
 * A metric's share of its bar. max is 100 unless the metric names one.
 * @param {object} metric - `{ value, max? }`.
 * @returns {number} 0 to 1.
 */
function metricShare(metric) {
	const value = Number(metric?.value);
	const ceiling = Number(metric?.max);
	const max = Number.isFinite(ceiling) && ceiling > 0 ? ceiling : 100;
	if (Number.isFinite(value) === false || value <= 0) {
		return 0;
	}
	if (value >= max) {
		return 1;
	}
	return value / max;
}
/**
 * The words a metric shows: its own text, else its value and unit.
 * @param {object} metric - `{ value, unit?, text? }`.
 * @returns {string} Display text, or empty.
 */
function metricText(metric) {
	const given = firstText(metric?.text);
	if (given) {
		return given;
	}
	const value = Number(metric?.value);
	if (Number.isFinite(value) === false) {
		return '';
	}
	return `${Math.round(value * 10) / 10}${firstText(metric?.unit)}`;
}
/**
 * Every metric as label and text, for the card's spoken description.
 * @param {*} metrics - Metric list.
 * @returns {string} Joined phrases, or empty.
 */
function metricPhrase(metrics) {
	if (isArray(metrics) === false) {
		return '';
	}
	const parts = [];
	const count = metrics.length;
	for (let index = 0; index < count; index += 1) {
		const label = firstText(metrics[index]?.label);
		const text = metricText(metrics[index]);
		if (label && text) {
			parts.push(`${label} ${text}`);
		}
	}
	return parts.join(', ');
}
const GAP_KEYS = [
	'stem', 'span', 'pad', 'padBlock', 'groupPad', 'groupHead', 'groupRadius',
];
function gapsDiffer(prior, next) {
	const count = GAP_KEYS.length;
	for (let index = 0; index < count; index += 1) {
		if (prior[GAP_KEYS[index]] !== next[GAP_KEYS[index]]) {
			return true;
		}
	}
	return false;
}
function hopsOf(raw) {
	const hops = Number(raw);
	if (Number.isFinite(hops)) {
		return hops;
	}
	return 1;
}
function hasId(nodes, id) {
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		if (String(nodes[index].id) === id) {
			return true;
		}
	}
	return false;
}
/**
 * Folded ids as a set of strings.
 * @param {*} values - Folded id list.
 * @returns {Set<string>} String ids.
 */
function idSet(values) {
	const set = new Set();
	if (isArray(values) === false) {
		return set;
	}
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		const entry = values[index];
		if (entry == null || entry === '') {
			continue;
		}
		set.add(String(entry));
	}
	return set;
}
/**
 * Out targets, in edge order. A back edge closes a cycle and folds nothing
 * away, so it gives its source no caret.
 * @param {object[]} edges - Graph edges.
 * @param {Set<object>} back - The graph's back edges.
 * @returns {Map<string, string[]>} Targets per source id.
 */
function outgoing(edges, back) {
	const map = new Map();
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const edge = edges[index];
		if (back.has(edge)) {
			continue;
		}
		const fromId = String(edge.from);
		let targets = map.get(fromId);
		if (!targets) {
			targets = [];
			map.set(fromId, targets);
		}
		targets.push(String(edge.to));
	}
	return map;
}
/**
 * A copy of an id set without one id.
 * @param {Set<string>} values - Ids.
 * @param {string} id - The id to leave out.
 * @returns {Set<string>} The copy.
 */
function withoutId(values, id) {
	const kept = new Set(values);
	kept.delete(id);
	return kept;
}
/**
 * The view once one card is expanded: it is no longer folded, and in a
 * focus view it is opened, so the cards it leads to show past the hops.
 * @param {{folded: Set<string>, opened: Set<string>, focus: string, hops: number}} view - The current view.
 * @param {string} id - The card to expand.
 * @returns {object} The expanded view.
 */
function expandedView(view, id) {
	const opened = withoutId(view.opened, id);
	if (view.focus !== '') {
		opened.add(id);
	}
	return {
		folded: withoutId(view.folded, id),
		opened,
		focus: view.focus,
		hops: view.hops,
	};
}
/**
 * How many cards expanding each collapsed card would add. The other folds,
 * the focus and the other opened cards stay.
 * @param {object} graph - Full graph.
 * @param {object} view - The current view.
 * @param {string[]} ids - Collapsed card ids.
 * @param {number} shownCount - Cards the current view draws.
 * @returns {Map<string, number>} Count by id.
 */
function expandCounts(graph, view, ids, shownCount) {
	const counts = new Map();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const after = visibleGraph(graph, expandedView(view, ids[index])).nodes.length;
		counts.set(ids[index], after > shownCount ? after - shownCount : 0);
	}
	return counts;
}
function everyShown(targets, shown) {
	const count = targets.length;
	for (let index = 0; index < count; index += 1) {
		if (shown.has(targets[index]) === false) {
			return false;
		}
	}
	return true;
}
/**
 * Rank coordinate. Down runs rank along y. Right runs it along x.
 * @param {object} row - Placed row.
 * @param {boolean} right - Direction is right.
 * @returns {number} Rank key, in hundredths of a pixel.
 */
function bandKey(row, right) {
	const rank = right ? Number(row.x) : Number(row.y);
	return Math.round(rank * 100);
}
/**
 * Centre on the order axis, the axis across a rank. A parent sits centred
 * over its children, so its edge would favour the child on its far side.
 * @param {object} row - Placed row.
 * @param {boolean} right - Direction is right.
 * @returns {number} Order position.
 */
function orderOf(row, right) {
	if (right) {
		return (Number(row.y) || 0) + ((Number(row.height) || 0) / 2);
	}
	return (Number(row.x) || 0) + ((Number(row.width) || 0) / 2);
}
/**
 * Rank keys, low to high, once each.
 * @param {object[]} rows - Placed rows.
 * @param {boolean} right - Direction is right.
 * @returns {number[]} Band keys.
 */
function bandKeys(rows, right) {
	const keys = [];
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const key = bandKey(rows[index], right);
		let place = keys.length;
		let seen = false;
		const keyCount = keys.length;
		for (let cursor = 0; cursor < keyCount; cursor += 1) {
			if (keys[cursor] === key) {
				seen = true;
				break;
			}
			if (key < keys[cursor]) {
				place = cursor;
				break;
			}
		}
		if (seen) {
			continue;
		}
		keys.splice(place, 0, key);
	}
	return keys;
}
/**
 * Row indexes in one rank, along the order axis.
 * @param {object[]} rows - Placed rows.
 * @param {boolean} right - Direction is right.
 * @param {number} key - Band key.
 * @returns {number[]} Indexes.
 */
function bandIndexes(rows, right, key) {
	const found = [];
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (bandKey(rows[index], right) !== key) {
			continue;
		}
		const order = orderOf(rows[index], right);
		let place = found.length;
		const foundCount = found.length;
		for (let cursor = 0; cursor < foundCount; cursor += 1) {
			if (order < orderOf(rows[found[cursor]], right)) {
				place = cursor;
				break;
			}
		}
		found.splice(place, 0, index);
	}
	return found;
}
/**
 * Level of each id. The first rank is 1.
 * @param {object[]} rows - Placed rows.
 * @param {boolean} right - Direction is right.
 * @returns {Map<string, number>} Level by id.
 */
function levelsFor(rows, right) {
	const keys = bandKeys(rows, right);
	const levelOf = new Map();
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		levelOf.set(keys[index], index + 1);
	}
	const byId = new Map();
	const rowCount = rows.length;
	for (let index = 0; index < rowCount; index += 1) {
		const id = String(rows[index].id);
		byId.set(id, levelOf.get(bandKey(rows[index], right)) || 1);
	}
	return byId;
}
/**
 * Display name of each visible node.
 * @param {object[]} nodes - Visible nodes.
 * @returns {Map<string, string>} Name by id.
 */
function nodeNames(nodes) {
	const names = new Map();
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const id = String(nodes[index].id);
		names.set(id, firstText(nodes[index].label, nodes[index].name, id));
	}
	return names;
}
/**
 * One edge as one card speaks it: the lead phrase, the other end's name,
 * then the edge label.
 * @param {string} lead - Phrase before the name, or empty.
 * @param {string} other - The other end's id.
 * @param {object} edge - Visible edge.
 * @param {Map<string, string>} names - Display names.
 * @returns {string} The phrase.
 */
function edgePhrase(lead, other, edge, names) {
	const named = names.get(other) || other;
	const label = firstText(edge.label);
	let part = named;
	if (lead) {
		part = `${lead} ${named}`;
	}
	if (label) {
		part = `${part} (${label})`;
	}
	return part;
}
/**
 * The edges of one node, as a spoken list: first each edge that arrives
 * and whose relation names an inverse, then each edge that leaves.
 * @param {string} id - The node.
 * @param {object[]} edges - Visible edges.
 * @param {Map<string, string>} names - Display names.
 * @param {object} relations - Relation table.
 * @returns {string} Joined phrases, or empty.
 */
function phrasesFor(id, edges, names, relations) {
	const parts = [];
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		const edge = edges[index];
		if (String(edge.to) !== id) {
			continue;
		}
		const inverse = paintOf(relations, edge.relation).inverse;
		if (inverse !== '') {
			parts.push(edgePhrase(inverse, String(edge.from), edge, names));
		}
	}
	for (let index = 0; index < count; index += 1) {
		const edge = edges[index];
		if (String(edge.from) === id) {
			parts.push(edgePhrase(paintOf(relations, edge.relation).phrase, String(edge.to), edge, names));
		}
	}
	return parts.join(', ');
}
/**
 * The first visible parent's box. A back edge is only the fallback.
 * @param {string} id - Entering node.
 * @param {object[]} edges - Laid-out edges.
 * @param {Map<string, object>} boxes - Layout boxes.
 * @returns {object|null} Parent box, or null when the node has no visible parent.
 */
function enterFrom(id, edges, boxes) {
	let backFrom = null;
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		const edge = edges[index];
		if (String(edge.to) !== id) {
			continue;
		}
		const source = boxes.get(String(edge.from));
		if (!source) {
			continue;
		}
		if (edge.back === true) {
			if (backFrom == null) {
				backFrom = source;
			}
			continue;
		}
		return source;
	}
	return backFrom;
}
/**
 * Level, edge words, tree flag, and where an entering card starts.
 * @param {object[]} rows - Placed rows. Mutated.
 * @param {string} mode - Resolved `tree` or `layered`.
 * @param {boolean} right - Direction is right.
 * @param {object[]} edges - Visible edges.
 * @param {Map<string, object>} boxes - Layout boxes.
 * @param {Map<string, {x: number, y: number}>} prior - Ids painted last time.
 * @param {object} relations - Relation table.
 * @returns {Map<string, {x: number, y: number}>} Ids painted now.
 */
function decorateRows(rows, mode, right, edges, boxes, prior, relations) {
	const levels = levelsFor(rows, right);
	const names = nodeNames(rows);
	const tree = mode === 'tree';
	const placed = new Map();
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const row = rows[index];
		const id = String(row.id);
		row.level = levels.get(id) || 1;
		row.edgeText = phrasesFor(id, edges, names, relations);
		row.tree = tree;
		let fromX = row.x;
		let fromY = row.y;
		if (prior.has(id) === false) {
			const sourceBox = enterFrom(id, edges, boxes);
			if (sourceBox) {
				fromX = sourceBox.x;
				fromY = sourceBox.y;
			}
		}
		row.fromX = fromX;
		row.fromY = fromY;
		placed.set(id, {
			x: row.x,
			y: row.y,
		});
	}
	return placed;
}
/**
 * Where a card that leaves goes: the nearest ancestor this layout still
 * draws, walked up the edges drawn before it, so a fold gathers its branch
 * into the folded card. A card with no drawn ancestor fades where it was.
 * @param {string} id - Leaving id.
 * @param {object[]} priorEdges - Edge rows drawn before this layout.
 * @param {Map<string, object>} boxes - This layout's boxes.
 * @returns {object|null} The ancestor's box, or null.
 */
function gatherBox(id, priorEdges, boxes) {
	const seen = new Set([id]);
	let current = id;
	while (current !== '') {
		let parentId = '';
		const count = priorEdges.length;
		for (let index = 0; index < count; index += 1) {
			const edge = priorEdges[index];
			if (edge.back !== true && edge.leaving !== true && String(edge.to) === current) {
				parentId = String(edge.from);
				break;
			}
		}
		if (parentId === '' || seen.has(parentId)) {
			return null;
		}
		const box = boxes.get(parentId);
		if (box) {
			return box;
		}
		seen.add(parentId);
		current = parentId;
	}
	return null;
}
/**
 * Cards painted before this layout that it no longer draws. Each travels to
 * the card it gathers into, shrinking and fading on the trail clock. A card
 * already leaving keeps its flight.
 * @param {object[]} prior - Rows painted before this layout.
 * @param {object[]} rows - Rows this layout draws.
 * @param {object[]} priorEdges - Edge rows drawn before this layout.
 * @param {Map<string, object>} boxes - This layout's boxes.
 * @returns {object[]} Leaving rows.
 */
function leavingCards(prior, rows, priorEdges, boxes) {
	const shown = new Set();
	const rowCount = rows.length;
	for (let index = 0; index < rowCount; index += 1) {
		shown.add(String(rows[index].id));
	}
	const leaving = [];
	const count = prior.length;
	for (let index = 0; index < count; index += 1) {
		const row = prior[index];
		if (shown.has(String(row.id))) {
			continue;
		}
		if (row.leaving === true) {
			leaving.push(row);
			continue;
		}
		const box = gatherBox(String(row.id), priorEdges, boxes);
		leaving.push({
			...row,
			leaving: true,
			x: box ? box.x : row.x,
			y: box ? box.y : row.y,
		});
	}
	return leaving;
}
/**
 * Edge or label rows drawn before this layout that it drops. Each fades
 * where it was.
 * @param {object[]} prior - Rows drawn before this layout.
 * @param {object[]} next - Rows this layout draws.
 * @returns {object[]} Leaving rows.
 */
function leavingLines(prior, next) {
	const kept = new Set();
	const nextCount = next.length;
	for (let index = 0; index < nextCount; index += 1) {
		kept.add(String(next[index].id));
	}
	const leaving = [];
	const count = prior.length;
	for (let index = 0; index < count; index += 1) {
		const row = prior[index];
		if (kept.has(String(row.id))) {
			continue;
		}
		if (row.leaving === true) {
			leaving.push(row);
			continue;
		}
		leaving.push({
			...row,
			leaving: true,
		});
	}
	return leaving;
}
/**
 * Drawn and leaving rows in the order the graph lists them. Every paint is
 * then in one order, so the keyed list moves no element and a leaving one
 * keeps its transition. A row the graph no longer holds goes last.
 * @param {object[]} records - Graph nodes or edges, in graph order.
 * @param {object[]} shown - Rows this layout draws.
 * @param {object[]} leaving - Rows on their way out.
 * @returns {object[]} Rows to paint.
 */
function inGraphOrder(records, shown, leaving) {
	const byId = new Map();
	const shownCount = shown.length;
	for (let index = 0; index < shownCount; index += 1) {
		byId.set(String(shown[index].id), shown[index]);
	}
	const leavingCount = leaving.length;
	for (let index = 0; index < leavingCount; index += 1) {
		const id = String(leaving[index].id);
		if (byId.has(id) === false) {
			byId.set(id, leaving[index]);
		}
	}
	const ordered = [];
	const count = records.length;
	for (let index = 0; index < count; index += 1) {
		const id = String(records[index].id);
		const row = byId.get(id);
		if (row) {
			ordered.push(row);
			byId.delete(id);
		}
	}
	byId.forEach((row) => {
		ordered.push(row);
	});
	return ordered;
}
/**
 * A card that is not on its way out.
 * @param {object} node - A ui-org-node.
 * @returns {boolean} True while the card stays.
 */
function isStaying(node) {
	return node.state.leaving !== true;
}
// The card drawn for an id: a card leaving under a new one with the same id does not count.
function isCardFor(node, id) {
	return isStaying(node) && String(node.state.id) === id;
}
/**
 * Ids one drawn edge away. A back edge closes a cycle, so it is not a step
 * down or up.
 * @param {object[]} edges - Painted edge rows.
 * @param {string} id - The card's id.
 * @param {number} delta - 1 for children, -1 for parents.
 * @returns {Set<string>} Linked ids.
 */
function linkedIds(edges, id, delta) {
	const found = new Set();
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		const edge = edges[index];
		if (edge.back === true) {
			continue;
		}
		if (delta > 0 && String(edge.from) === id) {
			found.add(String(edge.to));
		}
		if (delta < 0 && String(edge.to) === id) {
			found.add(String(edge.from));
		}
	}
	return found;
}
/**
 * The linked card to step to: the nearest rank, then the start of that rank.
 * @param {object[]} rows - Placed rows.
 * @param {boolean} right - Direction is right.
 * @param {Set<string>} linked - Linked ids.
 * @param {number} fromKey - Band key of the card the step leaves.
 * @returns {string} Id, or empty when nothing is linked.
 */
function firstLinked(rows, right, linked, fromKey) {
	let best = -1;
	let bestRank = Infinity;
	let bestOrder = Infinity;
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (linked.has(String(rows[index].id)) === false) {
			continue;
		}
		const rank = Math.abs(bandKey(rows[index], right) - fromKey);
		const order = orderOf(rows[index], right);
		if (rank < bestRank || (rank === bestRank && order < bestOrder)) {
			best = index;
			bestRank = rank;
			bestOrder = order;
		}
	}
	if (best < 0) {
		return '';
	}
	return String(rows[best].id);
}
/**
 * Id of the first root.
 * @param {object[]} rows - Placed rows.
 * @param {boolean} right - Direction is right.
 * @returns {string} Id, or empty.
 */
function homeId(rows, right) {
	const index = homeIndex(rows, right);
	if (index < 0) {
		return '';
	}
	return String(rows[index].id);
}
/**
 * Place of the first root: the lowest rank, then the lowest order.
 * @param {object[]} rows - Placed rows.
 * @param {boolean} right - Direction is right.
 * @returns {number} Index, or -1 when there are no rows.
 */
export function homeIndex(rows, right) {
	const count = rows.length;
	if (count === 0) {
		return -1;
	}
	let best = 0;
	for (let index = 1; index < count; index += 1) {
		const rank = bandKey(rows[index], right) - bandKey(rows[best], right);
		if (rank < 0) {
			best = index;
			continue;
		}
		if (rank === 0 && orderOf(rows[index], right) < orderOf(rows[best], right)) {
			best = index;
		}
	}
	return best;
}
/**
 * Where a root reveal asks the scroll area to move, from the laid-out span.
 * A root clipped past the plane's start is centred on its own span. One that
 * fits is measured from the plane's start and moves only when that span is
 * clipped. The first opening is instant. A later switch is smooth.
 * @param {number} start - Laid-out inline start, in pixels.
 * @param {number} size - Laid-out inline size, in pixels.
 * @param {number} clientWidth - The plane's inline size, in pixels.
 * @param {boolean} instant - True for the first opening.
 * @returns {{start: number, size: number, align: string, behavior: string}} The scroll.
 */
export function rootRevealPlan(start, size, clientWidth, instant) {
	const behavior = instant ? 'instant' : 'smooth';
	if (start + size > clientWidth) {
		return {
			start,
			size,
			align: 'center',
			behavior,
		};
	}
	return {
		start: 0,
		size: start + size,
		align: 'nearest',
		behavior,
	};
}
/**
 * The stretch of one axis a branch reveal brings into view. A branch that
 * fits comes in whole, and moves only when it is clipped. A longer one shows
 * a view of it, centred on the branch but never past the card that opened
 * it, so the card the reader pressed stays in sight.
 * @param {{start: number, size: number}} card - The expanded card.
 * @param {{start: number, size: number}} branch - The card and every card the expand drew.
 * @param {number} viewSize - What the axis shows, in pixels.
 * @returns {{start: number, size: number}} The stretch to bring into view.
 */
export function branchRevealSpan(card, branch, viewSize) {
	if (!(viewSize > 0) || branch.size <= viewSize) {
		return branch;
	}
	const centred = branch.start + ((branch.size - viewSize) / 2);
	return {
		start: Math.min(Math.max(centred, card.start + card.size - viewSize), card.start),
		size: viewSize,
	};
}
/**
 * The stretch placed cards cover on one axis, where they rest.
 * @param {object[]} rows - Placed rows.
 * @param {string} startKey - x or y.
 * @param {string} sizeKey - width or height.
 * @param {number} offset - Where the stage starts in the content, in pixels.
 * @returns {{start: number, size: number}} The stretch.
 */
function restingSpan(rows, startKey, sizeKey, offset) {
	let start = Infinity;
	let end = -Infinity;
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const from = Number(rows[index][startKey]) || 0;
		start = Math.min(start, from);
		end = Math.max(end, from + (Number(rows[index][sizeKey]) || 0));
	}
	return {
		start: offset + start,
		size: end - start,
	};
}
/**
 * Tree when every node has at most one parent and nothing closes a cycle.
 * Groups and fixed ranks only lay out in layers.
 * @param {object} graph - `{ nodes, edges }`.
 * @param {string} requested - `auto`, `tree` or `layered`.
 * @param {boolean} needsLayers - Groups or fixed ranks are given.
 * @returns {'tree'|'layered'} Layout to run.
 */
function layoutKind(graph, requested, needsLayers) {
	if (needsLayers) {
		return 'layered';
	}
	if (requested === 'tree' || requested === 'layered') {
		return requested;
	}
	const counts = new Map();
	const edges = graph.edges;
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const toId = String(edges[index].to);
		counts.set(toId, (counts.get(toId) || 0) + 1);
	}
	const nodes = graph.nodes;
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		const id = String(nodes[index].id);
		if ((counts.get(id) || 0) > 1) {
			return 'layered';
		}
	}
	if (backEdges(graph).length > 0) {
		return 'layered';
	}
	return 'tree';
}
/**
 * Whether any edge carries words.
 * @param {object[]} edges - Visible edges.
 * @returns {boolean} True when one edge has a label.
 */
function hasLabel(edges) {
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		if (firstText(edges[index].label)) {
			return true;
		}
	}
	return false;
}
/*
 * The room a gap needs for an edge's label: the widest chip across the gap,
 * and a stem of line on each side of it, so the line still reads.
 */
function chipRoom(chip, alongX, stem) {
	return (alongX ? chip.width : chip.height) + (2 * stem);
}
/**
 * The gap between two ranks. A tree drawn down with no edge label keeps the
 * stem, as the people tree always has. A layered map, a sideways chart or an
 * edge label takes the span, widened to hold the widest chip and a stem of
 * line on each side when an edge has words.
 * @param {string} mode - Resolved `tree` or `layered`.
 * @param {boolean} right - Direction is right.
 * @param {boolean} labelled - Whether an edge carries words.
 * @param {object} gaps - Stem and span in pixels, and the widest chip `{ width, height }`.
 * @returns {number} The rank gap in pixels.
 */
function rankGapOf(mode, right, labelled, gaps) {
	if (mode === 'tree' && right === false && labelled === false) {
		return gaps.stem;
	}
	return Math.max(gaps.span, labelled ? chipRoom(gaps.chip, right, gaps.stem) : 0);
}
/**
 * Place the visible graph. `auto` is resolved before the layout runs. A
 * tree drawn down keeps the stem between ranks, as the people tree always
 * has. A curve, a sideways elbow or an edge label needs the span instead,
 * so its arrow and its words have room. With labels, every rank gap is wide
 * enough for the widest chip and a stem of line on each side, and so is the
 * gap between two cards a labelled edge joins side by side in one band.
 * @param {object} graph - Visible graph.
 * @param {Map<string, {width: number, height: number}>} sizes - Measured cards.
 * @param {string} mode - Resolved `tree` or `layered`.
 * @param {string} direction - `down` or `right`.
 * @param {object} gaps - Stem, span and group room, in pixels, and the widest chip `{ width, height }`.
 * @param {Map<string, string>} groupOf - Group id per drawn card.
 * @param {Map|object|null} ranks - Fixed rank per id, or null.
 * @param {{shift: object, held: string}} moves - `{ x, y }` per card a drag moved, in pixels, and the card a drag holds, or empty.
 * @returns {object} Layout result.
 */
function arrange(graph, sizes, mode, direction, gaps, groupOf, ranks, moves) {
	const right = direction === 'right';
	const tree = mode === 'tree';
	const labelled = hasLabel(graph.edges);
	const options = {
		direction: right ? 'right' : 'down',
		orderGap: gaps.stem,
		rankGap: rankGapOf(mode, right, labelled, gaps),
		shift: moves.shift,
		held: moves.held,
	};
	if (tree) {
		return treeLayout(graph, sizes, options);
	}
	if (labelled) {
		options.peerGap = chipRoom(gaps.chip, !right, gaps.stem);
	}
	if (groupOf.size > 0) {
		options.groupOf = groupOf;
		options.groupPad = gaps.groupPad;
		options.groupHeader = gaps.groupHead;
	}
	if (ranks != null) {
		options.ranks = ranks;
	}
	return layeredLayout(graph, sizes, options);
}
/**
 * The group of every drawn card whose group has a record.
 * @param {object[]} nodes - Drawn nodes.
 * @param {*} groups - Group records.
 * @returns {Map<string, string>} Group id per card id.
 */
function groupMap(nodes, groups) {
	const known = new Set();
	const groupCount = isArray(groups) ? groups.length : 0;
	for (let index = 0; index < groupCount; index += 1) {
		const id = String(groups[index]?.id ?? '');
		if (id !== '') {
			known.add(id);
		}
	}
	const map = new Map();
	if (known.size === 0) {
		return map;
	}
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const group = String(nodes[index].group ?? '');
		if (known.has(group)) {
			map.set(String(nodes[index].id), group);
		}
	}
	return map;
}
/**
 * A fixed-rank table, or null.
 * @param {*} value - The ranks state: a Map, or an object of id to rank.
 * @returns {Map|object|null} The table.
 */
function rankTable(value) {
	if (value == null || typeof value !== 'object') {
		return null;
	}
	return value;
}
/**
 * A rounded rectangle as one path whose commands never change, so the
 * CSS d transition can glide a group box from one size to the next.
 * @param {{x: number, y: number, width: number, height: number}} box - The group box.
 * @param {number} radius - Corner radius in pixels.
 * @returns {string} Path data.
 */
function roundedRect(box, radius) {
	const corner = Math.max(0, Math.min(radius, box.width / 2, box.height / 2));
	const left = round2(box.x);
	const upper = round2(box.y);
	const far = round2(box.x + box.width);
	const bottom = round2(box.y + box.height);
	const bend = round2(corner);
	const arc = `A ${bend} ${bend} 0 0 1`;
	return `M ${round2(left + bend)} ${upper} H ${round2(far - bend)} ${arc} ${far} ${round2(upper + bend)} V ${round2(bottom - bend)} ${arc} ${round2(far - bend)} ${bottom} H ${round2(left + bend)} ${arc} ${left} ${round2(bottom - bend)} V ${round2(upper + bend)} ${arc} ${round2(left + bend)} ${upper} Z`;
}
function round2(value) {
	return Math.round(value * 100) / 100;
}
/**
 * One row per group the layout boxed, with its path and its label's place.
 * @param {*} groups - Group records `{ id, label?, icon?, tone? }`.
 * @param {Map<string, object>} boxes - Group boxes from the layout.
 * @param {object} gaps - Group room and radius, in pixels.
 * @returns {object[]} Group rows.
 */
function buildGroupRows(groups, boxes, gaps) {
	const rows = [];
	const count = isArray(groups) ? groups.length : 0;
	for (let index = 0; index < count; index += 1) {
		const record = groups[index];
		const id = String(record?.id ?? '');
		const box = boxes.get(id);
		if (box == null) {
			continue;
		}
		rows.push({
			id,
			label: firstText(record.label, record.name, id),
			icon: firstText(record.icon),
			tone: firstText(record.tone, 'neutral'),
			path: roundedRect(box, gaps.groupRadius),
			labelX: round2(box.x + gaps.groupPad),
			labelY: round2(box.y + (gaps.groupPad / 2)),
			leaving: false,
		});
	}
	return rows;
}
/**
 * Whether each drawn card can fold, and whether it is expanded. A card is
 * expanded when it is not folded and every card it leads to is drawn, so a
 * card at the edge of a focus view reads as collapsed.
 * @param {object[]} nodes - Drawn nodes.
 * @param {object} view - Folded and opened ids, focus and hops.
 * @param {Map<string, string[]>} links - Out targets of the full graph.
 * @returns {Map<string, {canFold: boolean, expanded: boolean}>} Fold state by id.
 */
function foldStates(nodes, view, links) {
	const shown = new Set();
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		shown.add(String(nodes[index].id));
	}
	const states = new Map();
	for (let index = 0; index < nodeCount; index += 1) {
		const id = String(nodes[index].id);
		const targets = links.get(id);
		const canFold = isArray(targets) && targets.length > 0;
		const unfolded = view.folded.has(id) === false;
		states.set(id, {
			canFold,
			expanded: unfolded && (canFold === false || everyShown(targets, shown)),
		});
	}
	return states;
}
function collapsedIds(folds) {
	const ids = [];
	const keys = Array.from(folds.keys());
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const fold = folds.get(keys[index]);
		if (fold.canFold && fold.expanded === false) {
			ids.push(keys[index]);
		}
	}
	return ids;
}
/**
 * One row per drawn card: the declared fields, the paint its kind and
 * status resolve to, its box and its fold state. No other field of the item
 * reaches the card.
 * @param {object[]} nodes - Drawn nodes.
 * @param {Map<string, object>} boxes - Layout boxes.
 * @param {Map<string, {canFold: boolean, expanded: boolean}>} folds - Fold state by id.
 * @param {Map<string, number>} counts - Cards each collapsed card would add.
 * @param {object} vocab - Kind and status tables.
 * @returns {object[]} Row records for the node list.
 */
function buildRows(nodes, boxes, folds, counts, vocab) {
	const rows = [];
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		const node = nodes[index];
		const id = String(node.id);
		const box = boxes.get(id);
		const fold = folds.get(id);
		const kind = kindOf(vocab.kinds, node.kind);
		const status = statusOf(vocab.statuses, node.status);
		rows.push({
			id,
			label: firstText(node.label),
			name: firstText(node.name),
			author: firstText(node.author),
			title: firstText(node.title),
			description: firstText(node.description),
			glyph: firstText(node.icon, kind.icon),
			density: kind.density,
			statusIcon: status == null ? '' : status.icon,
			statusWord: status == null ? '' : status.word,
			statusTone: status == null ? 'neutral' : status.tone,
			metrics: isArray(node.metrics) ? node.metrics : [],
			aria: isPlainObject(node.aria) ? node.aria : {},
			// The card's own button. null keeps the chart's cardAction; an object with no icon draws none.
			action: isPlainObject(node.action) ? node.action : null,
			x: box?.x ?? 0,
			y: box?.y ?? 0,
			width: box?.width ?? 0,
			height: box?.height ?? 0,
			canFold: fold.canFold,
			expanded: fold.expanded,
			hiddenCount: fold.expanded ? 0 : counts.get(id) || 0,
			// A card caught leaving keeps its element when it returns, and a row merges into it, so it says it stays.
			leaving: false,
		});
	}
	return rows;
}
/**
 * The source edge of every id, so a laid-out edge finds its own fields.
 * @param {object[]} edges - Graph edges.
 * @returns {Map<string, object>} Edge by id.
 */
function edgesById(edges) {
	const byId = new Map();
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		byId.set(String(edges[index].id), edges[index]);
	}
	return byId;
}
function edgeDash(edge, paint, status) {
	if (status != null && status.dash !== '') {
		return status.dash;
	}
	if (edge.back === true) {
		return BACK_DASH;
	}
	return paint.dash;
}
/**
 * Colour, dash, arrow, width and flow of one edge. A status with a dash
 * takes over the colour and the dash. width is a stroke in pixels.
 * @param {object} vocab - Relation and status tables.
 * @param {object} edge - Laid-out edge.
 * @param {object|undefined} source - The graph edge with the same id.
 * @returns {object} Paint.
 */
function edgePaint(vocab, edge, source) {
	const paint = paintOf(vocab.relations, edge.relation);
	const status = statusOf(vocab.statuses, source?.status);
	const alarmed = status != null && status.dash !== '';
	const width = Number(source?.width);
	return {
		color: alarmed ? status.color : paint.color,
		dash: edgeDash(edge, paint, status),
		arrow: paint.arrow,
		width: Number.isFinite(width) && width > 0 ? width : 0,
		flow: source?.flow === true,
	};
}
/**
 * Split laid-out edges into path rows and label chips. An empty label is omitted.
 * @param {object[]} edges - Laid-out edges.
 * @param {Map<string, object>} sourceOf - Graph edge by id.
 * @param {object} vocab - Relation and status tables.
 * @returns {{edges: object[], labels: object[]}} Path rows and chip rows.
 */
function splitEdges(edges, sourceOf, vocab) {
	const painted = [];
	const labels = [];
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const edge = edges[index];
		const paint = edgePaint(vocab, edge, sourceOf.get(String(edge.id)));
		painted.push({
			id: edge.id,
			from: edge.from,
			to: edge.to,
			path: edge.path,
			relation: edge.relation,
			back: edge.back === true,
			color: paint.color,
			dash: paint.dash,
			arrow: paint.arrow,
			width: paint.width,
			flow: paint.flow,
		});
		if (edge.label) {
			labels.push({
				id: edge.id,
				from: edge.from,
				to: edge.to,
				label: edge.label,
				labelX: edge.labelX,
				labelY: edge.labelY,
			});
		}
	}
	return {
		edges: painted,
		labels,
	};
}
/**
 * A legend row for a link status that repaints its edges. Each status shows once.
 * @param {object[]} items - Legend rows. Appended.
 * @param {Set<string>} seen - Keys already listed.
 * @param {object} vocab - Status table.
 * @param {*} raw - The edge's status.
 * @returns {boolean} True when the edge carries such a status.
 */
function pushLinkStatus(items, seen, vocab, raw) {
	const status = statusOf(vocab.statuses, raw);
	if (status == null || status.dash === '') {
		return false;
	}
	const seenKey = `link:${String(raw).trim()}`;
	if (seen.has(seenKey) === false) {
		seen.add(seenKey);
		items.push({
			id: seenKey,
			label: status.word,
			color: status.color,
			marker: 'line',
		});
	}
	return true;
}
/**
 * Relations and statuses that are actually drawn. A people tree is only
 * `reports` and has no status, so it keeps no legend.
 * @param {object[]} nodes - Visible nodes.
 * @param {object[]} edges - Visible edges.
 * @param {object} vocab - Relation and status tables.
 * @returns {{items: object[], show: boolean}} Legend rows.
 */
function legendOf(nodes, edges, vocab) {
	const items = [];
	const seen = new Set();
	let reportsOnly = true;
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const relation = String(edges[index].relation ?? '');
		if (pushLinkStatus(items, seen, vocab, edges[index].status)) {
			reportsOnly = false;
		}
		if (relation === '') {
			continue;
		}
		if (relation !== 'reports') {
			reportsOnly = false;
		}
		const seenKey = `rel:${relation}`;
		if (seen.has(seenKey)) {
			continue;
		}
		seen.add(seenKey);
		const paint = paintOf(vocab.relations, relation);
		items.push({
			id: seenKey,
			label: paint.word || relation,
			color: paint.color,
			marker: 'line',
		});
	}
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		const phase = statusOf(vocab.statuses, nodes[index].status);
		if (phase == null) {
			continue;
		}
		reportsOnly = false;
		const key = String(nodes[index].status).trim();
		const seenKey = `phase:${key}`;
		if (seen.has(seenKey)) {
			continue;
		}
		seen.add(seenKey);
		items.push({
			id: seenKey,
			label: phase.word,
			color: phase.color,
			marker: 'swatch',
		});
	}
	if (reportsOnly) {
		return {
			items: [],
			show: false,
		};
	}
	return {
		items,
		show: items.length > 0,
	};
}
/**
 * The card a press landed on, from its composed path. A card on its way out
 * does not count.
 * @param {EventTarget[]} path - The press's composed path.
 * @param {Element} stage - The stage the cards sit on.
 * @returns {UIOrgNode|null} The card, or null when the press missed every card.
 */
function pressedCard(path, stage) {
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === stage) {
			return null;
		}
		if (node?.localName === 'ui-org-node' && isStaying(node)) {
			return node;
		}
	}
	return null;
}
function rowById(rows, id) {
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (String(rows[index].id) === id) {
			return rows[index];
		}
	}
	return null;
}
/**
 * The moved table, or an empty one. Only a plain object of id to `{ x, y }` counts.
 * @param {*} value - The moved state.
 * @returns {object} The table.
 */
function movedTable(value) {
	if (isPlainObject(value)) {
		return value;
	}
	return {};
}
/**
 * Whether a moved table holds a move.
 * @param {*} value - A moved state.
 * @returns {boolean} True when a drag has moved a card.
 */
export function hasMoves(value) {
	return Object.keys(movedTable(value)).length > 0;
}
/**
 * How far a drag moved one card. A missing or broken entry is no move.
 * @param {*} moved - The moved state.
 * @param {string} id - The card.
 * @returns {{x: number, y: number}} Pixels.
 */
function movedOffset(moved, id) {
	const entry = Object.hasOwn(movedTable(moved), id) ? moved[id] : null;
	return {
		x: Number.isFinite(entry?.x) ? entry.x : 0,
		y: Number.isFinite(entry?.y) ? entry.y : 0,
	};
}
/**
 * The moved table with one card's move written. A card put back where the
 * layout puts it leaves the table.
 * @param {*} moved - The moved state.
 * @param {string} id - The card.
 * @param {{x: number, y: number}} offset - Its move, in pixels.
 * @returns {object} A new table.
 */
function withMove(moved, id, offset) {
	const table = movedTable(moved);
	const next = {};
	const ids = Object.keys(table);
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		if (ids[index] !== id) {
			next[ids[index]] = table[ids[index]];
		}
	}
	if (offset.x !== 0 || offset.y !== 0) {
		next[id] = {
			x: offset.x,
			y: offset.y,
		};
	}
	return next;
}
/**
 * The cards one card shares a labelled edge with, so a drag keeps room for
 * that label between them.
 * @param {object[]} labels - Painted label rows.
 * @param {string} id - The card.
 * @returns {Set<string>} The other ends.
 */
function labelledEnds(labels, id) {
	const ends = new Set();
	const count = labels.length;
	for (let index = 0; index < count; index += 1) {
		const label = labels[index];
		if (label.leaving === true) {
			continue;
		}
		if (String(label.from) === id) {
			ends.add(String(label.to));
		}
		if (String(label.to) === id) {
			ends.add(String(label.from));
		}
	}
	return ends;
}
// A box and the room it keeps on each side, `{ x, y, width, height, gapX, gapY }`.
function roomOf(box, gapX, gapY) {
	return {
		x: box.x,
		y: box.y,
		width: box.width,
		height: box.height,
		gapX,
		gapY,
	};
}
// Whether a box reaches into the room an obstacle keeps.
function inRoom(box, obstacle) {
	const acrossX = box.x < obstacle.x + obstacle.width + obstacle.gapX && box.x + box.width > obstacle.x - obstacle.gapX;
	const acrossY = box.y < obstacle.y + obstacle.height + obstacle.gapY && box.y + box.height > obstacle.y - obstacle.gapY;
	return acrossX && acrossY;
}
function crowds(box, obstacles) {
	const count = obstacles.length;
	for (let index = 0; index < count; index += 1) {
		if (inRoom(box, obstacles[index])) {
			return true;
		}
	}
	return false;
}
// Whether a group box runs off the plane's start or over a card or a box outside its group.
function groupOverlaps(box, blocks) {
	if (!box) {
		return false;
	}
	return box.x < 0 || box.y < 0 || crowds(box, blocks);
}
// A held card's box at another place, and how far that place is from the one asked for.
function placeBox(box, x, y) {
	return {
		x,
		y,
		width: box.width,
		height: box.height,
		reach: 0,
	};
}
/*
 * The places just outside one obstacle's room, each a straight step from the
 * box: left, right, above and below. A step past the plane's start is none.
 */
function pushExits(into, box, obstacle) {
	const before = obstacle.x - obstacle.gapX - box.width;
	const above = obstacle.y - obstacle.gapY - box.height;
	if (before >= 0) {
		into.push(placeBox(box, before, box.y));
	}
	into.push(placeBox(box, obstacle.x + obstacle.width + obstacle.gapX, box.y));
	if (above >= 0) {
		into.push(placeBox(box, box.x, above));
	}
	into.push(placeBox(box, box.x, obstacle.y + obstacle.height + obstacle.gapY));
}
function compareReach(first, second) {
	return first.reach - second.reach;
}
// How many steps a search takes out of rooms that touch, and how many places it carries to the next step.
const CLEAR_HOPS = 3;
const CLEAR_SPREAD = 24;
/**
 * Where a held card may sit: the clear place nearest the one the pointer asks
 * for. A place in an obstacle's room steps out of it each of the four ways,
 * and a step that lands in another room steps again, so a card pressed past
 * the middle of a neighbour comes out on its far side, and one between two
 * neighbours finds the nearest gap that holds it.
 * @param {{x: number, y: number, width: number, height: number}} wanted - Where the pointer asks the card to go.
 * @param {object[]} obstacles - Boxes and the room each keeps.
 * @returns {{x: number, y: number}|null} The clear place, or null when none is a few steps away.
 */
function clearSpot(wanted, obstacles) {
	const asked = placeBox(wanted, Math.max(0, wanted.x), Math.max(0, wanted.y));
	if (crowds(asked, obstacles) === false) {
		return {
			x: asked.x,
			y: asked.y,
		};
	}
	const seen = new Set();
	const count = obstacles.length;
	let best = null;
	let frontier = [asked];
	for (let hop = 0; hop < CLEAR_HOPS && frontier.length > 0; hop += 1) {
		const exits = [];
		const spotCount = frontier.length;
		for (let spot = 0; spot < spotCount; spot += 1) {
			for (let index = 0; index < count; index += 1) {
				if (inRoom(frontier[spot], obstacles[index])) {
					pushExits(exits, frontier[spot], obstacles[index]);
				}
			}
		}
		const crowded = [];
		const exitCount = exits.length;
		for (let index = 0; index < exitCount; index += 1) {
			const exit = exits[index];
			const key = `${exit.x} ${exit.y}`;
			if (seen.has(key)) {
				continue;
			}
			seen.add(key);
			exit.reach = Math.hypot(exit.x - asked.x, exit.y - asked.y);
			if (best !== null && exit.reach >= best.reach) {
				continue;
			}
			if (crowds(exit, obstacles)) {
				crowded.push(exit);
				continue;
			}
			best = exit;
		}
		crowded.sort(compareReach);
		frontier = crowded.length > CLEAR_SPREAD ? crowded.slice(0, CLEAR_SPREAD) : crowded;
	}
	if (best === null) {
		return null;
	}
	return {
		x: best.x,
		y: best.y,
	};
}
/**
 * Stop watching cards that left the plane, so the observer does not pin them.
 * @param {Set<Element>} watched - Cards the resize watch holds.
 * @param {Set<Element>} live - Cards still on the plane.
 * @param {ResizeWatch} watch - The chart's resize watch.
 * @returns {void}
 */
function dropUnwatched(watched, live, watch) {
	const cards = [...watched];
	const cardCount = cards.length;
	for (let index = 0; index < cardCount; index += 1) {
		const card = cards[index];
		if (live.has(card)) {
			continue;
		}
		watch.unobserve(card);
		watched.delete(card);
	}
}
export class UIOrgNode extends WebComponent {
	static url = import.meta.url;
	static styles = {
		orgChart: './index.css',
	};
	static state = {
		id: '',
		label: '',
		name: '',
		author: '',
		title: '',
		description: '',
		glyph: '',
		density: 'card',
		statusIcon: '',
		statusWord: '',
		statusTone: 'neutral',
		metrics: [],
		selected: false,
		focused: false,
		x: 0,
		y: 0,
		canFold: false,
		expanded: true,
		hiddenCount: 0,
		countText: '',
		tabIndex: -1,
		tree: true,
		level: 1,
		edgeText: '',
		fromX: 0,
		fromY: 0,
		leaving: false,
		// The chart's drag holds this card: it follows the pointer with no glide.
		dragging: false,
		// The chart's card button: its icon and its words. No icon, no button.
		actionIcon: '',
		actionLabel: '',
		// How a name too long for the card shows: end, start or none. Any other word is end.
		nameOverflow: 'end',
		aria: {},
	};
	onConnect() {
		super.onConnect();
		this.observe('hiddenCount', this.syncCount);
		this.syncCount();
	}
	/*
	 * The chart measures its cards in its own onRendered, which its patch passes
	 * skip. A card an expand, a focus or new items draw later says when it is
	 * drawn, so it is measured instead of laid out at the stand-in size.
	 */
	onRendered() {
		this.emit('org-node:ready', {
			id: this.state.id,
		});
	}
	/*
	 * The badge keeps the last count it showed, so an unfold fades the number
	 * out instead of a zero.
	 */
	syncCount() {
		const tally = Number(this.state.hiddenCount) || 0;
		if (tally > 0) {
			this.state.countText = String(tally);
		}
	}
	handleSelect() {
		this.emit('org-node:select', {
			id: this.state.id,
		});
	}
	// The card button is beside the card's own, so its press never selects the card.
	handleAction(domEvent) {
		domEvent.stopPropagation();
		this.emit('org-node:action', {
			id: this.state.id,
		});
	}
	/*
	 * The caret folds the node without selecting it, so its press stops at the
	 * caret. It is not focusable: the press focuses the card, the chart's
	 * roving stop, rather than a control the chart hides from assistive
	 * technology. ui-tree's caret works the same way.
	 */
	handleToggle(domEvent) {
		domEvent.stopPropagation();
		this.focus();
		this.emit('org-node:toggle', {
			id: this.state.id,
			expanded: this.state.expanded !== true,
		});
	}
	/*
	 * A leaving card reports when its own fade ends, so the chart drops it then.
	 * The caret's turn and the badge's fade end on children and are not the leave.
	 */
	handleTransitionEnd(domEvent) {
		if (this.state.leaving !== true || domEvent.target !== domEvent.currentTarget || domEvent.propertyName !== 'opacity') {
			return;
		}
		this.emit('org-node:leave', {
			id: this.state.id,
		});
	}
	/**
	 * The card button is the chart's roving stop. The whole card scrolls into
	 * the plane's view, not only the button.
	 * @returns {void}
	 */
	focus() {
		this.refs.select?.focus(FOCUS_IN_PLACE);
		this.refs.card?.scrollIntoView({
			block: 'nearest',
			inline: 'nearest',
		});
	}
	/**
	 * The card's box, for a surface that grows out of the card or is placed
	 * against it.
	 * @returns {Element|null} The card, or null before it renders.
	 */
	anchorElement() {
		return this.refs.card ?? null;
	}
	/**
	 * Whether a press may move the card: one on the card, but not on the caret
	 * or the card button, which keep their own presses.
	 * @param {EventTarget[]} path - The press's composed path.
	 * @returns {boolean} True when a drag from this press moves the card.
	 */
	pressMoves(path) {
		return this.state.leaving !== true && path.includes(this.refs.card) && !path.includes(this.foldBox()) && !path.includes(this.actionBox());
	}
	nodeStyle() {
		const x = Number(this.state.x) || 0;
		const y = Number(this.state.y) || 0;
		const fromX = Number(this.state.fromX) || 0;
		const fromY = Number(this.state.fromY) || 0;
		return `--org-x:${x}px;--org-y:${y}px;--org-from-x:${fromX}px;--org-from-y:${fromY}px`;
	}
	cardRole() {
		if (this.state.tree === true) {
			return 'treeitem';
		}
		return null;
	}
	density() {
		if (this.state.density === 'compact') {
			return 'compact';
		}
		return 'card';
	}
	glyphName() {
		return firstText(this.state.glyph);
	}
	displayLabel() {
		return firstText(this.state.label, this.state.name);
	}
	displayAuthor() {
		return firstText(this.state.author, this.state.title);
	}
	displayDescription() {
		return firstText(this.state.description);
	}
	/*
	 * A name too long for the card is cut at its end, or at its start so a host
	 * or a path keeps the part that tells it apart. none shows it whole, and the
	 * card grows to fit it.
	 */
	nameOverflow() {
		const overflow = this.state.nameOverflow;
		if (overflow === 'start' || overflow === 'none') {
			return overflow;
		}
		return 'end';
	}
	// The core one-line cut on the name: at its end, at its start, or none.
	nameCut() {
		const overflow = this.nameOverflow();
		if (overflow === 'none') {
			return '';
		}
		return overflow === 'start' ? 'truncate-start' : 'truncate';
	}
	// The line under the name is a role or a kind, read from its start, so a cut takes its end.
	authorCut() {
		return this.nameOverflow() === 'none' ? '' : 'truncate';
	}
	iconHidden() {
		return this.glyphName() === '';
	}
	authorHidden() {
		return this.displayAuthor() === '';
	}
	descHidden() {
		if (this.density() === 'compact') {
			return true;
		}
		return this.displayDescription() === '';
	}
	toggleHidden() {
		if (this.state.canFold === true) {
			return false;
		}
		return true;
	}
	countShown() {
		return Number(this.state.hiddenCount) > 0;
	}
	isFolded() {
		return this.state.expanded !== true;
	}
	/*
	 * A pill keeps two lines, its name and its author. Its status is the toned
	 * mark beside the name, and the word is still spoken with the card.
	 */
	statusHidden() {
		return this.density() === 'compact' || firstText(this.state.statusWord) === '';
	}
	markHidden() {
		return this.density() !== 'compact' || firstText(this.state.statusIcon) === '';
	}
	// The description and the status share the row under the title, and it goes when both do.
	metaHidden() {
		return this.descHidden() && this.statusHidden();
	}
	hasAction() {
		return firstText(this.state.actionIcon) !== '';
	}
	actionHidden() {
		return this.hasAction() === false;
	}
	// The button names the card it acts on: the chart's words, then the card's name.
	actionName() {
		const words = firstText(this.state.actionLabel);
		const card = this.cardName() ?? '';
		return words !== '' && card !== '' ? `${words}, ${card}` : words || card;
	}
	metricsHidden() {
		return isArray(this.state.metrics) === false || this.state.metrics.length === 0;
	}
	/*
	 * A light row: the bar is a plain fill that scales from its start, so it
	 * eases to a new share on the lead clock.
	 */
	metricRow(metric) {
		return componentHTML`<span class="org-chart-metric" data-direction="row" data-align="center" data-gap="xs" data-tone=${firstText(metric?.tone, 'info')} style=${`--org-metric-share:${metricShare(metric)}`}><span class="org-chart-metric-label">${firstText(metric?.label)}</span><span class="org-chart-metric-track" data-flex="1"><span class="org-chart-metric-fill"></span></span><span class="org-chart-metric-value">${metricText(metric)}</span></span>`;
	}
	/**
	 * Name of the card button. The label, else the author, else the description.
	 * @returns {string|undefined} Accessible name, or undefined when the node has no words.
	 */
	cardName() {
		const painted = this.displayLabel() || this.displayAuthor() || this.displayDescription();
		const trimmed = String(painted ?? '').trim();
		if (trimmed) {
			return trimmed;
		}
		return undefined;
	}
	/**
	 * What the card says besides its name: the lines that are not already
	 * its name, then on a layered card the edges it draws, then the status
	 * word and the metrics.
	 * @returns {string|undefined} Spoken description, or undefined when none.
	 */
	spokenDescription() {
		const spoken = this.cardName();
		const parts = [];
		const author = String(this.displayAuthor() ?? '').trim();
		const detail = String(this.displayDescription() ?? '').trim();
		const edges = this.state.tree === true ? '' : String(this.state.edgeText ?? '').trim();
		const word = firstText(this.state.statusWord);
		const measured = metricPhrase(this.state.metrics);
		if (author && author !== spoken) {
			parts.push(author);
		}
		if (detail && detail !== spoken) {
			parts.push(detail);
		}
		if (edges) {
			parts.push(edges);
		}
		if (word && word !== spoken) {
			parts.push(word);
		}
		if (measured) {
			parts.push(measured);
		}
		if (parts.length === 0) {
			return undefined;
		}
		return parts.join(', ');
	}
	/**
	 * Screen-reader attributes for the card button.
	 * @returns {object} Normalized aria suffix map.
	 */
	cardAria() {
		const computed = {
			label: this.cardName(),
			description: this.spokenDescription(),
		};
		if (this.state.tree === true) {
			computed.level = Number(this.state.level) || 1;
			computed.selected = this.state.selected === true;
			if (this.state.canFold === true) {
				computed.expanded = this.state.expanded === true;
			}
		}
		return composeAria(computed, this.state.aria, null);
	}
	// The fold caret, or null while it is out of the DOM (the card cannot fold).
	foldBox() {
		return this.toggleHidden() ? null : this.refs.fold ?? null;
	}
	// The card's action button, or null while it is out of the DOM (no action icon).
	actionBox() {
		return this.actionHidden() ? null : this.refs.action ?? null;
	}
	foldPart() {
		if (this.toggleHidden()) {
			return '';
		}
		return this.htmlElement`<span #fold class="org-chart-fold" data-interactive data-direction="row" data-align="center" data-justify="center" data-flex="none" aria-hidden="true" ?data-folded=${this.isFolded} @click=${this.handleToggle}>
			<ui-icon class="org-chart-caret" .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
			<span class="org-chart-count" ?data-shown=${this.countShown}>${this.state.countText}</span>
		</span>`;
	}
	iconPart() {
		if (this.iconHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="org-chart-icon" data-flex="none" .state.name=${this.glyphName} .state.size=${'md'} aria-hidden="true"></ui-icon>`;
	}
	markPart() {
		if (this.markHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="org-chart-mark" data-flex="none" data-tone=${this.state.statusTone} .state.name=${this.state.statusIcon} .state.size=${'sm'} aria-hidden="true"></ui-icon>`;
	}
	authorPart() {
		if (this.authorHidden()) {
			return '';
		}
		return this.htmlElement`<span class=${classList('org-chart-author', this.authorCut)} tooltip=${this.displayAuthor} tooltipVerbatim tooltipCut>${this.displayAuthor}</span>`;
	}
	descriptionPart() {
		if (this.descHidden()) {
			return '';
		}
		return this.htmlElement`<span class="org-chart-description">${this.displayDescription}</span>`;
	}
	statusPart() {
		if (this.statusHidden()) {
			return '';
		}
		return this.htmlElement`<span class="org-chart-status" data-direction="row" data-align="center" data-gap="2xs" data-tone=${this.state.statusTone}>
			<ui-icon .state.name=${this.state.statusIcon} .state.size=${'sm'} aria-hidden="true"></ui-icon>
			<span class="org-chart-status-word">${this.state.statusWord}</span>
		</span>`;
	}
	metaPart() {
		if (this.metaHidden()) {
			return '';
		}
		return this.htmlElement`<span class="org-chart-meta" data-direction="row" data-wrap data-align="center" data-justify="between" data-gap="xs">
			${this.descriptionPart}
			${this.statusPart}
		</span>`;
	}
	metricsPart() {
		if (this.metricsHidden()) {
			return '';
		}
		return this.htmlElement`<span class="org-chart-metrics" data-direction="column" data-gap="xs">
			${this.list('metrics', this.metricRow)}
		</span>`;
	}
	actionPart() {
		if (this.actionHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button #action class="org-chart-action" .state.icon=${this.state.actionIcon} .state.size=${'xs'} .state.tooltip=${this.state.actionLabel} .state.aria.label=${this.actionName} .state.tabIndex=${this.state.tabIndex} @icon-button:click=${this.handleAction}></ui-icon-button>`;
	}
	render() {
		this.html`
			<div class="org-chart-node" style=${this.nodeStyle} ?data-selected=${this.state.selected} ?data-focused=${this.state.focused} ?data-leaving=${this.state.leaving} ?data-dragging=${this.state.dragging} ?inert=${this.state.leaving} @transitionend=${this.handleTransitionEnd}>
				<div #card class="org-chart-card" data-density=${this.density} data-name-overflow=${this.nameOverflow} ?data-action=${this.hasAction}>
					<button #select type="button" class="org-chart-select" data-direction="column" data-gap="xs" tabindex=${this.state.tabIndex} role=${this.cardRole} aria=${this.cardAria} @click=${this.handleSelect}>
						<span class="org-chart-head" data-direction="row" data-align="center" data-gap="sm">
							${this.foldPart}
							${this.iconPart}
							<span class="org-chart-title" data-direction="column" data-flex="1">
								<span class="org-chart-heading" data-direction="row" data-align="center" data-gap="xs">
									<span class=${classList('org-chart-name', this.nameCut)} tooltip=${this.displayLabel} tooltipVerbatim tooltipCut><span>${this.displayLabel}</span></span>
									${this.markPart}
								</span>
								${this.authorPart}
							</span>
						</span>
						${this.metaPart}
						${this.metricsPart}
					</button>
					${this.actionPart}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-org-node', UIOrgNode);
export class UIOrgChart extends WebComponent {
	static url = import.meta.url;
	static styles = {
		orgChart: './index.css',
	};
	static state = {
		items: [],
		value: '',
		edges: null,
		layout: 'auto',
		direction: 'down',
		folded: [],
		focus: '',
		focusHops: 1,
		opened: [],
		active: '',
		kinds: {},
		relations: {},
		statuses: {},
		groups: [],
		ranks: null,
		// A button on every card: { icon, label }. A press emits org-chart:action with the card's id. No icon, no button.
		cardAction: {},
		// A mouse or a pen drags a card to a new place. Its edges follow it, and the drag never selects it.
		movable: false,
		// Where drags put cards: { [id]: { x, y } }, in pixels from where the layout puts each one.
		moved: {},
		// The card a drag holds, while it is held.
		dragId: '',
		// How a name too long for its card shows: end cuts its end, start cuts its start, none grows the card to fit it.
		nameOverflow: 'end',
		mode: 'tree',
		rows: [],
		paintRows: [],
		edgeRows: [],
		labelRows: [],
		groupRows: [],
		legendItems: [],
		showLegend: false,
		planeWidth: 0,
		planeHeight: 0,
		stageShift: 0,
		aria: {},
	};
	onInit() {
		this.sizes = new Map();
		this.watched = new Set();
		this.placing = false;
		this.gaps = {
			stem: 22,
			span: 64,
			pad: 16,
			padBlock: 12,
			groupPad: 12,
			groupHead: 24,
			groupRadius: 10,
		};
		this.hostWidth = 0;
		// The widest and the tallest edge label drawn, so every gap a label sits in keeps a run of line beside it.
		this.chip = {
			width: 0,
			height: 0,
		};
		this.measureQueued = false;
		this.placed = new Map();
		this.revealedRoot = '';
		this.revealedView = '';
		this.resizeSeen = false;
		this.revealQueued = false;
		// The card an expand opened and the rows drawn before it, until its branch is shown.
		this.branchReveal = null;
		this.branchShown = false;
		// The drag that moves cards, the card a press is on, and the card it holds once the press travels.
		this.cardDrag = null;
		this.pressId = '';
		this.drag = null;
		// The group boxes the last layout drew and each card's group, which a held card keeps clear of.
		this.groupBoxes = new Map();
		this.groupOf = new Map();
		// One placement per frame, however many moves the pointer sends.
		this.dragFrame = 0;
		this.dragTick = () => {
			this.placeDrag();
		};
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'value', 'active', 'focus', 'cardAction', 'dragId', 'nameOverflow',
		], this.reapplyRows);
		// A new direction or layout lays every card out afresh, so the cards drags moved go back.
		this.observe(['direction', 'layout'], this.clearMoved);
		this.observe([
			'items', 'edges', 'layout', 'direction', 'folded', 'focus', 'focusHops', 'opened', 'groups', 'ranks', 'kinds', 'relations', 'statuses', 'moved',
		], this.place);
		this.observe('focus', this.clearOpened);
		this.place();
	}
	/*
	 * An opened card shows past the hops of one focus view, so a new focus,
	 * or none, starts with nothing opened.
	 */
	clearOpened() {
		if (isArray(this.state.opened) && this.state.opened.length > 0) {
			this.state.opened = [];
		}
	}
	/**
	 * The tables cards and edges paint from: the caller's records over the built-in ones.
	 * @returns {{kinds: object, relations: object, statuses: object}} Merged tables.
	 */
	vocabulary() {
		return {
			kinds: mergeTable(KINDS, this.state.kinds),
			relations: mergeTable(RELATIONS, this.state.relations),
			statuses: mergeTable(STATUSES, this.state.statuses),
		};
	}
	/**
	 * What is drawn: the folded and opened ids, the focus and its hops.
	 * @returns {{folded: Set<string>, opened: Set<string>, focus: string, hops: number}} The view.
	 */
	viewOf() {
		return {
			folded: idSet(this.state.folded),
			opened: idSet(this.state.opened),
			focus: String(this.state.focus ?? ''),
			hops: hopsOf(this.state.focusHops),
		};
	}
	onDisconnect() {
		this.cardWatch?.disconnect();
		this.cardWatch = null;
		this.watched.clear();
		globalThis.cancelAnimationFrame(this.dragFrame);
		this.dragFrame = 0;
		this.pressId = '';
		if (this.drag !== null) {
			this.drag = null;
			this.state.dragId = '';
		}
	}
	onRendered() {
		this.syncCardDrag();
		this.syncWatch();
		if (this.placing === true) {
			this.queueMeasure();
			return;
		}
		const placed = this.measure();
		if (placed === false && this.sizes.size === 0 && this.state.rows.length > 0) {
			this.queueMeasure();
		}
	}
	onNodeResize() {
		this.measure();
	}
	handleNodeReady() {
		this.queueMeasure();
	}
	watch() {
		this.cardWatch ??= new ResizeWatch(this, 'onNodeResize');
		return this.cardWatch;
	}
	syncWatch() {
		const watch = this.watch();
		const live = new Set();
		// The host's width sets the centring, so a resize places the stage again.
		live.add(this);
		if (this.watched.has(this) === false) {
			watch.observe(this);
			this.watched.add(this);
		}
		const nodes = this.findComponents('ui-org-node', isStaying);
		const nodeCount = nodes.length;
		for (let index = 0; index < nodeCount; index += 1) {
			const card = nodes[index].refs?.card;
			if (!card) {
				continue;
			}
			live.add(card);
			if (this.watched.has(card)) {
				continue;
			}
			watch.observe(card);
			this.watched.add(card);
		}
		dropUnwatched(this.watched, live, watch);
	}
	queueMeasure() {
		if (this.measureQueued === true) {
			return;
		}
		this.measureQueued = true;
		this.setTimeout(this.measureLater, 0);
	}
	measureLater(component) {
		component.measureQueued = false;
		component.syncWatch();
		component.measure();
	}
	/**
	 * Read every card, then write sizes once. Returns true when that write
	 * laid the plane out again.
	 * @returns {boolean} Whether a new layout was written.
	 */
	measure() {
		if (this.placing === true) {
			return false;
		}
		const gaps = this.readGaps();
		const hostWidth = this.clientWidth;
		const nodes = this.findComponents('ui-org-node', isStaying);
		const next = new Map();
		const nodeCount = nodes.length;
		let changed = hostWidth !== this.hostWidth || gapsDiffer(this.gaps, gaps);
		for (let index = 0; index < nodeCount; index += 1) {
			const card = nodes[index].refs?.card;
			if (!card) {
				continue;
			}
			const width = card.offsetWidth;
			const height = card.offsetHeight;
			if (width <= 0 || height <= 0) {
				continue;
			}
			const id = String(nodes[index].state.id ?? '');
			if (id === '') {
				continue;
			}
			const prior = this.sizes.get(id);
			if (!prior || prior.width !== width || prior.height !== height) {
				changed = true;
			}
			next.set(id, {
				width,
				height,
			});
		}
		if (next.size !== this.sizes.size) {
			changed = true;
		}
		const chip = this.measureChips();
		if (chip.width !== this.chip.width || chip.height !== this.chip.height) {
			changed = true;
		}
		if (changed === false) {
			return false;
		}
		if (hostWidth !== this.hostWidth) {
			this.resizeSeen = true;
		}
		this.sizes = next;
		this.gaps = gaps;
		this.chip = chip;
		this.hostWidth = hostWidth;
		this.place();
		return true;
	}
	/**
	 * The widest and the tallest edge label drawn. A label that is leaving keeps no room.
	 * @returns {{width: number, height: number}} Chip size in pixels, 0 by 0 with no label.
	 */
	measureChips() {
		const labels = this.refs?.edge_labels?.children ?? [];
		const count = labels.length;
		let width = 0;
		let height = 0;
		for (let index = 0; index < count; index += 1) {
			if (labels[index].hasAttribute('data-leaving')) {
				continue;
			}
			width = Math.max(width, labels[index].offsetWidth);
			height = Math.max(height, labels[index].offsetHeight);
		}
		return {
			width,
			height,
		};
	}
	/**
	 * The plane's stem and span tokens, and its inline padding, in pixels.
	 * @returns {{stem: number, span: number, pad: number}} Gaps for the layout.
	 */
	readGaps() {
		const plane = this.refs ? this.refs.plane : null;
		if (!plane) {
			return this.gaps;
		}
		const style = getComputedStyle(plane);
		const rootPx = rootFontSize();
		return {
			stem: lengthPx(style.getPropertyValue('--org-chart-stem'), rootPx, 22),
			span: lengthPx(style.getPropertyValue('--org-chart-span'), rootPx, 22),
			pad: lengthPx(style.getPropertyValue('--surface-padding-inline'), rootPx, 22),
			padBlock: lengthPx(style.getPropertyValue('--surface-padding-block'), rootPx, 12),
			groupPad: lengthPx(style.getPropertyValue('--org-chart-group-pad'), rootPx, 12),
			groupHead: lengthPx(style.getPropertyValue('--org-chart-group-head'), rootPx, 24),
			groupRadius: lengthPx(style.getPropertyValue('--org-chart-group-radius'), rootPx, 10),
		};
	}
	/**
	 * How far the stage sits from the plane's start, so a plane narrower than
	 * the chart is centred. The stage moves on its transform with the cards: a
	 * fold that narrows it eases, where flex centring jumped every card by the
	 * change in centring and then glided it back. The host's width is known
	 * before the first measure, so the first paint is already centred.
	 * @param {number} width - Laid-out plane width.
	 * @returns {number} Offset in pixels.
	 */
	centerShift(width) {
		const room = this.clientWidth - (2 * this.gaps.pad) - width;
		if (room > 0) {
			return room / 2;
		}
		return 0;
	}
	/**
	 * A plane wider than the chart opens at its start, so a tree drawn down,
	 * its root centred over every branch, can open with that root out of view.
	 * When a placement shows a new root, layout or direction, the root Home goes
	 * to is brought into view by where it was laid out, since a card measured
	 * mid-glide is not where it rests. It goes to the middle when it is clipped
	 * at the plane's start, and otherwise only moves if it is clipped. The first
	 * time it is in place at once, and a later switch moves with the cards. After
	 * a resize it is brought back only while the plane rests where it was put,
	 * and no branch has been brought into view since, so a reader who panned
	 * away, or opened a branch, stays there. Only the scroll area moves.
	 * @returns {void}
	 */
	revealRoot() {
		const resized = this.resizeSeen;
		this.resizeSeen = false;
		const area = this.refs.scroll;
		const rows = this.state.rows;
		const index = homeIndex(rows, this.state.direction === 'right');
		if (!area || index < 0 || this.sizes.size === 0 || this.clientWidth <= 0) {
			return;
		}
		const id = String(rows[index].id);
		const view = `${this.state.mode} ${this.state.direction}`;
		const settled = id === this.revealedRoot && view === this.revealedView;
		if (settled && (resized === false || this.branchShown === true || area.stillAligned('inline') === false)) {
			return;
		}
		const instant = this.revealedRoot === '' || settled;
		this.revealedRoot = id;
		this.revealedView = view;
		this.branchShown = false;
		const start = this.gaps.pad + (Number(this.state.stageShift) || 0) + (Number(rows[index].x) || 0);
		const size = Number(rows[index].width) || 0;
		const plan = rootRevealPlan(start, size, this.clientWidth, instant);
		area.scrollToSpan(plan.start, plan.size, plan.align, plan.behavior, 'inline');
	}
	/**
	 * Lay out what is drawn now, with the given moves. A drop runs it dry, to
	 * see the group box a move would draw before it keeps the move.
	 * @param {object} shift - `{ x, y }` per moved card.
	 * @param {string} [held] - The card a drag holds, which the other lines pass under until it is dropped.
	 * @returns {{graph: object, view: object, visible: object, groupOf: Map, mode: string, laid: object}} The graph, the view and the layout.
	 */
	layoutWith(shift, held = '') {
		const graph = graphFromItems(this.state.items, this.state.edges);
		const view = this.viewOf();
		const visible = visibleGraph(graph, view);
		const groupOf = groupMap(visible.nodes, this.state.groups);
		const ranks = rankTable(this.state.ranks);
		const mode = layoutKind(graph, this.state.layout, groupOf.size > 0 || ranks != null);
		const laid = arrange(visible, this.sizes, mode, this.state.direction, {
			...this.gaps,
			chip: this.chip,
		}, groupOf, ranks, {
			shift,
			held,
		});
		return {
			graph,
			view,
			visible,
			groupOf,
			mode,
			laid,
		};
	}
	place() {
		if (this.placing === true) {
			return;
		}
		this.placing = true;
		const vocab = this.vocabulary();
		const {
			graph, view, visible, groupOf, mode, laid,
		} = this.layoutWith(this.shiftTable(), this.drag === null ? '' : this.drag.id);
		const right = this.state.direction === 'right';
		this.groupBoxes = laid.groups;
		this.groupOf = groupOf;
		const links = outgoing(graph.edges, new Set(backEdges(graph)));
		const folds = foldStates(visible.nodes, view, links);
		const counts = expandCounts(graph, view, collapsedIds(folds), visible.nodes.length);
		const rows = buildRows(visible.nodes, laid.boxes, folds, counts, vocab);
		this.placed = decorateRows(rows, mode, right, laid.edges, laid.boxes, this.placed || new Map(), vocab.relations);
		this.writeActive(this.settledActive(rows, right));
		const painted = splitEdges(laid.edges, edgesById(graph.edges), vocab);
		const legend = legendOf(visible.nodes, visible.edges, vocab);
		const leaving = leavingCards(this.state.paintRows, rows, this.state.edgeRows, laid.boxes);
		const groups = isArray(this.state.groups) ? this.state.groups : [];
		const boxed = buildGroupRows(groups, laid.groups, this.gaps);
		this.assignState({
			rows,
			paintRows: inGraphOrder(graph.nodes, rows, leaving),
			mode,
			edgeRows: inGraphOrder(graph.edges, painted.edges, leavingLines(this.state.edgeRows, painted.edges)),
			labelRows: inGraphOrder(graph.edges, painted.labels, leavingLines(this.state.labelRows, painted.labels)),
			groupRows: inGraphOrder(groups, boxed, leavingLines(this.state.groupRows, boxed)),
			legendItems: legend.items,
			showLegend: legend.show,
			planeWidth: laid.width,
			planeHeight: laid.height,
			// A held card that widens the plane would move the centred stage under the pointer, so the stage waits for the drop.
			stageShift: this.drag === null ? this.centerShift(laid.width) : this.state.stageShift,
		});
		this.placing = false;
		this.queueReveal();
		// A label's words can change with no card resizing, and a patch pass runs no onRendered, so the chips are read again.
		if (painted.labels.length > 0) {
			this.queueMeasure();
		}
	}
	/*
	 * The reveal waits for the pass that paints this layout, so the scroll area
	 * reads the plane at its new size. A patch pass does not call onRendered.
	 */
	queueReveal() {
		if (this.revealQueued === true) {
			return;
		}
		this.revealQueued = true;
		this.setTimeout(this.revealLater, 0);
	}
	revealLater(component) {
		component.revealQueued = false;
		component.revealRoot();
		component.revealBranch();
	}
	/**
	 * The cards an expand drew are brought into view with the card that opened
	 * them, so a branch that lands past the edge of the view, or grows the
	 * plane, does not open out of sight. It waits for the placement that has
	 * measured every new card, and reads where the cards rest, since a card
	 * measured mid-glide is not where it lands. Both axes move in one scroll.
	 * @returns {void}
	 */
	revealBranch() {
		const pending = this.branchReveal;
		const area = this.refs.scroll;
		const view = area?.scrollingElement();
		if (!pending || !view) {
			return;
		}
		const rows = this.state.rows;
		const branch = [];
		let card = null;
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			const id = String(rows[index].id);
			if (id === pending.id) {
				card = rows[index];
				branch.push(card);
			} else if (hasId(pending.drawn, id) === false) {
				if (this.sizes.has(id) === false) {
					return;
				}
				branch.push(rows[index]);
			}
		}
		this.branchReveal = null;
		if (!card || branch.length < 2) {
			return;
		}
		const inlineStart = this.gaps.pad + (Number(this.state.stageShift) || 0);
		const blockStart = this.gaps.padBlock;
		this.branchShown = true;
		area.scrollToBox({
			inline: branchRevealSpan(restingSpan([card], 'x', 'width', inlineStart), restingSpan(branch, 'x', 'width', inlineStart), view.clientWidth),
			block: branchRevealSpan(restingSpan([card], 'y', 'height', blockStart), restingSpan(branch, 'y', 'height', blockStart), view.clientHeight),
		}, 'nearest', 'smooth');
	}
	/**
	 * Keep the roving id when it is still drawn. Otherwise the first root.
	 * @param {object[]} rows - Placed rows.
	 * @param {boolean} right - Direction is right.
	 * @returns {string} Active id.
	 */
	settledActive(rows, right) {
		const current = String(this.state.active ?? '');
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			if (String(rows[index].id) === current) {
				return current;
			}
		}
		return homeId(rows, right);
	}
	reapplyRows() {
		this.list('paintRows')?.reapplyRowState();
	}
	/**
	 * Where each moved card goes: the moves in state, and the card a drag holds
	 * where the pointer has it now.
	 * @returns {object} `{ x, y }` per id.
	 */
	shiftTable() {
		const moved = movedTable(this.state.moved);
		if (this.drag === null) {
			return moved;
		}
		return {
			...moved,
			[this.drag.id]: {
				x: this.drag.x,
				y: this.drag.y,
			},
		};
	}
	/**
	 * Put every card a drag moved back where the layout puts it.
	 * @returns {void}
	 */
	clearMoved() {
		if (hasMoves(this.state.moved)) {
			this.state.moved = {};
		}
	}
	movedShown() {
		return hasMoves(this.state.moved);
	}
	dragging() {
		return String(this.state.dragId ?? '') !== '';
	}
	// Reset layout puts every moved card back, and the host hears the empty table. No card moved, so there is no item.
	handleResetMoved() {
		this.clearMoved();
		this.emit('org-chart:move', {
			id: '',
			x: 0,
			y: 0,
			moved: {},
			item: null,
		});
	}
	/*
	 * One drag on the stage moves the card a press lands on, so a press on the
	 * plane between cards is still the scroll area's to pan: the innermost drag
	 * keeps a press. It is built again only for a new stage, or after a
	 * disconnect tore it down.
	 */
	syncCardDrag() {
		const stage = this.refs.stage;
		if (!stage || (this.cardDrag?.startElement === stage && this.cardDrag.destroyed !== true)) {
			return;
		}
		dropUnsub(this.gestureUnsubs, this.cardDrag);
		this.cardDrag = createPointerDrag(stage, {
			receiver: this,
			enabled: this.acceptCardPress,
			onPress: this.holdCard,
			onStart: this.grabCard,
			onMove: this.moveCard,
			onEnd: this.dropCard,
		});
		(this.gestureUnsubs ??= new Set()).add(this.cardDrag);
	}
	/*
	 * A mouse or a pen moves a card while movable is on: a press on the card,
	 * not on its caret or its button. A touch is left to the browser, which
	 * pans the plane.
	 */
	acceptCardPress(domEvent) {
		if (this.state.movable !== true || domEvent.pointerType === 'touch') {
			return false;
		}
		const path = domEvent.composedPath();
		return pressedCard(path, this.refs.stage)?.pressMoves(path) === true;
	}
	// The card a press is on. It moves only once the press travels past the drag threshold, so a click still picks it.
	holdCard(session, domEvent) {
		this.pressId = String(pressedCard(domEvent.composedPath(), this.refs.stage)?.state.id ?? '');
	}
	/*
	 * The press is a drag: the card lifts, becomes the roving stop, and the host
	 * hears which card. Nothing else moves while it is held, so what it keeps
	 * clear of is read once, here.
	 */
	grabCard() {
		const id = this.pressId;
		const row = rowById(this.state.rows, id);
		if (row === null) {
			return;
		}
		const offset = movedOffset(this.state.moved, id);
		const group = this.groupOf.get(id) ?? '';
		const around = this.dragRoom(id, group);
		this.drag = {
			id,
			restX: row.x - offset.x,
			restY: row.y - offset.y,
			startX: offset.x,
			startY: offset.y,
			x: offset.x,
			y: offset.y,
			wantX: offset.x,
			wantY: offset.y,
			width: row.width,
			height: row.height,
			group,
			obstacles: around.obstacles,
			blocks: around.blocks,
			// A group that already reaches over others, from moves a host wrote, never sends its member back.
			holdsGroup: group !== '' && groupOverlaps(this.groupBoxes.get(group), around.blocks) === false,
		};
		this.writeActive(id);
		this.state.dragId = id;
		this.emit('org-chart:grab', {
			id,
			item: findOrgItem(this.state.items, id),
		});
	}
	/**
	 * What a dropped card keeps clear of. Every other card keeps the room the
	 * layout keeps round a card. Along the rank axis that is the rank gap, so a
	 * card dropped past a row leaves its line a run through that row and room
	 * for its label before the card. Along the order axis it is a labelled
	 * edge's chip and a stem of line on each side, else a stem. A group box the
	 * card is not in keeps a stem. The box of the card's own group must not
	 * overlap a card or a box outside it.
	 * @param {string} id - The held card.
	 * @param {string} group - Its group, or empty.
	 * @returns {{obstacles: object[], blocks: object[]}} What the card, and its group box, keep clear of.
	 */
	dragRoom(id, group) {
		const stem = this.gaps.stem;
		const right = this.state.direction === 'right';
		const rankRoom = rankGapOf(this.state.mode, right, hasLabel(this.state.labelRows), {
			...this.gaps,
			chip: this.chip,
		});
		const labelled = labelledEnds(this.state.labelRows, id);
		const orderChip = chipRoom(this.chip, right === false, stem);
		const obstacles = [];
		const blocks = [];
		const rows = this.state.rows;
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			const rowId = String(rows[index].id);
			if (rowId === id) {
				continue;
			}
			const orderRoom = labelled.has(rowId) ? orderChip : stem;
			obstacles.push(right ? roomOf(rows[index], rankRoom, orderRoom) : roomOf(rows[index], orderRoom, rankRoom));
			if (group !== '' && this.groupOf.get(rowId) !== group) {
				blocks.push(roomOf(rows[index], 0, 0));
			}
		}
		const groupIds = Array.from(this.groupBoxes.keys());
		const groupCount = groupIds.length;
		for (let index = 0; index < groupCount; index += 1) {
			if (groupIds[index] === group) {
				continue;
			}
			const box = this.groupBoxes.get(groupIds[index]);
			obstacles.push(roomOf(box, stem, stem));
			blocks.push(roomOf(box, 0, 0));
		}
		return {
			obstacles,
			blocks,
		};
	}
	// Each move says where the pointer has the card. The next frame places it.
	moveCard(session) {
		const drag = this.drag;
		if (drag === null) {
			return;
		}
		drag.wantX = drag.startX + session.deltaX;
		drag.wantY = drag.startY + session.deltaY;
		if (this.dragFrame === 0) {
			this.dragFrame = globalThis.requestAnimationFrame(this.dragTick);
		}
	}
	/*
	 * The held card goes where the pointer has it, never past the plane's
	 * start, and its edges are laid out to it. It may pass over other cards
	 * while it is held: the drop finds it room.
	 */
	placeDrag() {
		this.dragFrame = 0;
		const drag = this.drag;
		if (drag === null) {
			return;
		}
		const x = round2(Math.max(0, drag.restX + drag.wantX) - drag.restX);
		const y = round2(Math.max(0, drag.restY + drag.wantY) - drag.restY);
		if (x === drag.x && y === drag.y) {
			return;
		}
		drag.x = x;
		drag.y = y;
		this.place();
	}
	/**
	 * Where a dropped card settles: the clear place nearest the drop, so every
	 * card keeps room for its edges and their labels. It goes back where it was
	 * picked up when no clear place is near, or when its group box would then
	 * overlap a card or a box outside the group.
	 * @param {object} drag - The held card.
	 * @returns {{x: number, y: number}} The move to keep.
	 */
	settleDrop(drag) {
		const start = {
			x: drag.startX,
			y: drag.startY,
		};
		const spot = clearSpot({
			x: drag.restX + drag.x,
			y: drag.restY + drag.y,
			width: drag.width,
			height: drag.height,
		}, drag.obstacles);
		if (spot === null) {
			return start;
		}
		const offset = {
			x: round2(spot.x - drag.restX),
			y: round2(spot.y - drag.restY),
		};
		if (drag.holdsGroup !== true) {
			return offset;
		}
		const dry = this.layoutWith({
			...movedTable(this.state.moved),
			[drag.id]: offset,
		});
		if (groupOverlaps(dry.laid.groups.get(drag.group), drag.blocks)) {
			return start;
		}
		return offset;
	}
	/*
	 * The release settles the card in the clear place nearest the drop, and it
	 * glides there as it lands. The host hears where, with the whole table to
	 * keep. A press that never travelled was never held: its click picks the card.
	 */
	dropCard() {
		this.pressId = '';
		const drag = this.drag;
		if (drag === null) {
			return;
		}
		if (this.dragFrame !== 0) {
			globalThis.cancelAnimationFrame(this.dragFrame);
			this.placeDrag();
		}
		const offset = this.settleDrop(drag);
		this.drag = null;
		const moved = withMove(this.state.moved, drag.id, offset);
		this.assignState({
			moved,
			dragId: '',
		});
		this.emit('org-chart:move', {
			id: drag.id,
			x: offset.x,
			y: offset.y,
			moved,
			item: findOrgItem(this.state.items, drag.id),
		});
	}
	/**
	 * Drop one row that has finished leaving.
	 * @param {string} key - paintRows, edgeRows or labelRows.
	 * @param {string} id - The row's id.
	 * @returns {void}
	 */
	dropLeaving(key, id) {
		const rows = this.state[key];
		const kept = [];
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			if (rows[index].leaving === true && String(rows[index].id) === id) {
				continue;
			}
			kept.push(rows[index]);
		}
		if (kept.length !== count) {
			this.state[key] = kept;
		}
	}
	handleNodeLeave(domEvent) {
		const id = String(domEvent.detail?.data?.id ?? '');
		if (id !== '') {
			this.dropLeaving('paintRows', id);
		}
	}
	/*
	 * A leaving edge or chip fades on its own cell, so its opacity ends there.
	 * The path's d glide ends on the path inside it and is not the leave.
	 */
	handleEdgeLeave(domEvent, item) {
		if (domEvent.target === domEvent.currentTarget && item?.leaving === true) {
			this.dropLeaving('edgeRows', String(item.id));
		}
	}
	handleLabelLeave(domEvent, item) {
		if (domEvent.target === domEvent.currentTarget && item?.leaving === true) {
			this.dropLeaving('labelRows', String(item.id));
		}
	}
	rowState(item) {
		const action = item?.action ?? this.state.cardAction;
		const selectedId = String(this.state.value ?? '');
		const activeId = String(this.state.active ?? '');
		const focusId = String(this.state.focus ?? '');
		const id = String(item?.id ?? '');
		return {
			selected: id === selectedId,
			focused: id !== '' && id === focusId,
			tabIndex: id !== '' && id === activeId ? 0 : -1,
			dragging: id !== '' && id === String(this.state.dragId ?? ''),
			actionIcon: firstText(action?.icon),
			actionLabel: firstText(action?.label),
			nameOverflow: this.state.nameOverflow,
		};
	}
	focusShown() {
		return String(this.state.focus ?? '') !== '';
	}
	planeRole() {
		if (this.state.mode === 'layered') {
			return 'group';
		}
		return 'tree';
	}
	/**
	 * The tree or group's name. Organization unless the author names it.
	 * @returns {object} Normalized aria suffix map.
	 */
	stageAria() {
		return composeAria({
			label: 'Organization',
		}, this.state.aria, null);
	}
	/*
	 * Show all hides as it clears, so the press hands focus to the roving card
	 * instead of letting it fall to the page.
	 */
	handleClearFocus() {
		this.writeFocus('');
		this.revealActive();
	}
	handleEscape(domEvent) {
		if (domEvent.key !== 'Escape' || String(this.state.focus ?? '') === '') {
			return;
		}
		domEvent.preventDefault();
		this.writeFocus('');
	}
	writeActive(id) {
		if (String(this.state.active ?? '') !== id) {
			this.state.active = id;
		}
	}
	/**
	 * Set the focus and announce it. A repeat of the same id does not emit.
	 * @param {string} id - Focus id, or empty to clear.
	 * @returns {void}
	 */
	writeFocus(id) {
		const next = String(id ?? '');
		if (String(this.state.focus ?? '') === next) {
			return;
		}
		this.state.focus = next;
		this.emit('org-chart:focus', {
			id: next,
		});
	}
	handleNodeSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const id = String(data.id ?? '');
		if (id === '') {
			return;
		}
		this.writeActive(id);
		if (String(this.state.value ?? '') === id) {
			this.toggleFocus(id);
			return;
		}
		this.state.value = id;
		this.emit('org-chart:select', {
			id,
			item: findOrgItem(this.state.items, id),
		});
	}
	// A card's button: the card becomes the roving stop, and the host hears which card.
	handleNodeAction(domEvent) {
		const id = String(domEvent.detail?.data?.id ?? '');
		if (id === '') {
			return;
		}
		this.writeActive(id);
		this.emit('org-chart:action', {
			id,
			item: findOrgItem(this.state.items, id),
		});
	}
	/**
	 * A press on the selected card focuses it, and a press on the focused card
	 * clears the focus, so the view comes back without Show all.
	 * @param {string} id - The pressed card, already the selection.
	 * @returns {void}
	 */
	toggleFocus(id) {
		if (String(this.state.focus ?? '') === id) {
			this.writeFocus('');
			return;
		}
		this.writeFocus(id);
	}
	/*
	 * Bound on the stage, so only the cards' keys reach it. Escape is bound on
	 * the chart, so it also clears the focus from Show all.
	 */
	handleKey(domEvent) {
		const keyName = domEvent.key;
		if (keyName === 'Enter' && domEvent.shiftKey === true) {
			this.foldActive(domEvent);
			return;
		}
		if (keyName === 'Enter') {
			this.chooseActive(domEvent);
			return;
		}
		if (keyName === 'Home') {
			this.moveTo(homeId(this.state.rows, this.state.direction === 'right'), domEvent);
			return;
		}
		const right = this.state.direction === 'right';
		if (keyName === 'ArrowLeft' || keyName === 'ArrowRight') {
			const delta = keyName === 'ArrowRight' ? 1 : -1;
			if (right) {
				this.stepRank(delta, domEvent);
				return;
			}
			this.stepOrder(delta, domEvent);
			return;
		}
		if (keyName === 'ArrowUp' || keyName === 'ArrowDown') {
			const delta = keyName === 'ArrowDown' ? 1 : -1;
			if (right) {
				this.stepOrder(delta, domEvent);
				return;
			}
			this.stepRank(delta, domEvent);
		}
	}
	chooseActive(domEvent) {
		domEvent.preventDefault();
		const id = String(this.state.active ?? '');
		if (id === '') {
			return;
		}
		if (String(this.state.value ?? '') === id) {
			this.toggleFocus(id);
			return;
		}
		this.state.value = id;
		this.emit('org-chart:select', {
			id,
			item: findOrgItem(this.state.items, id),
		});
	}
	foldActive(domEvent) {
		domEvent.preventDefault();
		const id = String(this.state.active ?? '');
		const rows = this.state.rows;
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			if (String(rows[index].id) !== id) {
				continue;
			}
			if (rows[index].canFold !== true) {
				return;
			}
			const expanded = rows[index].expanded !== true;
			this.writeToggle(id, expanded);
			this.emit('org-chart:toggle', {
				id,
				expanded,
			});
			return;
		}
	}
	stepOrder(delta, domEvent) {
		const rows = this.state.rows;
		if (rows.length === 0) {
			return;
		}
		const right = this.state.direction === 'right';
		const current = this.activeIndex(rows);
		const indexes = bandIndexes(rows, right, bandKey(rows[current], right));
		const local = indexes.indexOf(current);
		const nextLocal = wrapEnabledIndex(local, delta, indexes.length, this.rowEnabled, this);
		if (nextLocal < 0) {
			return;
		}
		this.moveTo(String(rows[indexes[nextLocal]].id), domEvent);
	}
	/*
	 * A step down follows an edge to the first child, a step up to the first
	 * parent. A card with neither steps to the nearest card in the next rank,
	 * so every rank stays in reach.
	 */
	stepRank(delta, domEvent) {
		const rows = this.state.rows;
		if (rows.length === 0) {
			return;
		}
		const right = this.state.direction === 'right';
		const current = this.activeIndex(rows);
		const key = bandKey(rows[current], right);
		const linked = firstLinked(rows, right, linkedIds(this.state.edgeRows, String(rows[current].id), delta), key);
		if (linked !== '') {
			this.moveTo(linked, domEvent);
			return;
		}
		const keys = bandKeys(rows, right);
		let place = 0;
		const keyCount = keys.length;
		for (let index = 0; index < keyCount; index += 1) {
			if (keys[index] === key) {
				place = index;
				break;
			}
		}
		const next = place + delta;
		if (next < 0 || next >= keyCount) {
			domEvent.preventDefault();
			return;
		}
		const order = orderOf(rows[current], right);
		const indexes = bandIndexes(rows, right, keys[next]);
		let best = indexes[0];
		let bestDist = Math.abs(orderOf(rows[best], right) - order);
		const indexCount = indexes.length;
		for (let index = 1; index < indexCount; index += 1) {
			const dist = Math.abs(orderOf(rows[indexes[index]], right) - order);
			if (dist < bestDist) {
				best = indexes[index];
				bestDist = dist;
			}
		}
		this.moveTo(String(rows[best].id), domEvent);
	}
	/**
	 * Every card in a rank can take the roving key.
	 * @returns {boolean} Always true.
	 */
	rowEnabled() {
		return true;
	}
	activeIndex(rows) {
		const id = String(this.state.active ?? '');
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			if (String(rows[index].id) === id) {
				return index;
			}
		}
		return 0;
	}
	moveTo(id, domEvent) {
		if (id === '') {
			return;
		}
		domEvent.preventDefault();
		this.writeActive(id);
		this.revealActive();
	}
	revealActive() {
		this.nodeOf(String(this.state.active ?? ''))?.focus();
	}
	/**
	 * The card drawn for an id, leaving cards aside.
	 * @param {string} id - Card id.
	 * @returns {UIOrgNode|null} The card component, or null when none is drawn.
	 */
	nodeOf(id) {
		return this.findComponent('ui-org-node', (node) => {
			return isCardFor(node, id);
		}) ?? null;
	}
	/**
	 * The box of the card drawn for an id, for a surface placed against it,
	 * such as a popover of that card's details.
	 * @param {string} id - Card id.
	 * @returns {Element|null} The card's box, or null when no card is drawn for it.
	 */
	nodeAnchor(id) {
		return this.nodeOf(String(id ?? ''))?.anchorElement() ?? null;
	}
	handleNodeToggle(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const id = String(data.id ?? '');
		if (id === '') {
			return;
		}
		this.writeActive(id);
		const expanded = data.expanded === true;
		this.writeToggle(id, expanded);
		this.emit('org-chart:toggle', {
			id,
			expanded,
		});
	}
	/**
	 * Expand or collapse one card. Expanding unfolds it, and in a focus view
	 * also opens it, so the cards it leads to show past the hops. Collapsing
	 * folds it and closes it. A collapse that would hide the focused card
	 * moves the focus to the card that folded. The rows drawn before an expand
	 * are kept, so its branch is brought into view once it is placed.
	 * @param {string} id - The card.
	 * @param {boolean} expanded - True to expand.
	 * @returns {void}
	 */
	writeToggle(id, expanded) {
		const folded = withoutId(idSet(this.state.folded), id);
		const opened = withoutId(idSet(this.state.opened), id);
		this.branchReveal = null;
		if (expanded) {
			this.branchReveal = {
				id,
				drawn: this.state.rows,
			};
			if (String(this.state.focus ?? '') !== '') {
				opened.add(id);
			}
		} else {
			folded.add(id);
		}
		this.assignState({
			folded: [...folded],
			opened: [...opened],
		});
		if (expanded === false) {
			this.keepFocusDrawn(id, folded);
		}
	}
	keepFocusDrawn(id, folded) {
		const focusId = String(this.state.focus ?? '');
		if (focusId === '' || focusId === id) {
			return;
		}
		const shown = visibleGraph(graphFromItems(this.state.items, this.state.edges), {
			folded,
			focus: focusId,
			hops: hopsOf(this.state.focusHops),
		}).nodes;
		if (hasId(shown, focusId) === false) {
			this.writeFocus(id);
		}
	}
	stageStyle() {
		const width = Number(this.state.planeWidth) || 0;
		const height = Number(this.state.planeHeight) || 0;
		const shift = Number(this.state.stageShift) || 0;
		return `inline-size:${width}px;block-size:${height}px;translate:${shift}px 0`;
	}
	planeView() {
		const width = Number(this.state.planeWidth) || 0;
		const height = Number(this.state.planeHeight) || 0;
		return `0 0 ${width} ${height}`;
	}
	/*
	 * A row is parsed on its own, so a bare <path> would come out in the HTML
	 * namespace and never paint. Its own <svg> root keeps the path SVG, the
	 * sankey's one-svg row.
	 */
	edgeRow(edge) {
		const width = edge.width > 0 ? `;--org-edge-width:${edge.width}px` : '';
		const style = `d:path('${edge.path}');--org-edge:${edge.color};--org-edge-dash:${edge.dash}${width}`;
		return this.partial`
			<svg class="org-chart-edge-cell" width="100%" height="100%" overflow="visible" ?data-leaving=${edge.leaving === true} @transitionend=${this.handleEdgeLeave}>
				<path class="org-chart-edge" d=${edge.path} ?data-arrow=${edge.arrow === true} ?data-flow=${edge.flow === true} ?data-animate=${edge.flow === true} style=${style}></path>
			</svg>`;
	}
	/*
	 * A group box is one path, so it glides between sizes on the CSS d
	 * transition, the edges' own clock, and sits under every edge.
	 */
	groupShapeRow(group) {
		return this.partial`
			<svg class="org-chart-group-cell" width="100%" height="100%" overflow="visible" ?data-leaving=${group.leaving === true} @transitionend=${this.handleGroupLeave}>
				<path class="org-chart-group" d=${group.path} data-tone=${group.tone} style=${`d:path('${group.path}')`}></path>
			</svg>`;
	}
	// A light list row (this.partial) takes no part, so the icon keeps ?hidden.
	groupLabelRow(group) {
		const x = Number(group.labelX) || 0;
		const y = Number(group.labelY) || 0;
		return this.partial`
			<span class="org-chart-group-label" data-direction="row" data-align="center" data-gap="xs" data-tone=${group.tone} style=${`--org-label-x:${x}px;--org-label-y:${y}px`} ?data-leaving=${group.leaving === true} @transitionend=${this.handleGroupLeave}>
				<ui-icon ?hidden=${group.icon === ''} .state.name=${group.icon} .state.size=${'sm'} aria-hidden="true"></ui-icon>
				<span class="org-chart-group-name truncate">${group.label}</span>
			</span>`;
	}
	handleGroupLeave(domEvent, item) {
		if (domEvent.target === domEvent.currentTarget && item?.leaving === true) {
			this.dropLeaving('groupRows', String(item.id));
		}
	}
	labelRow(edge) {
		const x = Number(edge.labelX) || 0;
		const y = Number(edge.labelY) || 0;
		return this.partial`
			<span class="org-chart-label" style=${`--org-label-x:${x}px;--org-label-y:${y}px`} ?data-leaving=${edge.leaving === true} @transitionend=${this.handleLabelLeave}>${edge.label}</span>`;
	}
	legendPart() {
		if (!this.state.showLegend) {
			return '';
		}
		return this.htmlElement`<ui-legend .state.items=${this.state.legendItems}></ui-legend>`;
	}
	render() {
		this.html`
			<div class="org-chart" data-direction="column" data-gap="sm" @keydown=${this.handleEscape} @org-node:select=${this.handleNodeSelect} @org-node:toggle=${this.handleNodeToggle} @org-node:ready=${this.handleNodeReady} @org-node:leave=${this.handleNodeLeave} @org-node:action=${this.handleNodeAction}>
				<ui-button class="org-chart-clear" ?data-shown=${this.focusShown} .state.variant=${'outline'} .state.size=${'xs'} .state.text=${'Show all'} @button:click=${this.handleClearFocus}></ui-button>
				<ui-button class="org-chart-reset" ?data-shown=${this.movedShown} .state.variant=${'outline'} .state.size=${'xs'} .state.text=${'Reset layout'} @button:click=${this.handleResetMoved}></ui-button>
				<ui-scroll-area #scroll .state.orientation=${'both'} .state.grabPan=${true} .state.scrollChain=${true} .state.maxHeight=${'40rem'}>
					<div #plane class="org-chart-plane" data-direction="row" data-align="start">
						<div #stage class="org-chart-stage" data-flex="none" role=${this.planeRole} aria=${this.stageAria} style=${this.stageStyle} ?data-dragging=${this.dragging} @keydown=${this.handleKey}>
							<svg class="org-chart-edges" viewBox=${this.planeView} aria-hidden="true">
								<defs>
									<marker id="org-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
										<path d="M0 0 L8 4 L0 8 Z" fill="context-stroke"></path>
									</marker>
								</defs>
								<g class="org-chart-group-layer">${this.list('groupRows', this.groupShapeRow)}</g>
								<g class="org-chart-edge-layer">${this.list('edgeRows', this.edgeRow)}</g>
							</svg>
							${this.list('paintRows', UIOrgNode, {
								rowState: this.rowState,
							})}
							<div class="org-chart-labels" aria-hidden="true">
								<div class="org-chart-group-labels">${this.list('groupRows', this.groupLabelRow)}</div>
								<div class="org-chart-edge-labels" #edge_labels>${this.list('labelRows', this.labelRow)}</div>
							</div>
						</div>
					</div>
				</ui-scroll-area>
				${this.legendPart}
			</div>
		`;
	}
}
customElements.define('ui-org-chart', UIOrgChart);
