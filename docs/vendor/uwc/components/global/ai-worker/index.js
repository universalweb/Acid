/**
 * <i0-component name="ai-worker" tag="ui-ai-worker" version="3.16.3">
 *
 * NAME: ai-worker
 * TAG: ui-ai-worker
 * VERSION: 3.16.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One AI worker as a card that opens in place. A strip on top has the
 * status cell, then open session, pin and lock. The body has the face
 * and heading, a short hash that reads smaller and duller than the
 * caption, the runtime row (the provider logo or name, the running
 * model, an effort gauge and a cost icon), the live activity or the
 * last error with the time of the last event under it, the context bar,
 * the counters, any internal subagents, and the record tags as small
 * chips. The project line (the repository and the branch) follows the
 * body. The footer strip starts with the device the worker runs on, its
 * type icon and its name cut with an ellipsis, and ends with a toolbar
 * that halts a running turn or deletes the worker. With no device and
 * neither action, the strip is left out and the project line stays
 * under the body. A row with nothing to show is not rendered. A press
 * on the card morphs it open onto the full breakdown, a window the user
 * moves by its head and resizes from its edges. Every part can be
 * hidden through show. The card paints state and never calls the worker
 * service.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-worker .state.id=${'nx-1dd30c61'} .state.agent=${'coder'} .state.provider=${'claude'} .state.model=${'sonnet'} .state.effort=${'high'} .state.phase=${'working'} .state.activity=${'Editing index.js'} .state.contextTokens=${182000} .state.contextWindow=${500000} .state.costUsd=${0.42}></ui-ai-worker>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiWorker } from './index.js';
 *   const host = new UIAiWorker({ id: 'nx-1dd30c61', agent: 'coder', phase: 'working' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-worker:maximize { maximized }
 * ai-worker:open { id:string }
 * ai-worker:pin { id:string, pinned }
 * ai-worker:lock { id:string, locked }
 * ai-worker:cancel { id:string }
 * ai-worker:dispose { id:string }
 * ai-worker:activity-action { id:string, value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-effort-slider
 * ui-ai-worker-list
 * ui-metro
 * ui-metro-tile
 * ui-ai-record-card
 * ui-agent-icon
 * ui-progress-bar
 * ui-popover
 * ui-floating-panel
 * ui-meter-group
 * ui-toolbar
 * ui-region-bar
 * ui-status-cell
 * ui-hourglass
 * ui-table
 * ui-surface-edge
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/agent-icon/index.js';
import 'uwc/file-edits/index.js';
import 'uwc/detail-list/index.js';
import 'uwc/floating-panel/index.js';
import 'uwc/hourglass/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/icon-tag/index.js';
import 'uwc/icon/index.js';
import 'uwc/meter-group/index.js';
import 'uwc/popover/index.js';
import 'uwc/progress/index.js';
import 'uwc/region-bar/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/status-cell/index.js';
import 'uwc/surface-edge/index.js';
import 'uwc/table/index.js';
import 'uwc/text/index.js';
import 'uwc/time-ago/index.js';
import 'uwc/toolbar/index.js';
import {
	componentHTML,
	componentPartial,
	composeAria,
} from 'uwc';
import {
	EFFORT_KEYS,
	effortKey,
	effortLevel,
	effortRank,
} from 'uwc/ai-effort-slider/efforts.js';
import { AiRecordCard, pushDetail } from 'uwc/ai-record-card/index.js';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { formatCompactNumber, formatCost, formatMeasure } from 'uwc/core/format/number.js';
import {
	blank,
	isFilled,
	lastSegment,
	mergeWords,
	textOf,
} from 'uwc/core/format/text.js';
import { formatLocaleSpan, formatLocaleStamp } from 'uwc/core/time/locale.js';
import { finiteOrNull, isArray, noValue } from 'uwc/core/utilities.js';
import { BRAND_PREFIX, resolveBrandIcon } from 'uwc/icon/brands.js';
import {
	DEVICE_WORDS,
	deviceIcon,
	deviceTypeWordKey,
	osWordKey,
} from 'uwc/icon/devices.js';
/*
 * The words the card paints that are not the record's own text: the open
 * control's tooltip, what comes before the last event's age, and the footer
 * device area's type and OS names. A subclass spreads these into its own.
 */
const AI_WORKER_WORDS = Object.freeze({
	...DEVICE_WORDS,
	open: 'Open session',
	'stamp-prefix': 'Last event',
});
/*
 * One row per worker activity phase: the tone of the edge and the status
 * cell, the ui-agent-icon status, the cell's glyph, words and motion, and the
 * tooltip. An unknown phase is neutral and idle, and the cell keeps its own
 * words. motion is a core animation class; working spins its loader instead,
 * and waiting runs a ui-hourglass in place of its icon.
 */
const PHASES = {
	working: {
		tone: 'success',
		status: 'busy',
		label: 'Working',
		icon: 'loader-circle',
		spin: true,
		hourglass: false,
		motion: '',
		description: 'A turn is running.',
	},
	waiting: {
		tone: 'warning',
		status: 'thinking',
		label: 'Waiting',
		icon: 'hourglass',
		spin: false,
		hourglass: true,
		motion: '',
		description: 'In a turn, waiting on the model or a tool.',
	},
	stalled: {
		tone: 'danger',
		status: 'warning',
		label: 'Stalled',
		icon: 'octagon-alert',
		spin: false,
		hourglass: false,
		motion: 'animation-pulse',
		description: 'In a turn with no event past the stall limit.',
	},
	'awaiting-mail': {
		tone: 'info',
		status: 'idle',
		label: 'Awaiting mail',
		icon: 'mail',
		spin: false,
		hourglass: false,
		motion: '',
		description: 'Between turns, with mail waiting to be read.',
	},
	idle: {
		tone: 'neutral',
		status: 'idle',
		label: 'Idle',
		icon: 'moon',
		spin: false,
		hourglass: false,
		motion: '',
		description: 'Between turns.',
	},
	dead: {
		tone: 'danger',
		status: 'dead',
		label: 'Dead',
		icon: 'skull',
		spin: false,
		hourglass: false,
		motion: '',
		description: 'Disposed, or its process has exited.',
	},
	unreachable: {
		tone: 'warning',
		status: 'error',
		label: 'Unreachable',
		icon: 'wifi-off',
		spin: false,
		hourglass: false,
		motion: '',
		description: 'The worker does not answer.',
	},
};
const UNKNOWN_PHASE = {
	tone: 'neutral',
	status: 'idle',
	label: '',
	icon: 'circle-help',
	spin: false,
	hourglass: false,
	motion: '',
	description: '',
};
// A turn is in flight: the activity line shows and halt is enabled.
const IN_FLIGHT = new Set([
	'working',
	'waiting',
	'stalled',
]);
/*
 * The effort gauge is the Lucide gauge drawn as two stacked paths, so the arc
 * and the needle take their own colours: the 240-degree arc, and the needle
 * from the hub at (12, 14). The needle sweeps 210 degrees of the arc, from the
 * lowest level at the far left to the highest at the far right.
 */
const GAUGE_ARC = 'M3.34 19a10 10 0 1 1 17.32 0';
const GAUGE_NEEDLE = 5.66;
const GAUGE_SWEEP = 210;
/**
 * The gauge needle at one angle.
 * @param {number} degrees - Needle angle from straight up, clockwise.
 * @returns {string} Path data in the 24 viewBox.
 */
function needlePath(degrees) {
	const radians = (degrees * Math.PI) / 180;
	const tipX = (12 + (GAUGE_NEEDLE * Math.sin(radians))).toFixed(2);
	const tipY = (14 - (GAUGE_NEEDLE * Math.cos(radians))).toFixed(2);
	return `M12 14L${tipX} ${tipY}`;
}
/*
 * The needle sweeps the effort ladder (efforts.js) from low to the top level.
 * The levels under low rest where low does, and a token the ladder does not
 * know stands the needle straight up.
 */
