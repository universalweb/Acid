/**
 * <i0-component name="ai-plan" tag="ui-ai-plan" version="2.0.4">
 *
 * NAME: ai-plan
 * TAG: ui-ai-plan
 * VERSION: 2.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The steps of a plan, on a timeline. A pending step shows its number,
 * an active step a spinning loader, and a done or failed step a check
 * or an x. The rail is a gradient of the steps' tones, and the step a
 * run is on wears a halo. A head mark sits over the discs, and the
 * count is a ring. Collapse is opt-in.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-plan .state.label=${'Plan'} .state.items=${[{ id: 's1', label: 'Fetch', status: 'done' }, { id: 's2', label: 'Route', status: 'active' }]}></ui-ai-plan>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiPlan } from './index.js';
 *   const host = new UIAiPlan();
 *   host.state.items = [{ id: 's1', label: 'Fetch', status: 'done' }];
 *   host.state.progress = true;
 *   host.state.collapsible = true;
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-timeline
 * ui-progress-ring
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/progress-ring/index.js';
import 'uwc/timeline/index.js';
import { WebComponent } from 'uwc';
import { aiStatusView } from 'uwc/ai-tool-call/status.js';
import { fillText, mergeWords, textOf } from 'uwc/core/format/text.js';
import { isArray } from 'uwc/core/utilities.js';
/* The words the plan paints. A host replaces any of them through words. */
const PLAN_WORDS = Object.freeze({
	progress: '{0} of {1}',
	pending: 'Pending',
	active: 'Working',
	done: 'Done',
	error: 'Failed',
});
const STEP_STATUSES = new Set([
	'pending',
	'active',
	'done',
	'error',
]);
/*
 * The glyph in a step's disc. A pending step shows its number instead. Done
 * and error take the bare check and x: a circled glyph in a disc draws a
 * ring inside a ring.
 */
const STEP_GLYPHS = Object.freeze({
	pending: '',
	active: 'loader-circle',
	done: 'check',
	error: 'x',
});
/*
 * VS Code's in-chat todo is not-started / in-progress / completed. Those are
 * this list's pending / active / done. error stays the plan's own status; a
 * todo does not add a second vocabulary. Any other token is pending.
 */
function stepStatus(status) {
	return STEP_STATUSES.has(status) ? status : 'pending';
}
function isFailedStep(step) {
	return step?.status === 'error';
}
/*
 * `<ui-ai-plan>` — the steps of a plan on a ui-timeline: a disc per step with
 * its number while it waits, a spinning loader while it runs, then a check or
 * an x, and a rail from each step's tone into the next. The step a run is on
 * wears the timeline's current halo and wash. A head over the rail names the
 * plan and counts it on a ring.
 */
