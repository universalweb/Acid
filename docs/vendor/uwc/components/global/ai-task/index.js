/**
 * <i0-component name="ai-task" tag="ui-ai-task" version="3.2.2">
 *
 * NAME: ai-task
 * TAG: ui-ai-task
 * VERSION: 3.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One task record: a task, a plan or a todo of a task board. The row
 * names its level and reference, shows how many of its steps are done,
 * and steps in under its parent or holds the rows under it (items). A
 * press on the row shows those rows, the body, the note, the task
 * fields and the tags: a short detail, and any row with items, opens as
 * an accordion under the row, and a long one opens in a modal that can
 * go full screen. The open icon opens what the host names in its
 * tooltip and does not toggle the row. The row ends with the open icon
 * and then the arrow, last.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-task .state.id=${'tk:1'} .state.heading=${'Ship the row'} .state.status=${'doing'}></ui-ai-task>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiTask } from './index.js';
 *   const host = new UIAiTask({ id: 'tk:1', heading: 'Ship the row', status: 'doing' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-task:open { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-modal
 * ui-progress-ring
 * ui-disclosure-arrow
 * ui-ai-memory
 * ui-icon-button
 * ui-badge
 * ui-chip
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/detail-list/index.js';
import 'uwc/disclosure-arrow/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/modal/index.js';
import 'uwc/progress-ring/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import {
	pushDetail, recordChipKey, recordChipRow, syncRecordFrame,
} from 'uwc/ai-record-card/index.js';
import { blank, textOf } from 'uwc/core/format/text.js';
import { isArray } from 'uwc/core/utilities.js';
/* dropped is the older word for canceled, and both read the same. */
const STATUS_TONE = {
	open: 'info',
	doing: 'accent',
	blocked: 'danger',
	done: 'success',
	canceled: 'neutral',
	dropped: 'neutral',
	deferred: 'warning',
};
const STATUS_ICON = {
	open: 'circle',
	doing: 'circle-dot',
	blocked: 'ban',
	done: 'circle-check',
	canceled: 'circle-x',
	dropped: 'circle-x',
	deferred: 'clock',
};
/* The levels of a task board: a task is a topic, a plan one feature of it, a todo one step of a plan. */
const LEVEL_FACES = {
	task: {
		label: 'Task',
		tone: 'accent',
	},
	plan: {
		label: 'Plan',
		tone: 'info',
	},
	todo: {
		label: 'Todo',
		tone: 'neutral',
	},
};
// The deepest step a row indents to. A deeper depth draws at this one.
const MAX_DEPTH = 4;
/* The fields the detail list reads. A change to any of them rebuilds the rows. */
const DETAIL_KEYS = [
	'id',
	'level',
	'progress',
	'status',
	'owner',
	'priority',
	'lane',
	'stale',
	'blockedBy',
	'anchors',
];
// auto opens inline only while the body and the note together stay on this many lines.
const INLINE_LINES = 6;
const DEFAULT_INLINE_LIMIT = 280;
/* A row in another row's fold sits in that row's frame, so it draws none of its own. */
const NESTED_ROW = Object.freeze({
	frame: false,
});
/* Non-blank entries of a list, joined with commas. Anything else is ''. */
function joinList(value) {
	if (!isArray(value) || value.length === 0) {
		return '';
	}
	const parts = [];
	const count = value.length;
	for (let index = 0; index < count; index += 1) {
		const text = textOf(value[index]).trim();
		if (text) {
			parts.push(text);
		}
	}
	return parts.join(', ');
}
/* The done and total counts of a progress record, or null when there is nothing to count. */
function progressCounts(progress) {
	const total = Number(progress?.total);
	if (!Number.isFinite(total) || total <= 0) {
		return null;
	}
	const done = Number(progress.done);
	return {
		done: Number.isFinite(done) ? Math.min(Math.max(done, 0), total) : 0,
		total,
	};
}
/*
 * A task row: a task, a plan or a todo, with its level badge, its step
 * progress and its depth in a host's tree. The face toggles the detail: body,
 * note, the task fields and the tags. Short text opens as an accordion under
 * the row; long text opens a modal that can go full screen. The open icon
 * emits ai-task:open and does not toggle the row.
 */