const LOW_RANK = effortRank('low');
const NEEDLE_STEPS = EFFORT_KEYS.length - 1 - LOW_RANK;
/**
 * The gauge needle for an effort token.
 * @param {*} effort - The effort token.
 * @returns {string} Path data in the 24 viewBox.
 */
function needleFor(effort) {
	const rank = effortRank(effort);
	if (rank < 0) {
		return needlePath(0);
	}
	const step = Math.max(rank, LOW_RANK) - LOW_RANK;
	return needlePath(((step / NEEDLE_STEPS) - 0.5) * GAUGE_SWEEP);
}
// The counters, in order. A null counter drops out; 0 stays.
const STAT_FIELDS = [
	{
		key: 'turns',
		icon: 'repeat',
		label: 'Turns',
	},
	{
		key: 'toolCalls',
		icon: 'wrench',
		label: 'Tool calls',
	},
	{
		key: 'filesTouched',
		icon: 'file-pen',
		label: 'Files touched',
	},
	{
		key: 'failures',
		icon: 'triangle-alert',
		label: 'Failures',
	},
	{
		key: 'pendingMail',
		icon: 'mail',
		label: 'Unread mail',
	},
	{
		key: 'queueDepth',
		icon: 'list-ordered',
		label: 'Queued turns',
	},
	{
		key: 'busyMs',
		icon: 'timer',
		label: 'Busy time',
	},
];
const STAT_KEYS = STAT_FIELDS.map(statKeyOf);
/*
 * The cap glyph for a kind of work, keyed by a word an activity uses: the
 * agent's tool names (Edit, Bash, Grep, WebFetch…) and the verbs hosts write.
 * The first word of the activity found here names its glyph.
 */
const ACTIVITY_ICONS = new Map([
	['edit', 'pencil'],
	['multiedit', 'pencil'],
	['editing', 'pencil'],
	['patching', 'pencil'],
	['updating', 'pencil'],
	['fixing', 'pencil'],
	['refactoring', 'pencil'],
	['write', 'file-plus'],
	['writing', 'file-plus'],
	['creating', 'file-plus'],
	['read', 'book-open'],
	['reading', 'book-open'],
	['opening', 'book-open'],
	['inspecting', 'book-open'],
	['grep', 'search'],
	['glob', 'search'],
	['searching', 'search'],
	['finding', 'search'],
	['scanning', 'search'],
	['bash', 'terminal'],
	['running', 'terminal'],
	['executing', 'terminal'],
	['building', 'terminal'],
	['installing', 'terminal'],
	['testing', 'flask-conical'],
	['webfetch', 'globe'],
	['websearch', 'globe'],
	['fetching', 'globe'],
	['browsing', 'globe'],
	['thinking', 'brain'],
	['reasoning', 'brain'],
	['analyzing', 'brain'],
	['todowrite', 'list-checks'],
	['planning', 'list-checks'],
	['reviewing', 'eye'],
	['waiting', 'hourglass'],
	['delegating', 'users'],
	['spawning', 'users'],
	['exploring', 'telescope'],
	['committing', 'git-commit-horizontal'],
]);
// No word names a kind of work.
const ACTIVITY_ICON = 'activity';
const ACTIVITY_LABEL = 'Working';
const ACTIVITY_WORD_BREAK = /[^A-Za-z]+/;
// The activity's first word, an optional colon after it (Bash: pnpm test), and the rest.
const ACTIVITY_LEAD = /^([A-Za-z]+)(:?)\s+(\S.*)$/;
const PATH_MARK = /[\\/]/;
// One token holding a slash: a path or a URL on its own.
const PATH_ONLY = /^\S*[\\/]\S*$/;
// A file name: index.js, README.md, .env.
const FILE_NAME = /^[\w.-]*\.[a-z0-9]{1,8}$/i;
const FIRST_TOKEN = /^\S+/;
// The programs a shell command opens with, so Running pnpm test drops Running.
const COMMAND_PROGRAMS = new Set([
	'bash',
	'brew',
	'bun',
	'cargo',
	'curl',
	'deno',
	'docker',
	'eslint',
	'gh',
	'git',
	'go',
	'i0',
	'jest',
	'make',
	'node',
	'npm',
	'npx',
	'pip',
	'pnpm',
	'pytest',
	'python',
	'python3',
	'rg',
	'sfw',
	'sh',
	'tsc',
	'vitest',
	'yarn',
	'zsh',
]);
// The first word in the activity that names a kind of work, as written. '' when none does.
function workWord(activity) {
	const words = textOf(activity).split(ACTIVITY_WORD_BREAK);
	const wordCount = words.length;
	for (let index = 0; index < wordCount; index += 1) {
		if (ACTIVITY_ICONS.has(words[index].toLowerCase())) {
			return words[index];
		}
	}
	return '';
}
// The glyph of the first word in the activity that names a kind of work.
function activityGlyph(activity) {
	const word = workWord(activity);
	return word ? ACTIVITY_ICONS.get(word.toLowerCase()) : ACTIVITY_ICON;
}
// A word that stands alone after a work word: a path or URL, a file name, or a shell program.
function isTargetWord(word) {
	return PATH_MARK.test(word) || FILE_NAME.test(word) || COMMAND_PROGRAMS.has(word.toLowerCase());
}
/*
 * The words after an activity's leading work word, when the word right after
 * it is a target the tag can show alone (Editing docs/menu/index.js, Running
 * pnpm test), or a colon ends the work word (Bash: ls -la). '' when the
 * activity reads as a sentence (Searching for anchorRect, Reading the
 * README.md), which keeps every word. The work word then lives in the cap's tooltip.
 */
function activityTarget(activity) {
	const lead = ACTIVITY_LEAD.exec(textOf(activity).trim());
	if (!lead || !ACTIVITY_ICONS.has(lead[1].toLowerCase())) {
		return '';
	}
	if (lead[2] === ':' || isTargetWord(FIRST_TOKEN.exec(lead[3])[0])) {
		return lead[3];
	}
	return '';
}
// The fields each derived list reads. A change to any of them rebuilds that list.
const ACTION_KEYS = [
	'phase',
	'disabled',
	'show',
];
const CONTEXT_KEYS = [
	'contextTokens',
	'contextWindow',
	'contextSource',
	'windowSource',
	'contextBreakdown',
];
const COST_KEYS = ['costBreakdown'];
const DETAIL_KEYS = [
	'id',
	'sessionId',
	'hash',
	'agent',
	'provider',
	'model',
	'contextModel',
	'effort',
	'phase',
	'createdAt',
	'lastEventAt',
	'cwd',
	'gitRoot',
	'gitRemote',
	'gitBranch',
	'gitHead',
];
const FILL_ARIA = {
	label: 'Context used',
};
function statKeyOf(field) {
	return field.key;
}
/**
 * One ledger row from a host breakdown part: an icon, the label, the value
 * text and a note.
 * @param {object} part - { id, label, icon, tone, note } plus its amount.
 * @param {string} value - The formatted amount.
 * @param {number} index - Position, the id when the part has none.
 * @returns {object} The ledger row.
 */
function ledgerItem(part, value, index) {
	return {
		id: textOf(part?.id) || `part-${index}`,
		icon: textOf(part?.icon) || 'dot',
		tone: textOf(part?.tone) || 'neutral',
		label: textOf(part?.label),
		value,
		note: textOf(part?.note),
	};
}
function hasNote(row) {
	return row.note !== '';
}
/**
 * A reading's source as its note. An estimate reads as ~; any other source is
 * its own word.
 * @param {*} source - restored, live, est, or a host word.
 * @returns {string} The note.
 */
function sourceNote(source) {
	const token = textOf(source).trim();
	return token === 'est' ? '~' : token;
}
/**
 * The columns of a breakdown table: the part with its icon in the same cell,
 * the amount, and a note column only when a row has a note.
 * @param {string} amountLabel - The amount column's header.
 * @param {Array<object>} rows - The ledger rows.
 * @returns {Array<object>} ui-table columns.
 */
