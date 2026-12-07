/**
 * <i0-component name="ai-prompt" tag="ui-ai-prompt" version="5.0.0">
 *
 * NAME: ai-prompt
 * TAG: ui-ai-prompt
 * VERSION: 5.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Reusable chat composer: one framed field and a send button, a quiet
 * icon button. Enter sends and Shift+Enter adds a line. A submit hands
 * the draft to the host in ai-prompt:submit and empties the field. Send
 * stays disabled while the field is empty. While streaming, the field
 * stays open. A Stop button sits beside the send control, a red square
 * that emits ai-prompt:stop, and the send arrow submits mode steer.
 * Enter steers too. busyBorder turns a ring round the frame while
 * streaming: basic, one bright tail in the text colour, or color, the
 * two-tone flowing border. The ring fades in when a turn starts and out
 * when it ends. sendModes turns that arrow into a split once there is a
 * draft, so Stop stays on its left. The split button steers, and its
 * menu submits a mode at once (Steer, Add to queue). speech opts in a
 * microphone that only emits intent. speechActive shows recording: a
 * red, pulsing, pressed microphone named Stop speech. Send, Stop, the
 * microphone and the split have the face of the pickers on their row, a
 * ghost icon button at size xs. The composer stacks, with or without
 * opt-in controls. The top strip holds the effort slider at its start
 * when effortPicker is strip, and history, settings and the usage ring
 * at its end. A positive usageLimit fills that ring to the used share
 * of usageItems. The field fills the middle. The toolbar holds the add
 * menu (a plus: attach and add source), the
 * Provider/Account/Harness/Model menu (a text button with the picked
 * model's glyph and name, whose columns each list the rows that fit the
 * picks to their left), effort, agent and permissions at the start, and
 * the worker picker, speech, send and the busy split at the end.
 * agents, permissions, workers and the effort menu are ui-icon-menu. Up
 * on the first line of the field walks back through sent prompts, and
 * Down on the last line walks forward. The history menu lists newest
 * first. A cut row shows the whole prompt in a hover card, and a pick
 * keeps the draft under Draft. Each icon-menu panel opens on a heading
 * row that names what it picks. The permissions heading is Permissions.
 * modelIcon, agentIcon, workerIcon and effortIcon show when the picked
 * row has no icon of its own. The worker list always starts with
 * Primary, whose glyph is workerIcon (square-terminal), and further
 * rows are the host's child workers. efforts opts in the effort
 * control: popover (a ghost icon button that opens the slider), strip
 * (a mini slider on the top strip) or menu. A submit includes worker
 * and effort. With none of those controls the strip hides and the
 * toolbar row holds only Stop and send, so a bare composer keeps the
 * structure of a full one.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-prompt .state.placeholder=${'Send a message…'}></ui-ai-prompt>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-prompt:submit { value:string, time:number, mode:string, provider:string, harness:string, model:string, effort:string, agent:string, permission:string, account:string, worker:string }
 * ai-prompt:history-change { history:Array<{ text, time } | string> }
 * ai-prompt:history-scroll { value:string, index:number, item:object|string }
 * ai-prompt:stop
 * ai-prompt:speech { active }
 * ai-prompt:provider-change { provider:string }
 * ai-prompt:harness-change { harness:string }
 * ai-prompt:model-change { model:string }
 * ai-prompt:agent-change { agent:string }
 * ai-prompt:account-change { account:string }
 * ai-prompt:worker-change { worker:string }
 * ai-prompt:effort-change { effort:string }
 * ai-prompt:settings
 * ai-prompt:permission-change { permission:string }
 * ai-prompt:attach
 * ai-prompt:add-source
 * ai-prompt:context { item:object }
 * ai-prompt:command { id:string, args:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-effort-slider
 * ui-popover
 * ui-usage-table
 * ui-progress-ring
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/region-bar/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/icon-menu/index.js';
import 'uwc/menu/index.js';
import 'uwc/popover/index.js';
import 'uwc/progress-ring/index.js';
import 'uwc/split-button/index.js';
import 'uwc/text/index.js';
import 'uwc/time-ago/index.js';
import 'uwc/divider/index.js';
import 'uwc/icon/index.js';
import 'uwc/ai-effort-slider/index.js';
import { classList, componentHTML, ValueControl } from 'uwc';
import { effortLevels, nearestEffort } from 'uwc/ai-effort-slider/efforts.js';
import { formatCompactNumber } from 'uwc/core/format/number.js';
import { epochOf } from 'uwc/core/time/instant.js';
import { formatLocaleStamp } from 'uwc/core/time/locale.js';
import {
	hasOwn,
	isArray,
	isPlainObject,
	isString,
} from 'uwc/core/utilities.js';
import { shareText, usageShare } from 'uwc/usage-table/index.js';
import {
	findPickRow,
	fittingRows,
	PICK_GROUPS,
	settlePicks,
} from './pickers.js';
/*
 * The standing permission modes a composer offers when the host passes none:
 * the VS Code chat set. Each leads with its own icon, so the picker keeps it
 * when picked and marks the current mode with a trailing check.
 */
export const PERMISSION_MODES = [
	{
		value: 'default',
		label: 'Default',
		icon: 'shield',
	},
	{
		value: 'allow-all',
		label: 'Allow All',
		icon: 'shield-check',
	},
	{
		value: 'autopilot',
		label: 'Autopilot',
		icon: 'rocket',
	},
];
/*
 * Copies, never the constant itself: rows handed to state are proxied and
 * may be written, and a frozen object breaks the proxy's invariants.
 */
function defaultPermissionModes() {
	const modes = [];
	const count = PERMISSION_MODES.length;
	for (let index = 0; index < count; index += 1) {
		modes.push({
			...PERMISSION_MODES[index],
		});
	}
	return modes;
}
/*
 * A picker's panel opens on a heading that names what it picks, so an icon
 * trigger's menu reads as the model, agent or worker list it is. A heading
 * row is never picked and the keys pass over it.
 */
function headedRows(label, rows) {
	if (!label || rows.length === 0) {
		return rows;
	}
	return [
		{
			heading: true,
			label: String(label),
		},
		...rows,
	];
}
// This session's own agent. The child workers are listed after it.
const PRIMARY_WORKER = 'primary';
// The events of the provider, account and harness picks. The model takes the model-change path, which also settles the effort.
const PICK_EVENTS = Object.freeze({
	provider: 'ai-prompt:provider-change',
	account: 'ai-prompt:account-change',
	harness: 'ai-prompt:harness-change',
});
// The state key that names each group's column.
const PICK_LABELS = Object.freeze({
	provider: 'providerLabel',
	account: 'accountLabel',
	harness: 'harnessLabel',
	model: 'modelLabel',
});
// A history row shows its prompt on one line, cut at this many characters, so the words fit the menu panel's 20rem cap. A menu row never truncates: a longer one makes the panel scroll sideways.
const HISTORY_PREVIEW_LENGTH = 40;
// The draft is the slot before the newest entry. Walking history leaves it and comes back to it.
const HISTORY_DRAFT = -1;
// The id of the scroll button on a sent prompt's history row.
const HISTORY_SCROLL = 'scroll';
/*
 * One line of a sent prompt for its history row: runs of white space become
 * one space, and a long prompt is cut with an ellipsis.
 */
export function historyPreview(text) {
	const line = String(text ?? '').replace(/\s+/g, ' ').trim();
	if (line.length <= HISTORY_PREVIEW_LENGTH) {
		return line;
	}
	return `${line.slice(0, HISTORY_PREVIEW_LENGTH - 1).trimEnd()}…`;
}
/*
 * One history entry as { text, time, item }. A host seeds a string, or an
 * object with text, a time (epoch ms or a date string) and fields of its
 * own. item is the entry as given, so those fields ride along. Null for an
 * entry with no words.
 */
function historyEntry(item) {
	const text = isString(item) ? item : item?.text;
	if (!isString(text) || text === '') {
		return null;
	}
	return {
		text,
		time: isString(item) ? 0 : epochOf(item.time),
		item,
	};
}
/*
 * The hover card of a history row. A prompt sent with a time leads with when
 * it was sent: the full date and time, a rule, then how long ago, which keeps
 * itself current. The whole prompt follows, with its line breaks, when the
 * row cuts it short. A row that shows all its words and has no time has no
 * card, so its words are not said twice. The card renders in the tooltip's
 * shadow root, where no sheet of the prompt reaches, so the sent line sets
 * its own size and ink.
 */