export class UIAiTask extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aiRecordCard: '../ai-record-card/index.css',
		aiTask: './index.css',
	};
	static state = {
		id: '',
		heading: '',
		body: '',
		note: '',
		status: 'open',
		owner: '',
		priority: null,
		lane: '',
		blockedBy: [],
		anchors: [],
		stale: false,
		tags: [],
		// task, plan or todo: the row's level on the board. Empty draws no level.
		level: '',
		// A short reference beside the level word: tk:12, a plan or a todo number.
		ref: '',
		// { done, total }: the steps under the row. No total draws no progress.
		progress: null,
		// The row's step into a host's tree. 0 is the top; each step indents it.
		depth: 0,
		// The rows under this one (ui-ai-task states): a task's plans, a plan's todos. They show first in the fold.
		items: [],
		// False: the row draws no frame of its own (fill, border, corners) and no inset, for a host that frames it.
		frame: true,
		// The open icon's tooltip: what the host opens.
		openTooltip: 'Open file',
		disabled: false,
		// The detail shows: the accordion is open, or the modal is.
		open: false,
		/*
		 * Where the detail opens. auto takes the accordion for a short body and
		 * note and the modal for a long one. inline and modal force one.
		 */
		detailMode: 'auto',
		// The most characters, body and note together, that auto still opens inline.
		inlineLimit: DEFAULT_INLINE_LIMIT,
		// Detail rows, rebuilt from DETAIL_KEYS. Not a host input.
		details: [],
	};
	onConnect() {
		super.onConnect();
		this.observe(DETAIL_KEYS, this.syncDetails);
		this.syncDetails();
		this.observe(['frame'], this.syncFrame, {
			immediate: true,
		});
	}
	// The frame is the record sheet's, so the host carries whether to draw it.
	syncFrame() {
		syncRecordFrame(this);
	}
	hasItems() {
		return isArray(this.state.items) && this.state.items.length > 0;
	}
	// The flags every row in the fold takes over its own item: no frame of its own.
	nestedRowState() {
		return NESTED_ROW;
	}
	/*
	 * A row with items always folds inline: its items live in the fold. auto
	 * counts the body and the note: within inlineLimit characters and
	 * INLINE_LINES lines is inline, anything longer is the modal.
	 */
	detailMode() {
		if (this.hasItems()) {
			return 'inline';
		}
		const mode = this.state.detailMode;
		if (mode === 'inline' || mode === 'modal') {
			return mode;
		}
		const text = [
			textOf(this.state.body).trim(),
			textOf(this.state.note).trim(),
		].filter(Boolean).join('\n');
		const limit = Number(this.state.inlineLimit);
		const maxChars = Number.isFinite(limit) ? limit : DEFAULT_INLINE_LIMIT;
		if (text.length <= maxChars && text.split('\n').length <= INLINE_LINES) {
			return 'inline';
		}
		return 'modal';
	}
	inlineOpen() {
		return this.state.open === true && this.detailMode() === 'inline';
	}
	inlineClosed() {
		return !this.inlineOpen();
	}
	modalMode() {
		return this.detailMode() === 'modal';
	}
	inlineMode() {
		return this.detailMode() === 'inline';
	}
	handleFaceClick() {
		if (this.state.disabled === true) {
			return;
		}
		this.state.open = this.state.open !== true;
	}
	// The modal closed itself: Escape, its close button or the backdrop. The row follows.
	handleModalClose(domEvent) {
		domEvent.stopPropagation();
		if (this.state.open === true) {
			this.state.open = false;
		}
	}
	expandedFlag() {
		return this.state.open === true ? 'true' : 'false';
	}
	faceDisabled() {
		return this.state.disabled === true;
	}
	faceHasPopup() {
		return this.modalMode() ? 'dialog' : undefined;
	}
	faceControls() {
		return this.inlineMode() ? 'ai-task-detail' : undefined;
	}
	handleOpen(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled === true) {
			return;
		}
		this.emit('ai-task:open', {
			id: textOf(this.state.id),
		});
	}
	isEmpty() {
		return blank(this.state.heading) && blank(this.state.body) && blank(this.state.note) && !this.hasItems();
	}
	statusTone() {
		return STATUS_TONE[this.state.status] || 'neutral';
	}
	statusIcon() {
		return STATUS_ICON[this.state.status] || 'circle';
	}
	statusHidden() {
		return blank(this.state.status);
	}
	levelFace() {
		return LEVEL_FACES[this.state.level] || null;
	}
	levelHidden() {
		return this.levelFace() === null;
	}
	// The level word, then the reference: Plan 11.
	levelText() {
		const face = this.levelFace();
		if (face === null) {
			return '';
		}
		const ref = textOf(this.state.ref).trim();
		return ref ? `${face.label} ${ref}` : face.label;
	}
	levelTone() {
		return this.levelFace()?.tone || 'neutral';
	}
	progressHidden() {
		return progressCounts(this.state.progress) === null;
	}
	progressDone() {
		return progressCounts(this.state.progress)?.done ?? 0;
	}
	progressTotal() {
		return progressCounts(this.state.progress)?.total ?? 1;
	}
	// 3/5, the steps done of all of them.
	progressText() {
		const counts = progressCounts(this.state.progress);
		return counts ? `${counts.done}/${counts.total}` : '';
	}
	depthLevel() {
		const depth = Number(this.state.depth);
		return Number.isInteger(depth) ? Math.min(Math.max(depth, 0), MAX_DEPTH) : 0;
	}
	nested() {
		return this.depthLevel() > 0;
	}
	depthStyle() {
		return {
			'--ai-task-depth': String(this.depthLevel()),
		};
	}
	staleHidden() {
		return this.state.stale !== true;
	}
	ownerHidden() {
		return blank(this.state.owner);
	}
	priorityHidden() {
		return Number.isFinite(this.state.priority) === false;
	}
	laneHidden() {
		return blank(this.state.lane);
	}
	noteHidden() {
		return blank(this.state.note);
	}
	bodyHidden() {
		return blank(this.state.body);
	}
	/*
	 * A row with items shows no field grid: its row already names its level,
	 * status and progress, and the open icon reaches the rest. A leaf keeps it.
	 */
	detailsHidden() {
		return this.hasItems() || !isArray(this.state.details) || this.state.details.length === 0;
	}
	syncDetails() {
		const items = [];
		const id = textOf(this.state.id);
		if (id) {
			items.push({
				label: 'Id',
				value: id,
				mono: true,
				copy: true,
			});
		}
		pushDetail(items, 'Level', this.levelText());
		const counts = progressCounts(this.state.progress);
		pushDetail(items, 'Progress', counts ? `${counts.done} of ${counts.total} done` : '');
		pushDetail(items, 'Status', this.statusHidden() ? '' : textOf(this.state.status));
		pushDetail(items, 'Owner', this.ownerHidden() ? '' : textOf(this.state.owner));
		pushDetail(items, 'Priority', this.priorityHidden() ? '' : String(this.state.priority));
		pushDetail(items, 'Lane', this.laneHidden() ? '' : textOf(this.state.lane));
		pushDetail(items, 'Stale', this.staleHidden() ? '' : 'Yes');
		pushDetail(items, 'Blocked by', joinList(this.state.blockedBy), true);
		pushDetail(items, 'Anchors', joinList(this.state.anchors), true);
		this.state.details = items;
	}
	tagsHidden() {
		return !isArray(this.state.tags) || this.state.tags.length === 0;
	}
	render() {
		if (this.modalMode()) {
			this.renderModal();
			return;
		}
		this.renderInline();
	}
	/*
	 * The row both modes share. Its last item is the caret, after the open
	 * icon: a disclosure arrow inline, a maximize glyph for the modal. The
	 * caret is outside the face button, so a press on it toggles the row too.
	 */
	faceRow() {
		return this.htmlElement`
			<div class="ai-task-row" data-direction="row" data-align="stretch" data-gap="xs">
				<button
					class="ai-task-face ai-record-face"
					#trigger
					type="button"
					aria-expanded=${this.expandedFlag}
					aria-haspopup=${this.faceHasPopup}
					aria-controls=${this.faceControls}
					?disabled=${this.faceDisabled}
					data-direction="row"
					data-align="center"
					data-gap="xs"
					data-grow
					@click=${this.handleFaceClick}>
					<ui-icon class="ai-task-mark" data-tone=${this.statusTone} .state.name=${this.statusIcon} .state.size=${'sm'}></ui-icon>
					${this.levelPart}
					<ui-text class="ai-task-title" .state.text=${this.state.heading} .state.truncate=${true}></ui-text>
					${this.stalePart}
					${this.progressPart}
				</button>
				<ui-icon-button
					class="ai-task-open"
					data-action="open"
					.state.icon=${'square-arrow-out-up-right'}
					.state.tooltip=${this.state.openTooltip}
					.state.size=${'sm'}
					.state.disabled=${this.faceDisabled}
					@click=${this.handleOpen}>
				</ui-icon-button>
				<span class="ai-record-caret" data-interactive data-align-self="center" @click=${this.handleFaceClick}>
					${this.arrowPart}
					${this.maximizePart}
				</span>
			</div>
		`;
	}
	/*
	 * Each optional part is in the DOM only while it shows. faceRow and
	 * detailBody are placed from both render paths, but the detail mode is
	 * inline or modal, never both, so only one path is ever in the DOM and one
	 * literal per method is enough.
	 */
	levelPart() {
		if (this.levelHidden()) {
			return '';
		}
		return this.htmlElement`<ui-badge class="ai-task-level" data-role="level" .state.label=${this.levelText} .state.tone=${this.levelTone} .state.size=${'sm'}></ui-badge>`;
	}
	stalePart() {
		if (this.staleHidden()) {
			return '';
		}
		return this.htmlElement`<ui-badge data-role="stale" .state.label=${'Stale'} .state.tone=${'warning'} .state.size=${'sm'}></ui-badge>`;
	}
	progressPart() {
		if (this.progressHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="ai-task-progress" data-role="progress" data-direction="row" data-inline data-align="center" data-gap="xs">
				<ui-progress-ring aria-hidden="true" .state.size=${'sm'} .state.value=${this.progressDone} .state.max=${this.progressTotal} .state.showValue=${false} .state.thickness=${14}></ui-progress-ring>
				<span class="ai-task-count">${this.progressText}</span>
			</span>
		`;
	}
	arrowPart() {
		if (this.modalMode()) {
			return '';
		}
		return this.htmlElement`<ui-disclosure-arrow .state.expanded=${this.inlineOpen}></ui-disclosure-arrow>`;
	}
	maximizePart() {
		if (this.inlineMode()) {
			return '';
		}
		return this.htmlElement`<ui-icon .state.name=${'maximize-2'} .state.size=${'sm'}></ui-icon>`;
	}
	bodyTextPart() {
		if (this.bodyHidden()) {
			return '';
		}
		return this.htmlElement`<ui-text class="ai-record-text" .state.text=${this.state.body}></ui-text>`;
	}
	noteTextPart() {
		if (this.noteHidden()) {
			return '';
		}
		return this.htmlElement`<ui-text class="ai-record-text" data-muted .state.text=${this.state.note}></ui-text>`;
	}
	detailsPart() {
		if (this.detailsHidden()) {
			return '';
		}
		return this.htmlElement`<ui-detail-list .state.columns=${2} .state.items=${this.state.details}></ui-detail-list>`;
	}
	/*
	 * Body, note, the task fields and the tags, written once. The accordion and
	 * the modal each place it; each render path builds its own copy from it.
	 */
	detailBody() {
		return this.htmlElement`
			<div class="ai-task-body" data-direction="column" data-gap="sm">
				${this.bodyTextPart}
				${this.noteTextPart}
				${this.detailsPart}
				${this.tagsPart}
			</div>
		`;
	}
	/*
	 * The tag chips' box is in the DOM only while the task has tags. It reads
	 * state.tags alone, so it stands as a bare spot. detailBody is one literal
	 * placed in the accordion or the modal, so this is one spot and one literal.
	 */
	tagsPart() {
		if (this.tagsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div data-direction="row" data-wrap data-align="center" data-gap="xs">
				${this.list('tags', recordChipRow, recordChipKey)}
			</div>
		`;
	}
	/*
	 * The rows under this one, first in the fold: a task opens to its plans
	 * and a plan to its todos. Each takes the row's frame, never one of its
	 * own. The box is in the DOM only while there are items.
	 */
	itemsPart() {
		if (!this.hasItems()) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-task-items" data-direction="column" data-gap="2xs">
				${this.list('items', UIAiTask, {
					rowState: this.nestedRowState,
				})}
			</div>
		`;
	}
	// Short detail: an accordion under the row, on the collapse grid. Its items lead the fold.
	inlineFrame() {
		if (this.isEmpty()) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-task" data-level=${this.state.level} ?data-nested=${this.nested} style=${this.depthStyle}>
				<div class="ai-task-card ai-record-frame" #card data-direction="column">
					${this.faceRow}
					<div class="ai-task-detail" id="ai-task-detail" data-collapse ?data-open=${this.inlineOpen} ?inert=${this.inlineClosed}>
						<div data-collapse-inner>
							<div class="ai-task-detail-pad" data-direction="column" data-gap="sm">
								${this.itemsPart}
								${this.detailBody}
							</div>
						</div>
					</div>
				</div>
			</div>
		`;
	}
	renderInline() {
		this.html`${this.inlineFrame}`;
	}
	// Long detail: a modal titled with the task, with close and full screen.
	modalFrame() {
		if (this.isEmpty()) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-task" data-level=${this.state.level} ?data-nested=${this.nested} style=${this.depthStyle}>
				<div class="ai-task-card ai-record-frame" #card data-direction="column">
					${this.faceRow}
				</div>
				<ui-modal
					class="ai-task-modal"
					#modal
					.state.open=${this.state.open}
					.state.heading=${this.state.heading}
					.state.showClose=${true}
					.state.showMaximize=${true}
					@modal:close=${this.handleModalClose}>
					${this.detailBody}
				</ui-modal>
			</div>
		`;
	}
	renderModal() {
		this.html`${this.modalFrame}`;
	}
}
customElements.define('ui-ai-task', UIAiTask);