export class UIAiPlan extends WebComponent {
	static url = import.meta.url;
	static styles = {
		chatRow: '../../core/dom/chat-row.css',
		plan: './index.css',
	};
	static defaultWords = PLAN_WORDS;
	static state = {
		label: 'Plan',
		// Steps: { id?, label, status: pending | active | done | error, detail?, meta? }.
		items: [],
		progress: false,
		collapsible: false,
		expanded: true,
		// Word overrides by key: progress ('{0} of {1}'), pending, active, done, error.
		words: {},
		// The timeline's events, built by syncSteps from items and words; not host input.
		events: [],
		// The step a run is on: the first active one, else the first that failed.
		currentId: '',
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'items',
			'words',
		], this.syncSteps, {
			immediate: true,
		});
	}
	words() {
		return mergeWords(this.constructor.defaultWords, this.state.words);
	}
	planItems() {
		const items = this.state.items;
		if (!isArray(items)) {
			return [];
		}
		return items;
	}
	/*
	 * One step as a timeline event. The tone and the spin come from the shared
	 * run-status table; the detail sits under the label and the meta at the end
	 * of its line. A step under way or failed says so in a badge.
	 */
	stepEvent(step, status, index, words) {
		const view = aiStatusView(status);
		const flagged = status === 'active' || status === 'error';
		return {
			id: textOf(step?.id) || `#${index}`,
			label: textOf(step?.label),
			description: textOf(step?.detail),
			time: textOf(step?.meta),
			tone: view.tone,
			marker: status === 'pending' ? 'number' : 'icon',
			icon: STEP_GLYPHS[status],
			spin: view.spin,
			badge: flagged ? words[status] : '',
			tooltip: words[status],
		};
	}
	syncSteps() {
		const items = this.planItems();
		const words = this.words();
		const count = items.length;
		const events = new Array(count);
		let activeId = '';
		let failedId = '';
		for (let index = 0; index < count; index += 1) {
			const status = stepStatus(items[index]?.status);
			events[index] = this.stepEvent(items[index], status, index, words);
			if (status === 'active' && activeId === '') {
				activeId = events[index].id;
			} else if (status === 'error' && failedId === '') {
				failedId = events[index].id;
			}
		}
		this.state.events = events;
		this.state.currentId = activeId || failedId;
	}
	get doneCount() {
		const items = this.planItems();
		const count = items.length;
		let done = 0;
		for (let index = 0; index < count; index += 1) {
			if (items[index]?.status === 'done') {
				done += 1;
			}
		}
		return done;
	}
	get progressText() {
		return fillText(this.words().progress, this.doneCount, this.planItems().length);
	}
	// An empty plan is a ring of one with none done, so the ring never divides by zero.
	get ringMax() {
		return Math.max(this.planItems().length, 1);
	}
	// A failed step turns the ring red, and a plan with every step done turns it green.
	get ringTone() {
		const items = this.planItems();
		if (items.some(isFailedStep)) {
			return 'danger';
		}
		if (items.length > 0 && this.doneCount === items.length) {
			return 'success';
		}
		return 'accent';
	}
	get progressHidden() {
		return this.state.progress !== true;
	}
	// A plain plan with no title and no count shows no head.
	get headHidden() {
		return !this.state.label && this.state.progress !== true;
	}
	get isShown() {
		if (this.state.collapsible !== true) {
			return false;
		}
		return this.state.expanded === true;
	}
	get bodyInert() {
		return this.isShown !== true;
	}
	get expandedFlag() {
		if (this.isShown === true) {
			return 'true';
		}
		return 'false';
	}
	handleToggle() {
		this.state.expanded = this.state.expanded !== true;
	}
	/*
	 * The head's mark, title and count. One literal, so plain and collapsible
	 * place the same node and the ring keeps its arc through a change of mode.
	 * The mark's column is a step disc wide and the gap after it is the
	 * timeline's, so the mark sits over the discs and the title over the labels.
	 * The count says what the ring draws, so the ring is hidden from readers.
	 */
	headParts() {
		return this.htmlElement`
			<span class="ai-plan-head" data-direction="row" data-align="center" data-flex="1">
				<span class="ai-plan-mark" data-direction="row" data-justify="center" data-flex="none">
					<ui-icon .state.name=${'list-checks'} .state.size=${'sm'}></ui-icon>
				</span>
				<span class="ai-plan-title truncate" data-flex="1">${this.state.label}</span>
				${this.progressPart}
			</span>
		`;
	}
	// The count is in the DOM only while the plan shows progress.
	progressPart() {
		if (this.progressHidden) {
			return '';
		}
		return this.htmlElement`
			<span class="ai-plan-progress" data-direction="row" data-align="center" data-gap="xs" data-flex="none">
				<ui-progress-ring class="ai-plan-ring" aria-hidden="true" .state.value=${this.doneCount} .state.max=${this.ringMax} .state.tone=${this.ringTone} .state.inline=${true} .state.showValue=${false} .state.thickness=${14}></ui-progress-ring>
				<span class="ai-plan-count">${this.progressText}</span>
			</span>
		`;
	}
	// A plain plan with no title and no count draws no head. Collapsible always has one.
	summaryPart() {
		if (this.headHidden) {
			return '';
		}
		return this.htmlElement`<div class="ai-plan-summary" data-chat-summary data-direction="row" data-align="center">${this.headParts}</div>`;
	}
	// The steps, one literal for both modes.
	stepsTimeline() {
		return this.htmlElement`
			<ui-timeline
				class="ai-plan-steps"
				.state.items=${this.state.events}
				.state.currentId=${this.state.currentId}
				.state.marker=${'icon'}
				.state.line=${'gradient'}
				.state.density=${'compact'}
				.state.timePosition=${'end'}></ui-timeline>
		`;
	}
	renderPlain() {
		this.html`
			<section class="ai-plan" data-chat-row data-expanded>
				${this.summaryPart}
				<div class="ai-plan-body-pad" data-chat-pad>${this.stepsTimeline}</div>
			</section>
		`;
	}
	renderCollapsible() {
		this.html`
			<section class="ai-plan" data-chat-row ?data-expanded=${this.isShown}>
				<div class="ai-plan-summary" data-chat-summary data-direction="row" data-align="stretch">
					<button type="button" class="ai-plan-toggle" data-chat-toggle data-direction="row" data-align="center" data-gap="sm" data-flex="1" aria-expanded=${this.expandedFlag} @click=${this.handleToggle}>
						${this.headParts}
						<ui-icon class="ai-plan-chevron" data-chat-chevron data-flex="none" .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
					</button>
				</div>
				<div class="ai-plan-body" data-chat-body data-collapse ?data-open=${this.isShown} ?inert=${this.bodyInert}>
					<div class="ai-plan-body-inner" data-chat-body-inner data-collapse-inner>
						<div class="ai-plan-body-pad" data-chat-pad>${this.stepsTimeline}</div>
					</div>
				</div>
			</section>
		`;
	}
	render() {
		if (this.state.collapsible === true) {
			this.renderCollapsible();
			return;
		}
		this.renderPlain();
	}
}
customElements.define('ui-ai-plan', UIAiPlan);