function historyCard(entry) {
	const cut = historyPreview(entry.text) !== entry.text;
	if (entry.time === 0 && !cut) {
		return '';
	}
	return componentHTML`<div class="ai-prompt-history-card" data-direction="column" data-gap="xs">
		<div class="ai-prompt-history-sent" data-direction="row" data-align="center" data-gap="xs" style="font-size: var(--text-xs, 0.75rem); color: var(--text-muted)" ?hidden=${entry.time === 0}>
			<time datetime=${new Date(entry.time).toISOString()}>${formatLocaleStamp(entry.time, 'full')}</time>
			<ui-divider .state.orientation=${'vertical'}></ui-divider>
			<ui-time-ago .state.time=${entry.time}></ui-time-ago>
		</div>
		<ui-text style="white-space: pre-wrap" ?hidden=${!cut} .state.text=${entry.text}></ui-text>
	</div>`;
}
/*
 * One history menu row. Its value is the entry's index, or -1 for the
 * draft. actions are the row's own buttons.
 */
function historyRow(index, entry, actions) {
	return {
		value: String(index),
		label: historyPreview(entry.text),
		tooltip: historyCard(entry),
		actions,
	};
}
// The heading rows of a menu's rows: one for each section.
function sectionCount(rows) {
	let count = 0;
	const rowCount = rows.length;
	for (let index = 0; index < rowCount; index += 1) {
		if (rows[index].heading === true) {
			count += 1;
		}
	}
	return count;
}
// Where the effort control sits: a mini slider on the top strip, a button whose popover holds the slider, or an icon menu.
const EFFORT_PICKERS = new Set([
	'strip',
	'popover',
	'menu',
]);
/*
 * The busy ring's look for each busyBorder: basic is one bright tail, color
 * the two-tone ring. Any other value draws none.
 */