function ledgerColumns(amountLabel, rows) {
	const columns = [
		{
			key: 'label',
			label: 'Part',
			iconKey: 'icon',
			iconToneKey: 'tone',
		},
		{
			key: 'value',
			label: amountLabel,
			align: 'end',
		},
	];
	if (rows.some(hasNote)) {
		columns.push({
			key: 'note',
			label: 'Note',
		});
	}
	return columns;
}
function actionHidden(action) {
	return action.hidden === true;
}
/*
 * One AI worker as a card that opens in place. A strip on top has the status
 * cell, then open, pin and lock; the body has the identity, the runtime
 * (provider, model, effort and cost), the activity, the context bar, the
 * counters, the subagents and the project line; a toolbar at the bottom halts
 * a running turn or deletes the worker, and is left out when neither shows.
 * The card itself morphs open onto the
 * full breakdown. Every part a host may not want reads show[key] !== false.
 */
export class UIAiWorker extends AiRecordCard {
	static url = import.meta.url;
	static styles = {
		aiWorker: './index.css',
	};
	/*
	 * On a Metro tile the card takes a large tile, or a wide one. Its own
	 * controls take the presses, so the tile draws no press around it; it
	 * covers the tile edge to edge, and the tile is its frame.
	 */
	static metroTile = {
		size: 'large',
		sizes: [
			'wide',
			'large',
		],
		pressable: false,
		bleed: true,
		contentState: {
			frame: false,
		},
	};
	// The words the card paints that a host or a subclass may rename. A host replaces any through words.
	static defaultWords = AI_WORKER_WORDS;
	static state = {
		// A ui-icon name that pins the face. Empty lets the id pick it.
		icon: '',
		// Agent class (coder, advisor, curator…). Display text only.
		agent: '',
		// The recorded provider token (grok, claude, lmstudio). Its logo when one is known, else its text.
		provider: '',
		// A ui-icon name for the provider. Empty looks the provider up in the brand icons.
		providerIcon: '',
		// The requested model: an alias such as latest or sonnet, or a resolved id.
		model: '',
		// The model the provider reports running (grok-4.7). Shown in place of model.
		contextModel: '',
		// low · medium · high · xhigh · max · ultra · ultra-code · i0Ultra. Open string.
		effort: '',
		// Host words per effort key, shown under the level in the gauge tooltip.
		effortDescriptions: {},
		// working | waiting | stalled | awaiting-mail | idle | dead | unreachable. Open string.
		phase: '',
		// What the in-flight turn is doing now. One line. A work word before a path, a file or a command moves to the cap's tooltip.
		activity: '',
		// A Lucide name for the activity's cap. Empty reads the kind of work off the activity.
		activityIcon: '',
		// Press and hold on the activity's cap, in ms or true, while the activity names a target. 0 keeps it passive.
		activityHold: 0,
		lastError: '',
		// The files the session changed: { path, action, added, removed }. The open card lists them.
		changedFiles: [],
		// 0..1, or null. null derives it from contextTokens / contextWindow.
		contextPct: null,
		contextTokens: null,
		contextWindow: null,
		// Where the two readings came from (restored, live, est). Notes in the breakdown; est reads as ~.
		contextSource: '',
		windowSource: '',
		// Parts of the window: { id, label, tokens, note, icon, tone }.
		contextBreakdown: [],
		// US dollars, or null when unknown. 0 is shown.
		costUsd: null,
		// stated (the provider reported it) or summed (added up from usage).
		costSource: '',
		// Parts of the cost: { id, label, amount, note, icon }.
		costBreakdown: [],
		// Counters: a number, or null when unknown. 0 is shown.
		turns: null,
		toolCalls: null,
		filesTouched: null,
		failures: null,
		pendingMail: null,
		queueDepth: null,
		busyMs: null,
		// Epoch ms. 0 hides the stamp.
		lastEventAt: 0,
		createdAt: 0,
		cwd: '',
		gitRoot: '',
		gitRemote: '',
		gitBranch: '',
		gitHead: '',
		// Provider-internal subagents: { toolCallId, label, title }.
		subagents: [],
		pinned: false,
		// The worker is locked. The host owns it, as it owns pinned.
		locked: false,
		// A short content hash. Smaller and duller than the caption. Blank hides it.
		hash: '',
		// The provider's own session id, the one its CLI resumes. The open card lists it under the worker id. Blank hides it.
		sessionId: '',
		/*
		 * The machine the worker runs on: { kind, name, os }. The card's footer
		 * starts with its type icon and its name, cut with an ellipsis when it is
		 * long (its tooltip holds all of it). null shows nothing. kind is a device
		 * type (laptop, server, router…) and os an operating system, each read
		 * through icon/devices.js; an unknown one shows the generic glyph.
		 */
		device: null,
		// The host's words over defaultWords, by key: type-<id>, os-<id>, type-unknown, os-unknown.
		words: {},
		// Parts to hide: { cost: false, … }. Any key not false shows.
		show: {},
		/*
		 * False takes the card's controls out of the Tab order (tab index -1) and
		 * leaves them to the pointer. A Metro tile sets it, so only the tile that
		 * holds the hub's Tab stop has its card's controls in the order.
		 */
		tabStop: true,
		// Derived by the sync methods; not host input.
		stats: [],
		counts: [],
		actions: [],
		contextRows: [],
		contextColumns: [],
		contextMeters: [],
		costRows: [],
		costColumns: [],
		details: [],
		gitDetails: [],
		fillAria: FILL_ARIA,
		// The cost popover's table and the context panel's table, each built as its surface first opens and kept after. Not host input.
		costBuilt: false,
		contextBuilt: false,
	};
	// The card's own events (ai-worker:maximize) take this tag's name.
	eventPrefix() {
		return 'ai-worker';
	}
	onConnect() {
		super.onConnect();
		this.observe(STAT_KEYS, this.syncStats);
		this.observe(ACTION_KEYS, this.syncActions);
		this.observe(CONTEXT_KEYS, this.syncContext);
		this.observe(COST_KEYS, this.syncCost);
		this.observe(DETAIL_KEYS, this.syncDetails);
		this.syncStats();
		this.syncActions();
		this.syncContext();
		this.syncCost();
		this.syncDetails();
	}
	// The face counters (compact) and the expanded counts (exact).
	syncStats() {
		const stats = [];
		const counts = [];
		const fieldCount = STAT_FIELDS.length;
		for (let index = 0; index < fieldCount; index += 1) {
			const field = STAT_FIELDS[index];
			const value = finiteOrNull(this.state[field.key]);
			if (value !== null) {
				const busy = field.key === 'busyMs';
				stats.push({
					key: field.key,
					icon: field.icon,
					label: field.label,
					text: busy ? formatLocaleSpan(value, 'hours') : formatCompactNumber(value),
				});
				counts.push({
					label: field.label,
					value: busy ? formatLocaleSpan(value, 'hours') : formatMeasure(value),
					mono: true,
				});
			}
		}
		this.state.stats = stats;
		this.state.counts = counts;
	}
	// The bottom toolbar. Halt shows only while a turn is in flight; both turn the danger colour on hover.
	syncActions() {
		const disabled = this.state.disabled === true;
		this.state.actions = [
			{
				id: 'halt',
				icon: 'circle-stop',
				tooltip: 'Halt turn',
				size: 'xs',
				hoverTone: 'danger',
				disabled,
				hidden: this.shown('halt') === false || this.inFlight() === false,
			},
			{
				id: 'delete',
				icon: 'trash-2',
				tooltip: 'Delete worker',
				size: 'xs',
				hoverTone: 'danger',
				disabled,
				hidden: this.shown('delete') === false,
			},
		];
	}
	// The context ledger: occupancy and window, the host's parts, then what is free.
	syncContext() {
		const rows = [];
		const meters = [];
		const tokens = finiteOrNull(this.state.contextTokens);
		const capacity = finiteOrNull(this.state.contextWindow);
		if (tokens !== null) {
			rows.push(ledgerItem({
				id: 'occupancy',
				icon: 'memory-stick',
				label: 'Occupancy',
				note: sourceNote(this.state.contextSource),
			}, formatCompactNumber(tokens), 0));
		}
		if (capacity !== null) {
			rows.push(ledgerItem({
				id: 'window',
				icon: 'app-window',
				label: 'Window',
				note: sourceNote(this.state.windowSource),
			}, formatCompactNumber(capacity), 1));
		}
		const parts = isArray(this.state.contextBreakdown) ? this.state.contextBreakdown : [];
		const partCount = parts.length;
		for (let index = 0; index < partCount; index += 1) {
			const part = parts[index];
			const partTokens = finiteOrNull(part?.tokens);
			const row = ledgerItem(part, partTokens === null ? '' : formatCompactNumber(partTokens), index);
			rows.push(row);
			if (partTokens !== null) {
				meters.push({
					id: row.id,
					label: row.label,
					value: partTokens,
					icon: textOf(part?.icon),
					tone: row.tone,
					tooltip: `${row.label} · ${row.value}`,
				});
			}
		}
		if (tokens !== null && capacity !== null) {
			rows.push(ledgerItem({
				id: 'free',
				icon: 'inbox',
				label: 'Free',
			}, formatCompactNumber(Math.max(0, capacity - tokens)), partCount + 2));
		}
		this.state.contextRows = rows;
		this.state.contextColumns = ledgerColumns('Tokens', rows);
		this.state.contextMeters = meters;
	}
	syncCost() {
		const parts = isArray(this.state.costBreakdown) ? this.state.costBreakdown : [];
		const rows = [];
		const partCount = parts.length;
		for (let index = 0; index < partCount; index += 1) {
			rows.push(ledgerItem(parts[index], formatCost(finiteOrNull(parts[index]?.amount)), index));
		}
		this.state.costRows = rows;
		this.state.costColumns = ledgerColumns('Amount', rows);
	}
	// The expanded surface: the runtime facts and the project's git facts.
	syncDetails() {
		const rows = [];
		pushDetail(rows, 'Worker', textOf(this.state.id).trim(), true, true);
		pushDetail(rows, 'Provider session', textOf(this.state.sessionId).trim(), true, true);
		pushDetail(rows, 'Hash', this.hashText(), true);
		pushDetail(rows, 'Agent', textOf(this.state.agent).trim());
		pushDetail(rows, 'Provider', textOf(this.state.provider).trim());
		const running = this.runningModel();
		pushDetail(rows, 'Model', running, true);
		const requested = textOf(this.state.model).trim();
		if (requested !== running) {
			pushDetail(rows, 'Requested', requested, true);
		}
		pushDetail(rows, 'Effort', this.effortLabel());
		pushDetail(rows, 'Phase', this.phaseLabel());
		pushDetail(rows, 'Started', formatLocaleStamp(this.state.createdAt));
		pushDetail(rows, 'Last event', formatLocaleStamp(this.state.lastEventAt));
		this.state.details = rows;
		const git = [];
		pushDetail(git, 'Directory', textOf(this.state.cwd).trim(), true, true);
		pushDetail(git, 'Git root', textOf(this.state.gitRoot).trim(), true);
		pushDetail(git, 'Remote', textOf(this.state.gitRemote).trim(), true);
		pushDetail(git, 'Branch', textOf(this.state.gitBranch).trim(), true);
		pushDetail(git, 'HEAD', textOf(this.state.gitHead).trim(), true);
		this.state.gitDetails = git;
	}
	/**
	 * Whether a part shows. show[key] false hides it; anything else shows it.
	 * @param {string} key - status, open, pin, lock, hash, tags, provider, model, effort, cost, context, stats, subagents, project, branch, stamp, device, halt or delete.
	 * @returns {boolean} Whether the part shows.
	 */
	shown(key) {
		return this.state.show?.[key] !== false;
	}
	isEmpty() {
		return blank(this.state.id);
	}
	// ── Status strip ────────────────────────────────────────────────────────
	phaseView() {
		return PHASES[this.state.phase] ?? UNKNOWN_PHASE;
	}
	phaseTone() {
		return this.phaseView().tone;
	}
	phaseStatus() {
		return this.phaseView().status;
	}
	phaseLabel() {
		return this.phaseView().label || textOf(this.state.phase);
	}
	phaseIcon() {
		return this.phaseView().icon;
	}
	phaseSpins() {
		return this.phaseView().spin;
	}
	phaseMotion() {
		return this.phaseView().motion;
	}
	phaseTooltip() {
		return this.phaseView().description || this.phaseLabel();
	}
	// Waiting runs a ui-hourglass; every other phase shows its icon.
	phaseGlyphHidden() {
		return this.phaseView().hourglass === true;
	}
	hourglassHidden() {
		return this.phaseView().hourglass !== true;
	}
	phaseHidden() {
		return blank(this.state.phase);
	}
	statusHidden() {
		return this.phaseHidden() || this.shown('status') === false;
	}
	openHidden() {
		return this.shown('open') === false;
	}
	openLabel() {
		return this.word('open');
	}
	// The tab index every control on the closed card takes.
	controlTabIndex() {
		return this.state.tabStop === false ? -1 : 0;
	}
	pinHidden() {
		return this.shown('pin') === false;
	}
	lockHidden() {
		return this.shown('lock') === false;
	}
	stripHidden() {
		return this.statusHidden() && this.openHidden() && this.pinHidden() && this.lockHidden();
	}
	pinLabel() {
		return this.state.pinned === true ? 'Unpin' : 'Pin';
	}
	pinPressed() {
		return this.state.pinned === true;
	}
	// The glyph shows the state, as the lock's does: a pin, or a crossed-out pin.
	pinIcon() {
		return this.state.pinned === true ? 'pin' : 'pin-off';
	}
	lockLabel() {
		return this.state.locked === true ? 'Unlock' : 'Lock';
	}
	lockIcon() {
		return this.state.locked === true ? 'lock' : 'lock-open';
	}
	lockPressed() {
		return this.state.locked === true;
	}
	inFlight() {
		return IN_FLIGHT.has(this.state.phase);
	}
	// ── Identity ────────────────────────────────────────────────────────────
	headingText() {
		if (blank(this.state.heading) === false) {
			return textOf(this.state.heading);
		}
		if (blank(this.state.agent) === false) {
			return textOf(this.state.agent);
		}
		return textOf(this.state.id);
	}
	// The face's pinned ui-icon name. Empty lets the id pick it. A subclass draws its own glyph.
	faceIcon() {
		return this.state.icon;
	}
	// The line under the heading: the agent class. A subclass names its own.
	subtitleText() {
		return textOf(this.state.agent);
	}
	// The subtitle, unless the heading already reads it.
	agentHidden() {
		return blank(this.subtitleText()) || this.headingText() === this.subtitleText();
	}
	hashText() {
		return textOf(this.state.hash).trim();
	}
	hashHidden() {
		return this.hashText() === '' || this.shown('hash') === false;
	}
	tagCount() {
		const tags = this.state.tags;
		if (isArray(tags)) {
			return tags.length;
		}
		return 0;
	}
	tagsHidden() {
		return this.tagCount() === 0 || this.shown('tags') === false;
	}
	/*
	 * The expanded head is the strip again: the phase is the bar's start cell,
	 * from the start edge to the rule and clipped by the corner, and Open is a
	 * header action inside the window controls. The identity under the head
	 * names the worker, so the bar draws no heading.
	 */
	headHeading() {
		return '';
	}
	/*
	 * The strip's phase cell again, so show.status hides both. It keeps a literal
	 * of its own: htmlElement holds one root per literal, and both bars show at once.
	 */
	headCell() {
		return this.htmlElement`
			<ui-status-cell slot="cell" class="ai-worker-status" data-role="status" .state.value=${this.phaseLabel} .state.tone=${this.phaseTone} .state.variant=${'fill'} tooltip=${this.phaseTooltip} ?hidden=${this.statusHidden}>
				<ui-icon slot="icon" class=${this.phaseMotion} .state.name=${this.phaseIcon} .state.spin=${this.phaseSpins} .state.size=${'xs'} ?hidden=${this.phaseGlyphHidden}></ui-icon>
				<ui-hourglass slot="icon" .state.size=${'xs'} ?hidden=${this.hourglassHidden}></ui-hourglass>
			</ui-status-cell>
		`;
	}
	headEnd() {
		return this.htmlElement`<ui-icon-button slot="end" data-action="open" .state.icon=${'square-arrow-out-up-right'} .state.tooltip=${this.openLabel} .state.size=${'sm'} .state.disabled=${this.state.disabled} ?hidden=${this.openHidden} @icon-button:click=${this.handleOpen}></ui-icon-button>`;
	}
	// The dialog name is the painted heading.
	dialogAria() {
		return composeAria({
			label: this.headingText() || undefined,
		}, this.state.aria, null);
	}
	// ── Runtime: provider, model, effort, cost ──────────────────────────────
	providerText() {
		return textOf(this.state.provider).trim();
	}
	// The pinned providerIcon, else the provider's brand logo, else '' for text.
	providerIconName() {
		const pinned = textOf(this.state.providerIcon).trim();
		if (pinned) {
			return pinned;
		}
		const slug = resolveBrandIcon(this.providerText().toLowerCase());
		return slug ? `${BRAND_PREFIX}${slug}` : '';
	}
	providerHidden() {
		return this.providerText() === '' || this.shown('provider') === false;
	}
	providerLogoHidden() {
		return this.providerIconName() === '';
	}
	providerTextHidden() {
		return this.providerIconName() !== '';
	}
	providerTooltip() {
		return `Provider · ${this.providerText()}`;
	}
	// The model the provider reports running, else the requested one.
	runningModel() {
		return textOf(this.state.contextModel).trim() || textOf(this.state.model).trim();
	}
	// The running model in full, then the requested alias when it differs.
	modelTooltip() {
		const running = this.runningModel();
		const requested = textOf(this.state.model).trim();
		if (requested && requested !== running) {
			return `Model · ${running} · requested ${requested}`;
		}
		return `Model · ${running}`;
	}
	modelHidden() {
		return this.runningModel() === '' || this.shown('model') === false;
	}
	// The ladder's level for the effort: an unknown token is its own label, with no colour.
	effortRung() {
		return effortLevel(this.state.effort);
	}
	effortLabel() {
		return this.effortRung()?.label ?? '';
	}
	// The host's words for this level win over the ladder's.
	effortDescription() {
		const key = effortKey(this.state.effort) || textOf(this.state.effort).trim();
		const own = textOf(this.state.effortDescriptions?.[key]).trim();
		return own || (this.effortRung()?.description ?? '');
	}
	effortNeedle() {
		return needleFor(this.state.effort);
	}
	// The i0 Ultra glow keys on this; an unknown token has none.
	effortKeyAttr() {
		return effortKey(this.state.effort);
	}
	// The arc takes the level's ladder colour; an unknown one stays muted.
	effortStyle() {
		const color = this.effortRung()?.color ?? '';
		return color ? `--effort-arc:${color}` : '';
	}
	effortName() {
		return `Effort: ${this.effortLabel()}`;
	}
	effortHidden() {
		return blank(this.state.effort) || this.shown('effort') === false;
	}
	// Rich tooltip: the level as the title, what it does underneath.
	effortTooltip() {
		const description = this.effortDescription();
		return this.partial`<div data-direction="column" data-gap="2xs" style="max-inline-size: 16rem">
			<strong>Effort · ${this.effortLabel()}</strong>
			<span ?hidden=${description === ''}>${description}</span>
		</div>`;
	}
	costTotal() {
		return formatCost(finiteOrNull(this.state.costUsd));
	}
	costStated() {
		return this.state.costSource === 'stated';
	}
	costTooltip() {
		const total = this.costTotal();
		if (total === '') {
			return 'Cost breakdown';
		}
		return this.costStated() ? `Cost ${total}` : `Estimated cost ${total}`;
	}
	costSourceLabel() {
		return this.costStated() ? 'Reported by the provider' : 'Estimated from usage';
	}
	costTotalHidden() {
		return this.costTotal() === '';
	}
	costRowsHidden() {
		return this.state.costRows.length === 0;
	}
	costHidden() {
		return (this.costTotalHidden() && this.costRowsHidden()) || this.shown('cost') === false;
	}
	runtimeHidden() {
		return this.providerHidden() && this.modelHidden() && this.effortHidden() && this.costHidden();
	}
	// ── Activity ────────────────────────────────────────────────────────────
	errorHidden() {
		return blank(this.state.lastError);
	}
	// The error line takes the activity line's place.
	activityHidden() {
		if (this.errorHidden() === false || this.inFlight() === false) {
			return true;
		}
		return blank(this.state.activity);
	}
	// The pinned activityIcon, else the glyph for the kind of work the activity names.
	activityIconName() {
		const pinned = textOf(this.state.activityIcon).trim();
		if (pinned) {
			return pinned;
		}
		return activityGlyph(this.state.activity);
	}
	// What the cap's glyph stands for: the activity's work word. A pinned glyph with no work word has none.
	activityLabel() {
		const word = workWord(this.state.activity);
		if (word) {
			return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
		}
		return blank(this.state.activityIcon) ? ACTIVITY_LABEL : '';
	}
	// The target alone when one follows the work word, else every word.
	activityText() {
		return activityTarget(this.state.activity) || textOf(this.state.activity);
	}
	// A path on its own loses its start, so its last folders and file name stay in view.
	activityCut() {
		return PATH_ONLY.test(activityTarget(this.state.activity)) ? 'start' : 'end';
	}
	// Only an activity that names a target has something to act on.
	activityHoldValue() {
		if (blank(activityTarget(this.state.activity))) {
			return 0;
		}
		return this.state.activityHold;
	}
	changedFilesHidden() {
		return !isArray(this.state.changedFiles) || this.state.changedFiles.length === 0;
	}
	// ── Context ─────────────────────────────────────────────────────────────
	// contextPct, else tokens over the window; null when neither is known.
	contextRatio() {
		const ratio = finiteOrNull(this.state.contextPct);
		if (ratio !== null) {
			return Math.min(1, Math.max(0, ratio));
		}
		const tokens = finiteOrNull(this.state.contextTokens);
		const capacity = finiteOrNull(this.state.contextWindow);
		if (tokens !== null && capacity) {
			return Math.min(1, Math.max(0, tokens / capacity));
		}
		return null;
	}
	contextPercent() {
		return (this.contextRatio() ?? 0) * 100;
	}
	contextHidden() {
		return this.contextRatio() === null || this.shown('context') === false;
	}
	// used / window in compact form; the percent is the bar's tooltip.
	contextAmount() {
		const used = formatCompactNumber(finiteOrNull(this.state.contextTokens));
		const capacity = formatCompactNumber(finiteOrNull(this.state.contextWindow));
		if (used && capacity) {
			return `${used} / ${capacity}`;
		}
		return used;
	}
	contextCapacity() {
		return finiteOrNull(this.state.contextWindow) ?? 100;
	}
	metersHidden() {
		return this.state.contextMeters.length === 0;
	}
	contextRowsHidden() {
		return this.state.contextRows.length === 0;
	}
	// ── Counters and subagents ──────────────────────────────────────────────
	statsHidden() {
		return this.state.stats.length === 0 || this.shown('stats') === false;
	}
	countsHidden() {
		return this.state.counts.length === 0;
	}
	factKey(item) {
		return item.key;
	}
	// One icon, label, and value. componentPartial, not componentHTML: tooltip= is a behavior.
	factCell(item) {
		return componentPartial`<li class="ai-worker-fact" data-direction="row" data-align="center" data-gap="xs" data-key=${item.key} tooltip=${item.label}><ui-icon data-shrink="0" .state.name=${item.icon} .state.size=${'sm'}></ui-icon><span class="visually-hidden">${item.label}</span><span class="ai-worker-fact-value">${item.text}</span></li>`;
	}
	subagentCount() {
		return isArray(this.state.subagents) ? this.state.subagents.length : 0;
	}
	subagentsListHidden() {
		return this.subagentCount() === 0;
	}
	subagentsHidden() {
		return this.subagentsListHidden() || this.shown('subagents') === false;
	}
	subagentsLabel() {
		const count = this.subagentCount();
		return count === 1 ? '1 subagent' : `${count} subagents`;
	}
	subagentKey(item, index) {
		return textOf(item?.toolCallId) || index;
	}
	subagentName(item) {
		return textOf(item?.label) || textOf(item?.title);
	}
	subagentFace(item) {
		return componentHTML`<ui-agent-icon .state.agentId=${textOf(item?.toolCallId)} .state.status=${'busy'} .state.tintBorder=${true} .state.size=${'xs'} .state.tooltip=${this.subagentName(item)}></ui-agent-icon>`;
	}
	subagentRow(item) {
		return componentHTML`<li class="ai-worker-subagent" data-direction="row" data-align="center" data-gap="sm"><ui-agent-icon data-shrink="0" .state.agentId=${textOf(item?.toolCallId)} .state.status=${'busy'} .state.tintBorder=${true} .state.size=${'xs'}></ui-agent-icon><span>${this.subagentName(item)}</span></li>`;
	}
	// ── Project line ────────────────────────────────────────────────────────
	// The repository folder, else the working directory's.
	projectName() {
		return lastSegment(this.state.gitRoot) || lastSegment(this.state.cwd);
	}
	projectHidden() {
		return this.projectName() === '' || this.shown('project') === false;
	}
	// Rich tooltip: the project, then the directory and the git facts.
	projectTooltip() {
		return this.partial`<div data-direction="column" data-gap="xs" style="min-inline-size: 16rem">
			<strong>${this.projectName()}</strong>
			<ui-detail-list .state.items=${this.state.gitDetails}></ui-detail-list>
		</div>`;
	}
	branchHidden() {
		return blank(this.state.gitBranch) || this.shown('branch') === false;
	}
	// The branch in full: the line cuts a long one.
	branchTooltip() {
		return `Git branch · ${textOf(this.state.gitBranch).trim()}`;
	}
	// The words before the stamp's age.
	stampPrefix() {
		return this.word('stamp-prefix');
	}
	// The stamp says how long ago the last event was and keeps those words current; its tooltip is the exact time, and Details lists when the worker started.
	stampHidden() {
		return formatLocaleStamp(this.state.lastEventAt) === '' || this.shown('stamp') === false;
	}
	// The project row is the project and the branch; the stamp sits under the activity.
	whereHidden() {
		return this.projectHidden() && this.branchHidden();
	}
	// What the worker is doing now: the activity or the last error, and when it last moved.
	nowHidden() {
		return this.activityHidden() && this.errorHidden() && this.stampHidden();
	}
	// The project line stays under the body. An empty one is not in the tree.
	projectLine() {
		if (this.whereHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-worker-where" data-direction="row" data-align="center" data-gap="sm">
				<span class="ai-worker-project" data-direction="row" data-align="center" data-gap="xs" tooltip=${this.projectTooltip} ?hidden=${this.projectHidden}>
					<ui-icon data-shrink="0" .state.name=${'folder'} .state.size=${'sm'}></ui-icon>
					<span class="ai-worker-project-name truncate">${this.projectName}</span>
				</span>
				<span class="ai-worker-branch" data-direction="row" data-align="center" data-gap="xs" tooltip=${this.branchTooltip} tooltipVerbatim ?hidden=${this.branchHidden}>
					<ui-icon data-shrink="0" .state.name=${'git-branch'} .state.size=${'sm'}></ui-icon>
					<span class="ai-worker-branch-name truncate">${this.state.gitBranch}</span>
				</span>
			</div>
		`;
	}
	// ── Footer: the device, then halt and delete ────────────────────────────
	deviceKind() {
		return this.state.device?.kind;
	}
	word(key) {
		return mergeWords(this.constructor.defaultWords, this.state.words)[key];
	}
	// Words for the device's type: Laptop, Router…
	deviceTypeLabel() {
		return this.word(deviceTypeWordKey(this.deviceKind()));
	}
	deviceOsLabel() {
		const osValue = this.state.device?.os;
		if (blank(osValue)) {
			return '';
		}
		return this.word(osWordKey(osValue));
	}
	deviceName() {
		return textOf(this.state.device?.name).trim();
	}
	deviceIconName() {
		return deviceIcon(this.deviceKind());
	}
	// The name in full, then the type and the OS: the area cuts a long name.
	deviceTooltip() {
		return [
			this.deviceName(),
			this.deviceTypeLabel(),
			this.deviceOsLabel(),
		].filter(isFilled).join(' · ');
	}
	deviceHidden() {
		return noValue(this.state.device) || this.shown('device') === false;
	}
	// No device: the area is not rendered.
	deviceArea() {
		if (this.deviceHidden()) {
			return '';
		}
		return this.htmlElement`
			<span slot="start" class="ai-worker-device" data-role="device" data-direction="row" data-align="center" data-gap="xs" tooltip=${this.deviceTooltip} tooltipVerbatim>
				<ui-icon data-shrink="0" .state.name=${this.deviceIconName} .state.size=${'sm'}></ui-icon>
				<span class="visually-hidden">${this.deviceTypeLabel}</span>
				<span class="ai-worker-device-name truncate">${this.deviceName}</span>
			</span>
		`;
	}
	// Halt leaves between turns, so the bar goes when no action is left.
	toolbarHidden() {
		return this.state.actions.every(actionHidden);
	}
	// No halt and no delete: the bar is not rendered, so it spends no space.
	workerToolbar() {
		if (this.toolbarHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-toolbar slot="end" class="ai-worker-toolbar" .state.items=${this.state.actions} .state.tabIndex=${this.controlTabIndex} @click=${stopEvent} @icon-button:click=${this.handleAction}></ui-toolbar>
		`;
	}
	footHidden() {
		return this.deviceHidden() && this.toolbarHidden();
	}
	/*
	 * The card's last strip: the device on the start side, the actions on the
	 * end side. With neither it is not in the tree, and the project line stays
	 * under the body.
	 */
	workerFoot() {
		if (this.footHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-region-bar class="ai-worker-foot">${this.deviceArea}${this.workerToolbar}</ui-region-bar>
		`;
	}
	gitHidden() {
		return this.state.gitDetails.length === 0;
	}
	// ── Events ──────────────────────────────────────────────────────────────
	// The card's own events take its tag's name: ai-worker:pin, hardware-panel:pin.
	emitId(action) {
		this.emit(`${this.eventPrefix()}:${action}`, {
			id: textOf(this.state.id),
		});
	}
	// The activity's cap was held. The host decides what acting on the target means.
	handleActivityAction(domEvent) {
		domEvent.stopPropagation();
		this.emit(`${this.eventPrefix()}:activity-action`, {
			id: textOf(this.state.id),
			value: activityTarget(this.state.activity),
		});
	}
	// The host owns pinned: the event carries the next value and the host writes it back.
	handlePin() {
		if (this.state.disabled === true) {
			return;
		}
		this.emit(`${this.eventPrefix()}:pin`, {
			id: textOf(this.state.id),
			pinned: this.state.pinned !== true,
		});
	}
	// The host owns locked the same way.
	handleLock() {
		if (this.state.disabled === true) {
			return;
		}
		this.emit(`${this.eventPrefix()}:lock`, {
			id: textOf(this.state.id),
			locked: this.state.locked !== true,
		});
	}
	handleAction(domEvent) {
		if (this.state.disabled === true) {
			return;
		}
		const action = domEvent.detail?.data?.id;
		if (action === 'halt' && this.inFlight()) {
			this.emitId('cancel');
		} else if (action === 'delete') {
			this.emitId('dispose');
		}
	}
	handleOpen() {
		if (this.state.disabled === true) {
			return;
		}
		this.emitId('open');
	}
	// A lazy surface waits for what its owner writes as it opens, so each table is built on its surface's first open.
	handleCostOpen() {
		this.state.costBuilt = true;
	}
	handleContextOpen() {
		this.state.contextBuilt = true;
	}
	// The cost popover's table: out of the DOM until the popover first opens, kept after.
	costTable() {
		if (this.state.costBuilt !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-table class="ai-worker-table" data-role="cost-table" .state.columns=${this.state.costColumns} .state.items=${this.state.costRows} .state.density=${'sm'} .state.emptyMessage=${'No breakdown reported.'}>
				<span slot="caption" class="ai-worker-total" ?hidden=${this.costTotalHidden}>${this.costTotal}</span>
				<span slot="caption" class="ai-worker-note">${this.costSourceLabel}</span>
			</ui-table>
		`;
	}
	// The context panel's table: out of the DOM until the panel first opens, kept after.
	contextTable() {
		if (this.state.contextBuilt !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-table class="ai-worker-table" data-role="context-table" .state.columns=${this.state.contextColumns} .state.items=${this.state.contextRows} .state.density=${'sm'} ?hidden=${this.contextRowsHidden}>
				<span slot="caption" class="ai-worker-amount">${this.contextAmount}</span>
				<ui-meter-group slot="caption" data-basis="full" .state.items=${this.state.contextMeters} .state.max=${this.contextCapacity} .state.showLegend=${false} ?hidden=${this.metersHidden}></ui-meter-group>
			</ui-table>
		`;
	}
	/*
	 * The runtime row: provider, model, effort and cost. A subclass answers its
	 * own row for the same fold, so the folds a Metro tile drops stay one set.
	 */
	runtimeFold() {
		return this.htmlElement`
			<div class="ai-worker-fold" data-fold="runtime">
			<div class="ai-worker-runtime" data-direction="row" data-wrap data-align="center" data-column-gap="md" data-row-gap="2xs" ?hidden=${this.runtimeHidden}>
				<span class="ai-worker-provider" data-role="provider" data-direction="row" data-align="center" tooltip=${this.providerTooltip} ?hidden=${this.providerHidden}>
					<ui-icon .state.name=${this.providerIconName} .state.size=${'sm'} ?hidden=${this.providerLogoHidden}></ui-icon>
					<span class="visually-hidden" ?hidden=${this.providerLogoHidden}>${this.providerText}</span>
					<span class="ai-worker-provider-text" ?hidden=${this.providerTextHidden}>${this.providerText}</span>
				</span>
				<span class="ai-worker-model truncate" data-role="model" tooltip=${this.modelTooltip} ?hidden=${this.modelHidden}>${this.runningModel}</span>
				<span class="ai-worker-effort" data-role="effort" data-effort=${this.effortKeyAttr} style=${this.effortStyle} tooltip=${this.effortTooltip} ?hidden=${this.effortHidden}>
					<ui-icon class="ai-worker-effort-arc" .state.path=${GAUGE_ARC} .state.size=${'sm'}></ui-icon>
					<ui-icon class="ai-worker-effort-needle" .state.path=${this.effortNeedle} .state.size=${'sm'}></ui-icon>
					<span class="visually-hidden">${this.effortName}</span>
				</span>
				<ui-popover class="ai-worker-cost" data-role="cost" .state.lazy=${true} .state.tabIndex=${this.controlTabIndex} .state.triggerIcon=${'circle-dollar-sign'} .state.text=${'Cost breakdown'} .state.tooltip=${this.costTooltip} .state.align=${'start'} ?detached=${this.costHidden} @popover:open=${this.handleCostOpen} @click=${stopEvent}>${this.costTable}</ui-popover>
			</div>
			</div>
		`;
	}
	// The open window's identity: the face, the heading, the subtitle, the hash and the tags.
	bodyIdentity() {
		return this.htmlElement`
			<div data-role="identity" data-direction="column" data-gap="sm">
				<div class="ai-worker-head" data-direction="row" data-align="center" data-gap="sm">
					<ui-agent-icon data-shrink="0" .state.agentId=${this.state.id} .state.icon=${this.faceIcon} .state.status=${this.phaseStatus} .state.tintBorder=${true} .state.size=${'lg'}></ui-agent-icon>
					<div class="ai-worker-titles" data-direction="column" data-gap="2xs" data-grow>
						<span class="ai-worker-title truncate" tooltip=${this.headingText}>${this.headingText}</span>
						<ui-text class="ai-worker-agent" .state.variant=${'caption'} .state.tone=${'muted'} .state.truncate=${true} .state.text=${this.subtitleText} tooltip=${this.subtitleText} ?hidden=${this.agentHidden}></ui-text>
						<span class="ai-worker-hash" ?hidden=${this.hashHidden}>${this.hashText}</span>
					</div>
				</div>
				<div class="ai-worker-tags" data-direction="row" data-wrap data-align="center" data-gap="xs" ?hidden=${this.tagsHidden} @click=${stopEvent}>${this.list('tags', this.chipRow, this.chipKey)}</div>
			</div>
		`;
	}
	// The window's body: the identity, the changed files, the runtime, the context and cost tables, the stats, the project and the subagents.
	bodyContent() {
		return this.htmlElement`
			<div class="ai-worker-detail" data-direction="column" data-gap="lg">
				${this.bodyIdentity}
				<ui-icon-tag data-role="error" data-align-self="start" .state.icon=${'octagon-alert'} .state.text=${this.state.lastError} .state.tone=${'danger'} .state.wrap=${true} ?hidden=${this.errorHidden}></ui-icon-tag>
				<ui-file-edits data-role="changed-files" .state.items=${this.state.changedFiles} .state.expanded=${true} ?hidden=${this.changedFilesHidden}></ui-file-edits>
				<section data-role="runtime" data-direction="column" data-gap="sm">
					<ui-text class="ai-record-label" .state.text=${'Runtime'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ui-detail-list .state.columns=${2} .state.items=${this.state.details}></ui-detail-list>
				</section>
				<section data-role="context" ?hidden=${this.contextRowsHidden}>
					<ui-table class="ai-worker-table" data-role="context-table" .state.columns=${this.state.contextColumns} .state.items=${this.state.contextRows} .state.density=${'sm'}>
						<ui-text slot="caption" class="ai-record-label" .state.text=${'Context'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
						<span slot="caption" class="ai-worker-amount">${this.contextAmount}</span>
						<ui-progress-bar slot="caption" data-basis="full" class="ai-worker-fill" .state.value=${this.contextPercent} .state.ramp=${'heat'} .state.valueTooltip=${true} .state.tooltip=${'Context used'} .state.showValue=${false} .state.size=${'xs'} .state.aria=${this.state.fillAria} ?hidden=${this.contextHidden}></ui-progress-bar>
					</ui-table>
				</section>
				<section data-role="cost" ?hidden=${this.costHidden}>
					<ui-table class="ai-worker-table" data-role="cost-table" .state.columns=${this.state.costColumns} .state.items=${this.state.costRows} .state.density=${'sm'} .state.emptyMessage=${'No breakdown reported.'}>
						<span slot="caption" class="ai-worker-caption-heading" data-direction="column" data-gap="2xs">
							<ui-text class="ai-record-label" .state.text=${'Cost'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
							<span class="ai-worker-note">${this.costSourceLabel}</span>
						</span>
						<span slot="caption" class="ai-worker-total" ?hidden=${this.costTotalHidden}>${this.costTotal}</span>
					</ui-table>
				</section>
				<section data-role="counts" data-direction="column" data-gap="sm" ?hidden=${this.countsHidden}>
					<ui-text class="ai-record-label" .state.text=${'Stats'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ui-detail-list .state.columns=${2} .state.items=${this.state.counts}></ui-detail-list>
				</section>
				<section data-role="git" data-direction="column" data-gap="sm" ?hidden=${this.gitHidden}>
					<ui-text class="ai-record-label" .state.text=${'Project'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ui-detail-list .state.items=${this.state.gitDetails}></ui-detail-list>
				</section>
				<section data-role="subagents" data-direction="column" data-gap="sm" ?hidden=${this.subagentsListHidden}>
					<ui-text class="ai-record-label" .state.text=${this.subagentsLabel} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ul class="ai-worker-subagent-list" data-direction="column" data-gap="xs">${this.list('subagents', this.subagentRow, this.subagentKey)}</ul>
				</section>
			</div>
		`;
	}
	/*
	 * The face is the trigger: a press anywhere on the card opens the window, and
	 * the heading button is its keyboard target. The controls on the card keep
	 * their press, so a click there does not also open it. A card with no worker
	 * draws nothing. The larger parts a setting or missing data turns off (the
	 * status cell, the now row, the context, the subagents and the cost) leave
	 * the DOM while off (?detached). The error tag is built for each error and
	 * let go when it clears (?removed).
	 */
	triggerPart() {
		if (this.isEmpty()) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-worker" data-phase=${this.state.phase} ?data-disabled=${this.state.disabled}>
				<div class="ai-worker-card ai-record-frame" #card data-direction="column" @click=${this.handleTriggerClick}>
					<ui-surface-edge class="ai-worker-edge" .state.tone=${this.phaseTone} ?hidden=${this.phaseHidden}></ui-surface-edge>
					<ui-region-bar class="ai-worker-strip" ?hidden=${this.stripHidden}>
						<ui-status-cell slot="start" class="ai-worker-status" data-role="status" .state.value=${this.phaseLabel} .state.tone=${this.phaseTone} .state.variant=${'fill'} tooltip=${this.phaseTooltip} ?detached=${this.statusHidden}>
							<ui-icon slot="icon" class=${this.phaseMotion} .state.name=${this.phaseIcon} .state.spin=${this.phaseSpins} .state.size=${'xs'} ?hidden=${this.phaseGlyphHidden}></ui-icon>
							<ui-hourglass slot="icon" .state.size=${'xs'} ?hidden=${this.hourglassHidden}></ui-hourglass>
						</ui-status-cell>
						<ui-icon-button slot="end" data-action="open" .state.icon=${'square-arrow-out-up-right'} .state.size=${'xs'} .state.tooltip=${this.openLabel} .state.disabled=${this.state.disabled} .state.tabIndex=${this.controlTabIndex} ?hidden=${this.openHidden} @click=${stopEvent} @icon-button:click=${this.handleOpen}></ui-icon-button>
						<ui-icon-button slot="end" data-action="pin" .state.icon=${this.pinIcon} .state.size=${'xs'} .state.pressed=${this.pinPressed} .state.tooltip=${this.pinLabel} .state.aria.label=${this.pinLabel} .state.disabled=${this.state.disabled} .state.tabIndex=${this.controlTabIndex} ?hidden=${this.pinHidden} @click=${stopEvent} @icon-button:click=${this.handlePin}></ui-icon-button>
						<ui-icon-button slot="end" data-action="lock" .state.icon=${this.lockIcon} .state.size=${'xs'} .state.pressed=${this.lockPressed} .state.tooltip=${this.lockLabel} .state.aria.label=${this.lockLabel} .state.disabled=${this.state.disabled} .state.tabIndex=${this.controlTabIndex} ?hidden=${this.lockHidden} @click=${stopEvent} @icon-button:click=${this.handleLock}></ui-icon-button>
					</ui-region-bar>
					<div class="ai-worker-main" data-grow>
						<header class="ai-worker-head" data-direction="row" data-align="center" data-gap="sm">
							<ui-agent-icon class="ai-worker-face" data-shrink="0" .state.agentId=${this.state.id} .state.icon=${this.faceIcon} .state.status=${this.phaseStatus} .state.tintBorder=${true} .state.size=${'lg'}></ui-agent-icon>
							<div class="ai-worker-titles" data-direction="column" data-gap="2xs" data-grow>
								<button class="ai-worker-open ai-worker-title truncate" #trigger type="button" tabindex=${this.controlTabIndex} aria-haspopup="dialog" aria-expanded=${this.triggerExpanded} tooltip=${this.headingText} ?disabled=${this.faceDisabled}>${this.headingText}</button>
								<ui-text class="ai-worker-agent" .state.variant=${'caption'} .state.tone=${'muted'} .state.truncate=${true} .state.text=${this.subtitleText} tooltip=${this.subtitleText} ?hidden=${this.agentHidden}></ui-text>
								<span class="ai-worker-hash" ?hidden=${this.hashHidden}>${this.hashText}</span>
							</div>
						</header>
						${this.runtimeFold}
						<div class="ai-worker-fold" data-fold="now">
						<div class="ai-worker-now" data-direction="column" data-align="start" data-gap="xs" ?detached=${this.nowHidden}>
							<ui-icon-tag class="ai-worker-activity" .state.tabIndex=${this.controlTabIndex} .state.icon=${this.activityIconName} .state.iconLabel=${this.activityLabel} .state.text=${this.activityText} .state.cut=${this.activityCut} .state.hold=${this.activityHoldValue} .state.tone=${this.phaseTone} .state.size=${'sm'} ?hidden=${this.activityHidden} @icon-tag:action=${this.handleActivityAction}></ui-icon-tag>
							<ui-icon-tag class="ai-worker-error" .state.icon=${'octagon-alert'} .state.text=${this.state.lastError} .state.tone=${'danger'} .state.size=${'sm'} ?removed=${this.errorHidden}></ui-icon-tag>
							<ui-time-ago class="ai-worker-stamp" .state.time=${this.state.lastEventAt} .state.prefix=${this.stampPrefix} ?hidden=${this.stampHidden}></ui-time-ago>
						</div>
						</div>
						<ui-floating-panel class="ai-worker-context" data-role="context" .state.lazy=${true} .state.tabIndex=${this.controlTabIndex} .state.plainTrigger=${true} .state.heading=${'Context usage'} ?detached=${this.contextHidden} @floating-panel:open=${this.handleContextOpen} @click=${stopEvent}>
							<span slot="trigger" class="ai-worker-context-face">
								<span class="ai-worker-context-caption">
									<span class="ai-worker-context-label">Context</span>
									<span class="ai-worker-amount">${this.contextAmount}</span>
								</span>
								<ui-progress-bar class="ai-worker-fill" .state.value=${this.contextPercent} .state.ramp=${'heat'} .state.valueTooltip=${true} .state.tooltip=${'Context used'} .state.showValue=${false} .state.size=${'xs'} .state.aria=${this.state.fillAria}></ui-progress-bar>
							</span>
							${this.contextTable}
						</ui-floating-panel>
						<div class="ai-worker-fold" data-fold="extras">
							<ul class="ai-worker-stats" data-direction="row" data-wrap data-gap="sm" ?hidden=${this.statsHidden}>
								${this.list('stats', this.factCell, this.factKey)}
							</ul>
							<div class="ai-worker-subagents" data-direction="row" data-align="center" data-gap="xs" ?detached=${this.subagentsHidden}>
								<span class="ai-worker-faces" data-direction="row" data-align="center">${this.list('subagents', this.subagentFace, this.subagentKey)}</span>
								<ui-text .state.variant=${'caption'} .state.tone=${'muted'} .state.text=${this.subagentsLabel}></ui-text>
							</div>
							<div class="ai-worker-tags" data-direction="row" data-wrap data-align="center" data-gap="xs" ?hidden=${this.tagsHidden} @click=${stopEvent}>${this.list('tags', this.chipRow, this.chipKey)}</div>
						</div>
					</div>
					<div class="ai-worker-fold" data-fold="where">${this.projectLine}</div>
					${this.workerFoot}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-ai-worker', UIAiWorker);