const BUSY_RING_LOOKS = new Map([
	[
		'basic',
		'beam',
	],
	[
		'color',
		'',
	],
]);
const MENTION_KINDS = {
	'#': 'context',
	'@': 'agent',
	'/': 'command',
};
export function activeMention(value) {
	const match = (/(^|\s)([#@/])([^\s]*)$/).exec(String(value ?? ''));
	if (!match) {
		return null;
	}
	return {
		kind: MENTION_KINDS[match[2]] || 'context',
		query: match[3],
	};
}
export function stripActiveMention(value) {
	return String(value ?? '').replace(/(^|\s)[#@/][^\s]*$/, '').trim();
}
function mentionMatches(item, kind, query) {
	if (!isPlainObject(item) || item.kind !== kind) {
		return false;
	}
	const needle = String(query ?? '').toLowerCase();
	if (!needle) {
		return true;
	}
	const label = String(item.label || item.id || '').toLowerCase();
	return label.startsWith(needle);
}
function filterMentions(items, kind, query) {
	const rows = [];
	if (!isArray(items) || !kind) {
		return rows;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (mentionMatches(item, kind, query)) {
			rows.push(item);
		}
	}
	return rows;
}
function mentionById(items, id, kind) {
	if (!isArray(items)) {
		return null;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (isPlainObject(item) && String(item.id || '') === id && item.kind === kind) {
			return item;
		}
	}
	return null;
}
function mentionMenuRow(item) {
	const id = String(item.id || '');
	const kind = String(item.kind || '');
	const label = item.label ? String(item.label) : id;
	return {
		value: `${kind}:${id}`,
		label,
		id,
		kind,
	};
}
function mentionMenuRows(items, kind, query) {
	const matched = filterMentions(items, kind, query);
	const rows = [];
	const count = matched.length;
	for (let index = 0; index < count; index += 1) {
		rows.push(mentionMenuRow(matched[index]));
	}
	return rows;
}
export class UIAiPrompt extends ValueControl {
	static url = import.meta.url;
	static styles = {
		aiPrompt: './index.css',
	};
	static attrs = {
		disabled: {
			state: 'disabled',
		},
	};
	static state = {
		placeholder: '',
		disabled: false,
		streaming: false,
		/*
		 * The ring that turns round the frame while streaming: basic (one bright
		 * tail in the text colour) or color (the two-tone ring of the theme's
		 * flowing border). Empty draws none.
		 */
		busyBorder: '',
		maxLength: 0,
		showCounter: false,
		// Empty keeps the single Send button. Entries turn it into a split button.
		sendModes: [],
		speech: false,
		speechActive: false,
		/*
		 * Providers, accounts, harnesses and models share one menu, a column
		 * each, and a list that is empty leaves its column out. Rows are
		 * { value|id, label, icon?, default? }, and a row's value is unique in its
		 * list. Any row may name what it works with in another group: a list
		 * under providers, accounts, harnesses or models, or one value under
		 * provider, account, harness or model. Each column lists the rows that fit
		 * the picks to its left, so the provider narrows the other three. The last
		 * pick wins, and each other pick that no longer fits moves to its first
		 * fitting row marked default, else its first fitting row (pickers.js). The
		 * chat header may host its own model picker instead.
		 */
		models: [],
		model: '',
		providers: [],
		provider: '',
		providerLabel: 'Provider',
		accounts: [],
		account: '',
		accountLabel: 'Account',
		harnesses: [],
		harness: '',
		harnessLabel: 'Harness',
		// The one row of a column whose rows all fall out under the picks to its left.
		pickNoneLabel: 'None',
		/*
		 * modelLabel and agentLabel name the pickers. The triggers show
		 * modelIcon and agentIcon, not those words.
		 */
		modelLabel: 'Model',
		modelIcon: 'cpu',
		/*
		 * Reasoning effort. efforts are the levels when the picked model's row
		 * names none: effort tokens or { value, label?, icon?, color?,
		 * description? }, as effortLevels() takes them. A model row's own
		 * efforts win, and its effort is that model's default. Empty omits the
		 * control. effort is the pick; a model without it falls to the nearest
		 * level it has.
		 */
		efforts: [],
		effort: '',
		effortLabel: 'Effort',
		effortIcon: 'gauge',
		// 'strip' (a mini slider on the top strip), 'popover' (a button that opens the slider) or 'menu' (an icon menu of the levels).
		effortPicker: 'popover',
		agents: [],
		agent: '',
		agentLabel: 'Agent',
		agentIcon: 'bot',
		/*
		 * The worker a submit goes to. true shows the picker even before any
		 * child exists. workerItems are the child workers. Primary, this
		 * session's own agent, is always first and is not taken from that list.
		 */
		workers: false,
		worker: PRIMARY_WORKER,
		workerLabel: 'Worker',
		workerIcon: 'square-terminal',
		workerItems: [],
		settings: false,
		// Opt-in picker for the standing permission mode.
		permissions: false,
		permission: 'default',
		// [{ value, label, icon? }]. Empty offers PERMISSION_MODES.
		permissionModes: [],
		attach: false,
		// Opt-in plus at the start of the top strip. The host owns what a source is.
		addSource: false,
		/*
		 * What the session's context holds. usageItems are its parts, as
		 * ui-usage-table takes them ({ id, label, value, icon?, tone? }), and
		 * usageLimit is the whole. A positive limit puts a ring at the far end of
		 * the top strip that fills to the used share, and a press opens the parts
		 * in a usage table. A new items array repaints both in place.
		 */
		usageItems: [],
		usageLimit: 0,
		usageLabel: 'Context',
		// The ring's tone from each used share, in percent. The highest one met wins.
		usageThresholds: [
			{
				at: 75,
				tone: 'warning',
			},
			{
				at: 90,
				tone: 'danger',
			},
		],
		/*
		 * Sent prompts, oldest first: { text, time }, time in epoch ms, or a
		 * bare string. A submit adds { text, time }, drops an earlier copy of
		 * the text and keeps the newest historyLimit. The host seeds a saved
		 * list, an entry may carry fields of its own, and the host hears
		 * ai-prompt:history-change. 0 turns history off.
		 */
		history: [],
		historyLimit: 50,
		historyLabel: 'History',
		historyIcon: 'history',
		/*
		 * A scroll button on each sent prompt's history row. A press emits
		 * ai-prompt:history-scroll, and the host brings that prompt into view.
		 * The draft has none: it was never sent.
		 */
		historyScroll: false,
		historyScrollLabel: 'Scroll to prompt',
		historyScrollIcon: 'locate-fixed',
		// The entry the field shows while walking history. -1 is the draft.
		historyIndex: HISTORY_DRAFT,
		// Mention rows { id, label, kind: context|agent|command, description? }.
		mentions: [],
		mentionKind: '',
		mentionQuery: '',
		mentionRows: [],
		// Written from menu:open and menu:close. The prompt does not read the menu's open flag.
		mentionOpen: false,
	};
	// What the field held when a walk left the draft, so the walk can bring it back. A submit clears it.
	historyDraft = '';
	// The arrow key that waits for the browser's own caret move: { step, caret, value }.
	historyKey = null;
	historyTimer = null;
	get sendDisabled() {
		if (this.state.disabled) {
			return true;
		}
		return !String(this.state.value || '').trim();
	}
	/*
	 * value is two-way, so a render read of it is dropped. A method spot
	 * subscribes on its own and keeps Send in step with the field.
	 */
	isSendDisabled() {
		return this.sendDisabled;
	}
	/*
	 * The field's auto-resize follows the draft. A value set from code (a host
	 * seed, the empty field after a submit) fires no input event.
	 */
	draftValue() {
		return this.state.value;
	}
	// The send arrow. While a turn runs it steers; Stop is its own button.
	get submitIcon() {
		return 'corner-down-left';
	}
	get submitTooltip() {
		if (this.state.streaming) {
			return 'Steer';
		}
		return 'Send';
	}
	get submitTone() {
		return 'neutral';
	}
	/*
	 * The busy ring is the core flowing border (effects.css) on the frame.
	 * Between turns it stays on the frame switched off, so it fades in when a
	 * turn starts and fades out when the turn ends, instead of cutting.
	 */
	busyRing() {
		if (!BUSY_RING_LOOKS.has(this.state.busyBorder)) {
			return '';
		}
		const shown = this.state.streaming ? 'always' : 'off';
		const look = BUSY_RING_LOOKS.get(this.state.busyBorder);
		return look ? `${shown} ${look}` : shown;
	}
	/*
	 * The busy split appears once there is a draft to steer or queue. A method
	 * spot, because a render read of the two-way value is dropped.
	 */
	queueHidden() {
		return !String(this.state.value || '').trim();
	}
	get hasSendModes() {
		return this.modeItems().length > 0;
	}
	// Whether any control is opted in. data-toolbar on the host says so.
	usesToolbar() {
		if (this.hasSendModes) {
			return true;
		}
		if (this.state.speech === true) {
			return true;
		}
		if (this.showsPickMenu()) {
			return true;
		}
		if (this.effortItems().length > 0) {
			return true;
		}
		if (this.agentItems().length > 0) {
			return true;
		}
		if (this.showsWorkerPicker()) {
			return true;
		}
		if (this.state.settings === true) {
			return true;
		}
		if (this.state.permissions === true) {
			return true;
		}
		if (this.addItems().length > 0) {
			return true;
		}
		if (this.showsHistoryMenu()) {
			return true;
		}
		return this.showsUsage();
	}
	onConnect() {
		super.onConnect();
		this.observe('value', this.syncMention);
		this.observe('mentionRows', this.syncMentionMenu);
		this.observe('history', this.restartHistoryWalk);
		this.syncMention();
	}
	onRendered() {
		this.syncMentionMenu();
	}
	markToolbar() {
		const active = this.usesToolbar();
		if (active === this.hasAttribute('data-toolbar')) {
			return;
		}
		if (active) {
			this.setAttribute('data-toolbar', '');
			return;
		}
		this.removeAttribute('data-toolbar');
	}
	modeItems() {
		const modes = this.state.sendModes;
		const items = [];
		if (!isArray(modes)) {
			return items;
		}
		const count = modes.length;
		for (let index = 0; index < count; index += 1) {
			const mode = modes[index];
			if (!isPlainObject(mode) || !mode.id) {
				continue;
			}
			const item = {
				value: String(mode.id),
				label: mode.label ? String(mode.label) : String(mode.id),
			};
			if (mode.description) {
				item.description = String(mode.description);
			}
			if (mode.icon) {
				item.icon = String(mode.icon);
			} else if (item.value === 'steer') {
				item.icon = 'compass';
			} else if (item.value === 'queue') {
				item.icon = 'list-plus';
			}
			items.push(item);
		}
		return items;
	}
	get speechLabel() {
		if (this.state.speechActive === true) {
			return 'Stop speech';
		}
		return 'Speech';
	}
	/*
	 * Recording is a red glyph, pressed, named Stop speech. The pulse is extra:
	 * reduced motion drops it and the rest still reads.
	 */
	get speechTone() {
		if (this.state.speechActive === true) {
			return 'danger';
		}
		return 'neutral';
	}
	get counterHidden() {
		const maxLength = Number(this.state.maxLength) || 0;
		return !this.state.showCounter || maxLength <= 0;
	}
	get counterLabel() {
		const maxLength = Number(this.state.maxLength) || 0;
		return `${String(this.state.value || '').length}/${maxLength}`;
	}
	// The counter is in the DOM only while a limit is set and asked to show.
	counterPart() {
		if (this.counterHidden) {
			return '';
		}
		return this.htmlElement`<span class="ai-prompt-counter">${this.counterLabel}</span>`;
	}
	get maxLengthAttr() {
		const maxLength = Number(this.state.maxLength) || 0;
		if (maxLength > 0) {
			return maxLength;
		}
		return '';
	}
	submitWithMode(mode) {
		if (this.state.disabled) {
			return;
		}
		const resolved = mode || 'send';
		// A running turn takes a steer or a queued line. Send waits until it ends.
		if (this.state.streaming && resolved !== 'steer' && resolved !== 'queue') {
			return;
		}
		const value = String(this.state.value || '').trim();
		if (!value) {
			return;
		}
		const picks = this.settledPicks();
		// One instant for the submit and its history entry, so the host can match the two.
		const time = Date.now();
		this.emit('ai-prompt:submit', {
			value,
			time,
			mode: resolved,
			provider: picks.provider,
			harness: picks.harness,
			model: picks.model,
			effort: this.resolvedEffort(),
			agent: this.state.agent || '',
			permission: this.state.permission || 'default',
			account: picks.account,
			worker: this.state.worker || PRIMARY_WORKER,
		});
		this.recordHistory(value, time);
		// The event hands the draft to the host. The next one starts empty.
		this.state.value = '';
	}
	handleSend() {
		this.submitWithMode('send');
	}
	handleMode(domEvent) {
		const data = domEvent.detail && domEvent.detail.data;
		const mode = data && data.value;
		if (!mode) {
			return;
		}
		this.submitWithMode(String(mode));
	}
	handleSpeech() {
		if (this.state.disabled) {
			return;
		}
		this.emit('ai-prompt:speech', {
			active: this.state.speechActive !== true,
		});
	}
	handleStop() {
		if (!this.state.streaming) {
			return;
		}
		this.emit('ai-prompt:stop', {});
	}
	// The send arrow: Send while idle, a steer while a turn runs.
	handleSubmit() {
		if (this.state.streaming) {
			this.handleSteer();
			return;
		}
		this.handleSend();
	}
	// The busy split's primary: the draft steers the running turn.
	handleSteer() {
		this.submitWithMode('steer');
	}
	/*
	 * Stop is its own button, and only while a turn runs. It sits just before
	 * the send arrow, or before the split when sendModes is on.
	 */
	stopControl() {
		if (this.state.streaming !== true) {
			return;
		}
		return this.htmlElement`
			<ui-icon-button
				class="ai-prompt-stop"
				data-shrink="0"
				.state.icon=${'square'}
				.state.tooltip=${'Stop'}
				.state.tone=${'danger'}
				.state.size=${'xs'}
				.state.disabled=${this.state.disabled}
				@icon-button:click=${this.handleStop}></ui-icon-button>
		`;
	}
	/*
	 * One button with the face of the pickers on its row: a ghost icon button
	 * at size xs. While sendModes is on and a turn runs, the split is this
	 * arrow, so the plain button steps aside.
	 */
	sendControl() {
		if (this.state.streaming === true && this.hasSendModes) {
			return;
		}
		return this.htmlElement`
			<ui-icon-button
				class="ai-prompt-submit"
				data-shrink="0"
				.state.icon=${this.submitIcon}
				.state.tooltip=${this.submitTooltip}
				.state.tone=${this.submitTone}
				.state.size=${'xs'}
				.state.disabled=${this.isSendDisabled}
				@icon-button:click=${this.handleSubmit}></ui-icon-button>
		`;
	}
	/*
	 * While a turn runs with sendModes, a draft gets the split after Stop.
	 * split:true keeps the primary click as steer and leaves the menu to the caret.
	 * Neutral at size xs, so its halves read like the icon buttons beside it.
	 */
	queueControl() {
		if (!this.hasSendModes || this.state.streaming !== true || this.queueHidden()) {
			return;
		}
		return this.htmlElement`
			<ui-split-button
				class="ai-prompt-queue"
				data-shrink="0"
				.state.text=${'Send'}
				.state.icon=${'corner-down-left'}
				.state.variant=${'text'}
				.state.tone=${'neutral'}
				.state.size=${'xs'}
				.state.items=${this.modeItems}
				.state.split=${true}
				.state.disabled=${this.state.disabled}
				@split-button:click=${this.handleSteer}
				@split-button:select=${this.handleMode}></ui-split-button>
		`;
	}
	speechControl() {
		if (this.state.speech !== true) {
			return;
		}
		return this.htmlElement`
			<ui-icon-button
				class=${classList('ai-prompt-speech', {
					'animation-pulse': this.state.speechActive === true,
				})}
				data-shrink="0"
				.state.icon=${'mic'}
				.state.tooltip=${this.speechLabel}
				.state.tone=${this.speechTone}
				.state.size=${'xs'}
				.state.pressed=${this.state.speechActive === true}
				.state.disabled=${this.state.disabled}
				@icon-button:click=${this.handleSpeech}></ui-icon-button>
		`;
	}
	/*
	 * Callers may pass value or id. A menu row has no description line.
	 * icon is kept so an icon menu can swap the trigger to the picked row.
	 */
	pickerItems(source) {
		const items = [];
		if (!isArray(source)) {
			return items;
		}
		const count = source.length;
		for (let index = 0; index < count; index += 1) {
			const entry = source[index];
			if (!isPlainObject(entry)) {
				continue;
			}
			let entryValue = '';
			if (entry.value) {
				entryValue = entry.value;
			} else if (entry.id) {
				entryValue = entry.id;
			}
			if (!entryValue) {
				continue;
			}
			const item = {
				value: String(entryValue),
				label: entry.label ? String(entry.label) : String(entryValue),
			};
			if (entry.icon) {
				item.icon = String(entry.icon);
			}
			if (entry.disabled === true) {
				item.disabled = true;
			}
			items.push(item);
		}
		return items;
	}
	agentItems() {
		return this.pickerItems(this.state.agents);
	}
	// Each picker's panel rows: a heading that names the picker, then its rows.
	agentRows() {
		return headedRows(this.state.agentLabel, this.agentItems());
	}
	workerMenuRows() {
		return headedRows(this.state.workerLabel, this.workerRows());
	}
	/*
	 * Primary is this session's own agent and stays the first row, with the
	 * picker's own glyph, so the trigger at rest shows what it picks. workerItems
	 * are the child workers the host adds and removes. A worker id of primary
	 * is skipped so the host cannot put a second Primary in front.
	 */
	workerRows() {
		const rows = [
			{
				value: PRIMARY_WORKER,
				label: 'Primary',
				icon: this.state.workerIcon,
			},
		];
		const source = this.state.workerItems;
		if (!isArray(source)) {
			return rows;
		}
		const count = source.length;
		for (let index = 0; index < count; index += 1) {
			const entry = source[index];
			if (!isPlainObject(entry)) {
				continue;
			}
			let value = '';
			if (entry.value) {
				value = String(entry.value);
			} else if (entry.id) {
				value = String(entry.id);
			}
			if (!value || value === PRIMARY_WORKER) {
				continue;
			}
			const item = {
				value,
				label: entry.label ? String(entry.label) : value,
			};
			if (entry.icon) {
				item.icon = String(entry.icon);
			}
			if (entry.disabled === true) {
				item.disabled = true;
			}
			rows.push(item);
		}
		return rows;
	}
	showsWorkerPicker() {
		if (this.state.workers === true) {
			return true;
		}
		return this.workerRows().length > 1;
	}
	// The top strip holds the strip effort slider, history, settings and the usage ring. Without any of them it is not drawn.
	usesStrip() {
		return this.effortOnStrip() || this.showsHistoryMenu() || this.state.settings === true || this.showsUsage();
	}
	// The effort slider sits on the top strip, which then takes more room around it.
	effortOnStrip() {
		return this.effortPlacement() === 'strip';
	}
	// ── One menu: provider, account, harness and model ──────────────────────
	pickRowsByGroup() {
		return {
			provider: this.state.providers,
			account: this.state.accounts,
			harness: this.state.harnesses,
			model: this.state.models,
		};
	}
	statePicks() {
		return {
			provider: String(this.state.provider ?? ''),
			account: String(this.state.account ?? ''),
			harness: String(this.state.harness ?? ''),
			model: String(this.state.model ?? ''),
		};
	}
	// The picks the menu shows and a submit carries.
	settledPicks() {
		return settlePicks(this.pickRowsByGroup(), this.statePicks());
	}
	showsPickMenu() {
		const groups = this.pickRowsByGroup();
		const count = PICK_GROUPS.length;
		for (let index = 0; index < count; index += 1) {
			if (this.pickerItems(groups[PICK_GROUPS[index]]).length > 0) {
				return true;
			}
		}
		return false;
	}
	// A column for each group that has rows, in menu order.
	pickMenuRows() {
		const groups = this.pickRowsByGroup();
		const picks = this.settledPicks();
		const rows = [];
		const count = PICK_GROUPS.length;
		for (let index = 0; index < count; index += 1) {
			this.pushPickSection(rows, PICK_GROUPS[index], groups, picks);
		}
		return rows;
	}
	/*
	 * A group's column: a heading, then the rows that fit the picks to its
	 * left, each carrying its group and pick. While none fit, one disabled row
	 * says so and the open panel keeps its columns. Every pick but the model
	 * keeps the panel open, because the columns to its right may be picked next.
	 */
	pushPickSection(rows, group, groups, picks) {
		if (this.pickerItems(groups[group]).length === 0) {
			return;
		}
		// Each group is a column of the panel, numbered in the order the groups show.
		const column = sectionCount(rows) + 1;
		rows.push({
			heading: true,
			label: String(this.state[PICK_LABELS[group]]),
			column,
		});
		const items = this.pickerItems(fittingRows(group, groups, picks));
		const count = items.length;
		if (count === 0) {
			rows.push({
				value: `${group}:`,
				label: String(this.state.pickNoneLabel),
				disabled: true,
				column,
			});
			return;
		}
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const pick = item.value;
			item.value = `${group}:${pick}`;
			item.group = group;
			item.pick = pick;
			item.column = column;
			item.active = pick === picks[group];
			if (group !== 'model') {
				item.closeOnSelect = false;
			}
			rows.push(item);
		}
	}
	/*
	 * One column for each group the menu lists. A single group stays a stack:
	 * 0 columns keeps the one-column panel and its fit to the rows.
	 */
	pickColumnCount() {
		const count = sectionCount(this.pickMenuRows());
		return count > 1 ? count : 0;
	}
	// The row the face shows: the pick of the last column that has one, so the model's while there is one.
	pickFaceRow() {
		const groups = this.pickRowsByGroup();
		const picks = this.settledPicks();
		const count = PICK_GROUPS.length;
		for (let index = count - 1; index >= 0; index -= 1) {
			const group = PICK_GROUPS[index];
			const row = findPickRow(groups[group], picks[group]);
			if (row) {
				return row;
			}
		}
		return null;
	}
	pickFaceText() {
		const row = this.pickFaceRow();
		if (row) {
			return String(row.label || row.value || row.id);
		}
		return this.settledPicks().model || this.state.modelLabel;
	}
	pickFaceIcon() {
		return this.pickFaceRow()?.icon || this.state.modelIcon;
	}
	/*
	 * The menu event is composed: stop it so a parent hears only the prompt's
	 * own events. The pick wins. A pick that no longer fits moves to the first
	 * row that does, and each pick that changes is heard, the reader's first.
	 */
	handlePickSelect(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled) {
			return;
		}
		const item = domEvent.detail?.data?.item;
		if (!isPlainObject(item) || !PICK_GROUPS.includes(item.group)) {
			return;
		}
		this.choosePick(item.group, String(item.pick ?? ''));
	}
	choosePick(group, value) {
		const picks = this.statePicks();
		picks[group] = value;
		const settled = settlePicks(this.pickRowsByGroup(), picks, group);
		this.applyPick(group, settled[group]);
		const count = PICK_GROUPS.length;
		for (let index = 0; index < count; index += 1) {
			const other = PICK_GROUPS[index];
			if (other !== group) {
				this.applyPick(other, settled[other]);
			}
		}
	}
	// Writes one pick and says so. A pick that is already the value says nothing.
	applyPick(group, value) {
		if (String(this.state[group] ?? '') === value) {
			return;
		}
		if (group === 'model') {
			this.applyModel(value);
			return;
		}
		this.state[group] = value;
		this.emit(PICK_EVENTS[group], {
			[group]: value,
		});
	}
	applyModel(chosenModel) {
		this.state.model = chosenModel;
		this.emit('ai-prompt:model-change', {
			model: chosenModel,
		});
		// The new model may not have the picked effort: it moves to the level it lands on.
		const effort = this.resolvedEffort();
		if (effort !== this.state.effort) {
			this.state.effort = effort;
			this.emit('ai-prompt:effort-change', {
				effort,
			});
		}
	}
	handleAgentChange(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled) {
			return;
		}
		const chosenAgent = String(domEvent.detail?.data?.value ?? '');
		this.state.agent = chosenAgent;
		this.emit('ai-prompt:agent-change', {
			agent: chosenAgent,
		});
	}
	handleSettings() {
		if (this.state.disabled) {
			return;
		}
		this.emit('ai-prompt:settings', {});
	}
	permissionItems() {
		const modes = this.state.permissionModes;
		if (!isArray(modes) || modes.length === 0) {
			return defaultPermissionModes();
		}
		return modes;
	}
	permissionRows() {
		return headedRows('Permissions', this.permissionItems());
	}
	handlePermissionChange(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled) {
			return;
		}
		const chosen = String(domEvent.detail?.data?.value ?? '');
		this.state.permission = chosen;
		this.emit('ai-prompt:permission-change', {
			permission: chosen,
		});
	}
	handleWorkerChange(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled) {
			return;
		}
		const chosen = String(domEvent.detail?.data?.value ?? '');
		if (!chosen) {
			return;
		}
		this.state.worker = chosen;
		this.emit('ai-prompt:worker-change', {
			worker: chosen,
		});
	}
	// ── Effort ──────────────────────────────────────────────────────────────
	// The settled model's row, as the host gave it: its efforts and effort are read here.
	modelRow() {
		return findPickRow(this.state.models, this.settledPicks().model);
	}
	/*
	 * The picked model's levels: its own efforts when its row has the key (an
	 * empty list means it has none), else the prompt's efforts.
	 */
	effortItems() {
		const row = this.modelRow();
		if (row && hasOwn(row, 'efforts')) {
			return effortLevels(row.efforts);
		}
		return effortLevels(this.state.efforts);
	}
	/*
	 * The effort a submit carries and the control shows: the pick when the
	 * model has it, else the nearest level it has, else the model's own
	 * default, else its first level. '' when there are no levels.
	 */
	resolvedEffort() {
		const levels = this.effortItems();
		if (levels.length === 0) {
			return '';
		}
		const index = nearestEffort(this.state.effort, levels);
		if (index >= 0) {
			return levels[index].value;
		}
		const preferred = nearestEffort(this.modelRow()?.effort, levels);
		return levels[preferred >= 0 ? preferred : 0].value;
	}
	// The resolved level's own row: its words, glyph and colour.
	effortRow() {
		const levels = this.effortItems();
		const index = nearestEffort(this.resolvedEffort(), levels);
		return index >= 0 ? levels[index] : null;
	}
	// Which control shows, or '' when the model has no levels.
	effortPlacement() {
		if (this.effortItems().length === 0) {
			return '';
		}
		return EFFORT_PICKERS.has(this.state.effortPicker) ? this.state.effortPicker : 'popover';
	}
	effortGlyph() {
		return this.effortRow()?.icon || this.state.effortIcon;
	}
	effortTooltip() {
		const label = this.effortRow()?.label;
		return label ? `${this.state.effortLabel} · ${label}` : this.state.effortLabel;
	}
	effortDescription() {
		return this.effortRow()?.description ?? '';
	}
	// The popover trigger wears the level's colour, as the effort gauge and slider do.
	effortTint() {
		const color = this.effortRow()?.color;
		return color ? `color:${color}` : '';
	}
	effortMenuRows() {
		return headedRows(this.state.effortLabel, this.effortItems());
	}
	// A drag shows each level as it passes; the host hears the level it lands on.
	handleEffortInput(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled) {
			return;
		}
		const chosen = String(domEvent.detail?.data?.value ?? '');
		if (chosen) {
			this.state.effort = chosen;
		}
	}
	handleEffortChange(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled) {
			return;
		}
		const chosen = String(domEvent.detail?.data?.value ?? '');
		if (!chosen) {
			return;
		}
		this.state.effort = chosen;
		this.emit('ai-prompt:effort-change', {
			effort: chosen,
		});
	}
	/*
	 * Each picker is its own htmlElement. One shared literal is one call
	 * site, and a nested template keeps only the last element, so the
	 * earlier menus would never mount. The other pickers stay on the icon.
	 *
	 * The one Provider, Account, Harness and Model menu holds a pick per
	 * group, so it is a command menu that checks each group's active row, at
	 * the row's end so the glyphs and words of every row line up. Each group
	 * is a column, side by side, so every choice shows at once, and the panel
	 * scrolls sideways when the columns do not fit. Its trigger keeps the
	 * model picker's face: the picked row's glyph and the model's name.
	 */
	pickControl() {
		if (!this.showsPickMenu()) {
			return '';
		}
		return this.htmlElement`
			<ui-menu
				class="ai-prompt-model"
				data-shrink="0"
				.state.text=${this.state.modelLabel}
				.state.variant=${'text'}
				.state.align=${'start'}
				.state.size=${'xs'}
				.state.checkMode=${'active'}
				.state.checkPosition=${'end'}
				.state.layout=${'columns'}
				.state.columnCount=${this.pickColumnCount}
				.state.items=${this.pickMenuRows}
				.state.disabled=${this.state.disabled}
				@menu:select=${this.handlePickSelect}>
				<span slot="trigger" class="ai-prompt-pick-face" data-direction="row" data-align="center" data-gap="xs">
					<ui-icon .state.name=${this.pickFaceIcon} .state.size=${'sm'} .state.swap=${'spring'}></ui-icon>
					<span class="truncate">${this.pickFaceText}</span>
				</span>
			</ui-menu>
		`;
	}
	agentControl() {
		if (this.agentItems().length === 0) {
			return;
		}
		return this.htmlElement`
			<ui-icon-menu
				class="ai-prompt-agent"
				data-shrink="0"
				.state.icon=${this.state.agentIcon}
				.state.label=${''}
				.state.aria.label=${this.state.agentLabel}
				.state.size=${'xs'}
				.state.value=${this.state.agent}
				.state.items=${this.agentRows}
				.state.disabled=${this.state.disabled}
				@icon-menu:change=${this.handleAgentChange}></ui-icon-menu>
		`;
	}
	workerControl() {
		if (!this.showsWorkerPicker()) {
			return;
		}
		return this.htmlElement`
			<ui-icon-menu
				class="ai-prompt-worker"
				data-shrink="0"
				.state.icon=${this.state.workerIcon}
				.state.label=${''}
				.state.aria.label=${this.state.workerLabel}
				.state.size=${'xs'}
				.state.value=${this.state.worker}
				.state.items=${this.workerMenuRows}
				.state.disabled=${this.state.disabled}
				@icon-menu:change=${this.handleWorkerChange}></ui-icon-menu>
		`;
	}
	// The unibody mini slider on the top strip, the level's name at its end. The name is drawn, so no tooltip repeats it.
	effortStripControl() {
		if (!this.effortOnStrip()) {
			return;
		}
		return this.htmlElement`
			<ui-ai-effort-slider
				slot="start"
				class="ai-prompt-effort-strip"
				data-shrink="0"
				.state.items=${this.effortItems}
				.state.value=${this.resolvedEffort}
				.state.label=${this.state.effortLabel}
				.state.size=${'xs'}
				.state.shape=${'unibody'}
				.state.showValue=${true}
				.state.showLabel=${'off'}
				.state.disabled=${this.state.disabled}
				@ai-effort-slider:input=${this.handleEffortInput}
				@ai-effort-slider:change=${this.handleEffortChange}></ui-ai-effort-slider>
		`;
	}
	/*
	 * A toolbar button in the level's glyph and colour. Its popover names the
	 * control, holds the knob slider, the level's glyph in the thumb and every
	 * level named under the track, and says what the level does.
	 */
	effortPopoverControl() {
		if (this.effortPlacement() !== 'popover') {
			return;
		}
		return this.htmlElement`
			<ui-popover
				class="ai-prompt-effort"
				data-shrink="0"
				style=${this.effortTint}
				.state.text=${this.state.effortLabel}
				.state.triggerIcon=${this.effortGlyph}
				.state.triggerVariant=${'ghost'}
				.state.triggerTone=${'inherit'}
				.state.triggerSize=${'xs'}
				.state.tooltip=${this.effortTooltip}
				.state.heading=${this.state.effortLabel}
				.state.description=${this.effortDescription}
				.state.side=${'top'}
				.state.align=${'start'}>
				<ui-ai-effort-slider
					class="ai-prompt-effort-slider"
					.state.items=${this.effortItems}
					.state.value=${this.resolvedEffort}
					.state.label=${this.state.effortLabel}
					.state.size=${'sm'}
					.state.shape=${'knob'}
					.state.showLabels=${true}
					.state.showValue=${false}
					.state.showLabel=${'off'}
					.state.disabled=${this.state.disabled}
					@ai-effort-slider:input=${this.handleEffortInput}
					@ai-effort-slider:change=${this.handleEffortChange}></ui-ai-effort-slider>
			</ui-popover>
		`;
	}
	// The levels as an icon menu, like the model and agent pickers.
	effortMenuControl() {
		if (this.effortPlacement() !== 'menu') {
			return;
		}
		return this.htmlElement`
			<ui-icon-menu
				class="ai-prompt-effort-menu"
				data-shrink="0"
				.state.icon=${this.state.effortIcon}
				.state.label=${''}
				.state.aria.label=${this.state.effortLabel}
				.state.size=${'xs'}
				.state.value=${this.resolvedEffort}
				.state.items=${this.effortMenuRows}
				.state.disabled=${this.state.disabled}
				@icon-menu:change=${this.handleEffortChange}></ui-icon-menu>
		`;
	}
	settingsControl() {
		if (this.state.settings !== true) {
			return;
		}
		return this.htmlElement`
			<ui-icon-button
				class="ai-prompt-settings"
				data-shrink="0"
				.state.icon=${'settings-2'}
				.state.tooltip=${'Settings'}
				.state.size=${'xs'}
				.state.disabled=${this.state.disabled}
				@icon-button:click=${this.handleSettings}></ui-icon-button>
		`;
	}
	usageReading() {
		return usageShare(this.state.usageItems, this.state.usageLimit);
	}
	showsUsage() {
		return this.usageReading().limit > 0;
	}
	usagePercent() {
		return this.usageReading().percent;
	}
	// Names the ring's button and is its hover text: the label, the used amount of the whole, and the share.
	usageTooltip() {
		const reading = this.usageReading();
		return `${this.state.usageLabel} · ${formatCompactNumber(reading.used)} of ${formatCompactNumber(reading.limit)} · ${shareText(reading.percent)}`;
	}
	/*
	 * The ring fills to the used share and takes the threshold tones as the
	 * context nears full. It is the face of an icon-only popover trigger, so
	 * the tooltip names the button and the ring itself stays out of the
	 * accessibility tree. The popover holds the parts as a usage table.
	 */
	usageControl() {
		if (!this.showsUsage()) {
			return;
		}
		return this.htmlElement`
			<ui-popover
				class="ai-prompt-usage"
				data-shrink="0"
				.state.text=${this.state.usageLabel}
				.state.triggerIcon=${'gauge'}
				.state.triggerVariant=${'ghost'}
				.state.triggerTone=${'inherit'}
				.state.triggerSize=${'xs'}
				.state.tooltip=${this.usageTooltip}
				.state.side=${'top'}
				.state.align=${'end'}>
				<ui-progress-ring
					slot="trigger"
					class="ai-prompt-usage-ring"
					aria-hidden="true"
					.state.size=${'sm'}
					.state.value=${this.usagePercent}
					.state.thresholds=${this.state.usageThresholds}
					.state.showValue=${false}
					.state.thickness=${14}></ui-progress-ring>
				<ui-usage-table
					class="ai-prompt-usage-table"
					.state.heading=${this.state.usageLabel}
					.state.limit=${this.state.usageLimit}
					.state.items=${this.state.usageItems}
					.state.valueHeading=${'Tokens'}
					.state.ramp=${'heat'}></ui-usage-table>
			</ui-popover>
		`;
	}
	permissionsControl() {
		if (this.state.permissions !== true) {
			return;
		}
		return this.htmlElement`
			<ui-icon-menu
				class="ai-prompt-permissions"
				data-shrink="0"
				.state.icon=${'shield'}
				.state.label=${''}
				.state.aria.label=${'Permissions'}
				.state.size=${'xs'}
				.state.value=${this.state.permission}
				.state.items=${this.permissionRows}
				.state.disabled=${this.state.disabled}
				@icon-menu:change=${this.handlePermissionChange}></ui-icon-menu>
		`;
	}
	handleAttach() {
		if (this.state.disabled) {
			return;
		}
		this.emit('ai-prompt:attach', {});
	}
	handleAddSource() {
		if (this.state.disabled) {
			return;
		}
		this.emit('ai-prompt:add-source', {});
	}
	/*
	 * Attach and add source share one menu at the start of the toolbar row, a
	 * row for each that is opted in. A row only emits intent: the host opens
	 * its own file or source picker.
	 */
	addItems() {
		const rows = [];
		if (this.state.attach === true) {
			rows.push({
				value: 'attach',
				label: 'Attach',
				icon: 'paperclip',
			});
		}
		if (this.state.addSource === true) {
			rows.push({
				value: 'add-source',
				label: 'Add source',
				icon: 'folder-plus',
			});
		}
		return rows;
	}
	handleAddPick(domEvent) {
		domEvent.stopPropagation();
		switch (domEvent.detail?.data?.value) {
			case 'attach': {
				this.handleAttach();
				break;
			}
			case 'add-source': {
				this.handleAddSource();
				break;
			}
			default: {
				break;
			}
		}
	}
	addMenuControl() {
		if (this.addItems().length === 0) {
			return '';
		}
		return this.htmlElement`
			<ui-menu
				class="ai-prompt-add"
				data-shrink="0"
				.state.icon=${'plus'}
				.state.text=${'Add'}
				.state.tooltip=${'Add'}
				.state.align=${'start'}
				.state.size=${'xs'}
				.state.items=${this.addItems}
				.state.disabled=${this.state.disabled}
				@menu:select=${this.handleAddPick}></ui-menu>
		`;
	}
	// ── History ─────────────────────────────────────────────────────────────
	historyLimitValue() {
		const limit = Number(this.state.historyLimit);
		if (!Number.isFinite(limit) || limit <= 0) {
			return 0;
		}
		return Math.floor(limit);
	}
	// The sent prompts as { text, time, item }, oldest first. History that is off has none.
	historyEntries() {
		const source = this.state.history;
		const entries = [];
		if (this.historyLimitValue() === 0 || !isArray(source)) {
			return entries;
		}
		const count = source.length;
		for (let index = 0; index < count; index += 1) {
			const entry = historyEntry(source[index]);
			if (entry) {
				entries.push(entry);
			}
		}
		return entries;
	}
	// The entry the field shows, or -1 for the draft. An index the list no longer has is the draft.
	historyCursor(entries) {
		const index = Number(this.state.historyIndex);
		if (Number.isInteger(index) && index >= 0 && index < entries.length) {
			return index;
		}
		return HISTORY_DRAFT;
	}
	/*
	 * A submit adds { text, time } as the newest entry, drops an earlier copy
	 * of its text, keeps the newest historyLimit, and starts the next walk at
	 * the draft. The entries a host seeded stay as it gave them.
	 */
	recordHistory(value, time) {
		const limit = this.historyLimitValue();
		if (limit === 0) {
			return;
		}
		const entries = this.historyEntries();
		const kept = [];
		const count = entries.length;
		for (let index = 0; index < count; index += 1) {
			if (entries[index].text !== value) {
				kept.push(entries[index].item);
			}
		}
		kept.push({
			text: value,
			time,
		});
		const entriesKept = kept.length > limit ? kept.slice(kept.length - limit) : kept;
		this.historyDraft = '';
		this.assignState({
			history: entriesKept,
			historyIndex: HISTORY_DRAFT,
		});
		this.emit('ai-prompt:history-change', {
			history: entriesKept.slice(),
		});
	}
	// A new list, the host's or a submit's, starts the walk again at the draft.
	restartHistoryWalk() {
		this.historyDraft = '';
		if (this.state.historyIndex !== HISTORY_DRAFT) {
			this.state.historyIndex = HISTORY_DRAFT;
		}
	}
	// Where a step lands: -1 walks back toward the oldest entry, 1 forward to the draft. null when there is nowhere to go.
	historyTarget(step) {
		const entries = this.historyEntries();
		const cursor = this.historyCursor(entries);
		if (step < 0) {
			if (cursor === HISTORY_DRAFT) {
				return entries.length > 0 ? entries.length - 1 : null;
			}
			return cursor > 0 ? cursor - 1 : null;
		}
		if (cursor === HISTORY_DRAFT) {
			return null;
		}
		return cursor < entries.length - 1 ? cursor + 1 : HISTORY_DRAFT;
	}
	/*
	 * Shows an entry, or the draft under -1. Leaving the draft keeps its text,
	 * so the walk brings it back. An entry shows its text as sent: an edit of
	 * it changes only the field, and leaving the entry drops the edit.
	 */
	showHistoryEntry(index) {
		const entries = this.historyEntries();
		if (this.historyCursor(entries) === HISTORY_DRAFT) {
			this.historyDraft = String(this.state.value ?? '');
		}
		this.assignState({
			historyIndex: index,
			value: index === HISTORY_DRAFT ? this.historyDraft : entries[index].text,
		});
	}
	/*
	 * -1 for ArrowUp on the field's first line, 1 for ArrowDown on its last,
	 * 0 when the key leaves history alone: a modifier, an IME composition, a
	 * selection, a caret on another line, or nowhere to walk.
	 */
	historyStep(domEvent) {
		if (domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey || domEvent.shiftKey || domEvent.isComposing) {
			return 0;
		}
		let step = 0;
		if (domEvent.key === 'ArrowUp') {
			step = -1;
		} else if (domEvent.key === 'ArrowDown') {
			step = 1;
		}
		const field = this.refs.input;
		if (step === 0 || !field || field.selectionStart !== field.selectionEnd || this.historyTarget(step) === null) {
			return 0;
		}
		const text = String(field.value ?? '');
		const caret = field.selectionStart;
		if (step < 0) {
			return text.slice(0, caret).includes('\n') ? 0 : step;
		}
		return text.slice(caret).includes('\n') ? 0 : step;
	}
	/*
	 * A caret at the very start (Up) or the very end (Down) cannot move, so the
	 * walk runs now and the key does nothing else. Elsewhere on that line the
	 * browser moves the caret first: a long line wraps, and Up from its lower
	 * rows still climbs them. The walk then runs only if the caret stayed.
	 */
	handleHistoryKey(domEvent, step) {
		const field = this.refs.input;
		const text = String(field.value ?? '');
		const caret = field.selectionStart;
		if ((step < 0 && caret === 0) || (step > 0 && caret === text.length)) {
			domEvent.preventDefault();
			this.walkHistory(step);
			return;
		}
		this.historyKey = {
			step,
			caret,
			value: text,
		};
		(this.historyTimer ??= this.createTimeout(this.settleHistoryKey, 0)).run();
	}
	// The timer calls this unbound and hands in the component.
	settleHistoryKey(component) {
		component.walkHistoryIfCaretStayed();
	}
	walkHistoryIfCaretStayed() {
		const pending = this.historyKey;
		const field = this.refs.input;
		this.historyKey = null;
		if (!pending || !field) {
			return;
		}
		if (field.selectionStart !== pending.caret || field.selectionEnd !== pending.caret || field.value !== pending.value) {
			return;
		}
		this.walkHistory(pending.step);
	}
	/*
	 * A step back leaves the caret at the start and a step forward at the end,
	 * so the next press keeps walking.
	 */
	walkHistory(step) {
		const target = this.historyTarget(step);
		if (target === null) {
			return;
		}
		this.showHistoryEntry(target);
		this.placeCaret(step < 0);
	}
	/*
	 * The field takes the new value when the state flushes, a microtask
	 * later, so the caret moves once that has landed and before any frame:
	 * a press that comes before the next frame still walks on.
	 */
	async placeCaret(atStart) {
		await Promise.resolve();
		const field = this.refs.input;
		if (!field) {
			return;
		}
		const caret = atStart ? 0 : field.value.length;
		field.setSelectionRange(caret, caret);
	}
	showsHistoryMenu() {
		return this.historyEntries().length > 0;
	}
	/*
	 * Newest first. While an entry shows, the draft it replaced leads under
	 * its own heading, so a pick brings it back. No row is marked: a pick fills
	 * the field, and what the field holds is the one current prompt. A sent
	 * row's hover card says when it was sent and holds the whole prompt when
	 * the row cuts it short. With historyScroll each sent row has a scroll
	 * button.
	 */
	historyMenuRows() {
		const entries = this.historyEntries();
		const rows = [];
		if (entries.length === 0) {
			return rows;
		}
		const cursor = this.historyCursor(entries);
		if (cursor !== HISTORY_DRAFT && this.historyDraft.trim() !== '') {
			rows.push({
				heading: true,
				label: 'Draft',
			});
			rows.push(historyRow(HISTORY_DRAFT, historyEntry(this.historyDraft), []));
		}
		rows.push({
			heading: true,
			label: String(this.state.historyLabel),
		});
		for (let index = entries.length - 1; index >= 0; index -= 1) {
			rows.push(historyRow(index, entries[index], this.historyActions()));
		}
		return rows;
	}
	// A sent prompt's own buttons on its row: the scroll button, while historyScroll is on.
	historyActions() {
		if (this.state.historyScroll !== true) {
			return [];
		}
		return [
			{
				id: HISTORY_SCROLL,
				icon: this.state.historyScrollIcon,
				label: this.state.historyScrollLabel,
			},
		];
	}
	/*
	 * A sent prompt's scroll button. The prompt names the entry, and the host
	 * brings that prompt into view. The field stays as it was.
	 */
	handleHistoryAction(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		const index = Number(data?.value);
		const entry = Number.isInteger(index) ? this.historyEntries()[index] : null;
		if (data?.id !== HISTORY_SCROLL || !entry) {
			return;
		}
		this.emit('ai-prompt:history-scroll', {
			value: entry.text,
			index,
			item: entry.item,
		});
	}
	/*
	 * A pick shows that entry as sent, or the draft, by the same step as a
	 * walk. The field takes focus here: the menu leaves focus where a pick
	 * handler put it.
	 */
	handleHistoryPick(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled) {
			return;
		}
		const index = Number(domEvent.detail?.data?.value);
		if (!Number.isInteger(index) || index < HISTORY_DRAFT || index >= this.historyEntries().length) {
			return;
		}
		this.showHistoryEntry(index);
		this.refs.input?.focus();
		this.placeCaret(false);
	}
	historyControl() {
		if (!this.showsHistoryMenu()) {
			return '';
		}
		return this.htmlElement`
			<ui-menu
				class="ai-prompt-history"
				data-shrink="0"
				.state.icon=${this.state.historyIcon}
				.state.text=${this.state.historyLabel}
				.state.tooltip=${this.state.historyLabel}
				.state.align=${'end'}
				.state.size=${'xs'}
				.state.items=${this.historyMenuRows}
				.state.disabled=${this.state.disabled}
				@menu:select=${this.handleHistoryPick}
				@menu:action=${this.handleHistoryAction}></ui-menu>
		`;
	}
	syncMention() {
		const active = activeMention(this.state.value);
		if (!active) {
			if (this.state.mentionKind || this.state.mentionQuery || this.state.mentionRows.length > 0) {
				this.assignState({
					mentionKind: '',
					mentionQuery: '',
					mentionRows: [],
				});
			}
			return;
		}
		const rows = mentionMenuRows(this.state.mentions, active.kind, active.query);
		if (this.state.mentionKind === active.kind && this.state.mentionQuery === active.query) {
			return;
		}
		this.assignState({
			mentionKind: active.kind,
			mentionQuery: active.query,
			mentionRows: rows,
		});
	}
	/*
	 * The menu opens on the field and must not take the caret. ArrowDown
	 * moves into the list. An empty filter has no rows, so the panel closes.
	 */
	syncMentionMenu() {
		const menu = this.refs.mentions;
		if (!menu) {
			return;
		}
		const rows = this.state.mentionRows;
		if (!isArray(rows) || rows.length === 0) {
			if (this.state.mentionOpen === true) {
				menu.hide();
			}
			return;
		}
		menu.showFrom(this.refs.input, {
			focus: false,
		});
	}
	mentionMenuOpen() {
		return this.state.mentionOpen === true;
	}
	handleMentionOpen(domEvent) {
		domEvent.stopPropagation();
		if (this.state.mentionOpen === true) {
			return;
		}
		this.state.mentionOpen = true;
	}
	handleMentionClose(domEvent) {
		domEvent.stopPropagation();
		if (this.state.mentionOpen !== true) {
			return;
		}
		this.state.mentionOpen = false;
	}
	mentionControl() {
		return this.htmlElement`
			<ui-menu
				#mentions
				class="ai-prompt-mentions"
				.state.showTrigger=${false}
				.state.selection=${'none'}
				.state.closeOnLeave=${false}
				.state.closeOnScroll=${false}
				.state.text=${'Mentions'}
				.state.size=${'xs'}
				.state.items=${this.state.mentionRows}
				@menu:open=${this.handleMentionOpen}
				@menu:close=${this.handleMentionClose}
				@menu:select=${this.handleMentionSelect}></ui-menu>
		`;
	}
	handleMentionSelect(domEvent) {
		domEvent.stopPropagation();
		const picked = domEvent.detail?.data?.item;
		if (!isPlainObject(picked)) {
			return;
		}
		const id = isString(picked.id) ? picked.id : String(picked.id || '');
		const kind = picked.kind || this.state.mentionKind;
		const item = mentionById(this.state.mentions, id, kind);
		this.state.value = stripActiveMention(this.state.value);
		this.assignState({
			mentionKind: '',
			mentionQuery: '',
			mentionRows: [],
		});
		if (kind === 'agent') {
			this.state.agent = id;
			this.emit('ai-prompt:agent-change', {
				agent: id,
			});
			return;
		}
		if (kind === 'command') {
			this.emit('ai-prompt:command', {
				id,
				args: '',
			});
			return;
		}
		this.emit('ai-prompt:context', {
			item: item || {
				id,
				kind,
			},
		});
	}
	handleKeyDown(domEvent) {
		if (domEvent.key === 'ArrowDown' && this.mentionMenuOpen()) {
			domEvent.preventDefault();
			this.refs.mentions.focusFirst();
			return;
		}
		if (domEvent.key === 'Escape' && this.mentionMenuOpen()) {
			domEvent.preventDefault();
			this.refs.mentions.hide();
			return;
		}
		const historyStep = this.historyStep(domEvent);
		if (historyStep !== 0) {
			this.handleHistoryKey(domEvent, historyStep);
			return;
		}
		if (domEvent.key !== 'Enter' || domEvent.shiftKey) {
			return;
		}
		if (this.mentionMenuOpen()) {
			domEvent.preventDefault();
			return;
		}
		if (this.state.disabled) {
			return;
		}
		domEvent.preventDefault();
		if (this.state.streaming) {
			this.submitWithMode('steer');
			return;
		}
		this.handleSend();
	}
	render() {
		this.markToolbar();
		this.renderPrompt();
	}
	/*
	 * The shaded strip across the top is in the DOM only while one of its
	 * controls shows. It reads state alone, so it stands as a bare spot. Each
	 * control inside has its own literal, so every one of them mounts.
	 */
	stripPart() {
		if (!this.usesStrip()) {
			return '';
		}
		return this.htmlElement`
			<ui-region-bar class="ai-prompt-strip" .state.cap=${'start'} ?data-effort=${this.effortOnStrip}>
				${this.effortStripControl}
				<div slot="end" data-direction="row" data-align="center" data-gap="xs">
					${this.historyControl}
					${this.settingsControl}
					${this.usageControl}
				</div>
			</ui-region-bar>
		`;
	}
	/*
	 * One structure for every composer: history, settings and the usage ring
	 * sit on a shaded strip across the top, the field fills the middle, and the
	 * toolbar row beneath it has the add menu and the pickers at the start and
	 * the send cluster at the end. A control that is not opted in draws nothing, so a
	 * bare prompt is the field over a row that holds only send, and the strip
	 * is not drawn.
	 */
	renderPrompt() {
		this.html`
			<div class="ai-prompt-frame" data-direction="column" data-flow-border=${this.busyRing}>
				${this.stripPart}
				${this.mentionControl}
				<div class="ai-prompt-body" data-direction="column" data-gap="xs">
					<div
						data-direction="row"
						data-align="end"
						data-gap="sm">
						<slot name="leading"></slot>
						<textarea
							#input
							dir="auto"
							class="ai-prompt-field"
							name="ai-prompt"
							rows="2"
							auto-resize=${this.draftValue}
							placeholder=${this.state.placeholder}
							maxlength=${this.maxLengthAttr}
							$value="value"
							?disabled=${this.state.disabled}
							@keydown=${this.handleKeyDown}></textarea>
						<slot name="trailing"></slot>
					</div>
					<div
						class="ai-prompt-toolbar"
						data-direction="row"
						data-align="center"
						data-justify="between"
						data-wrap
						data-gap="sm">
						<div
							class="ai-prompt-toolbar-leading"
							data-direction="row"
							data-align="center"
							data-wrap
							data-gap="sm">
							${this.addMenuControl}
							${this.pickControl}
							${this.effortPopoverControl}
							${this.effortMenuControl}
							${this.agentControl}
							${this.permissionsControl}
						</div>
						<div
							class="ai-prompt-toolbar-trailing"
							data-direction="row"
							data-align="center"
							data-justify="end"
							data-gap="sm">
							${this.workerControl}
							${this.speechControl}
							${this.stopControl}
							${this.sendControl}
							${this.queueControl}
						</div>
					</div>
					${this.counterPart}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-ai-prompt', UIAiPrompt);
