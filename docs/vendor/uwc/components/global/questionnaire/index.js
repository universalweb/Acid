/**
 * <i0-component name="questionnaire" tag="ui-questionnaire" version="2.2.1">
 *
 * NAME: questionnaire
 * TAG: ui-questionnaire
 * VERSION: 2.2.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Single, multi, or step questionnaire with an opt-in start → questions
 * → finish phase channel. A step with more than one question shows a
 * tab per question. One action bar holds Begin, Back, Next and Edit,
 * and each phase shows only its own. allowOther adds an Other row;
 * picking it folds a text field open under the choices and stores the
 * typed text. Nothing is selected until the user picks. showAnswers
 * lists the choices on the finish phase. allowEdit returns to the
 * questions so Finish can run again. Every action is a ui-button:
 * Begin, Next and Finish solid primary, Back and Edit outline neutral.
 * A card's step sweeps in from its tab's side, and a phase rises.
 * variant card, the default, uses a root gap of md and action size sm.
 * variant metro uses a root gap of lg and action size md, with no
 * panel. A single questionnaire submits the chosen answer, and Other
 * submits the typed text; multi submits one entry per value; a step
 * submits one entry per question in order, an empty string when
 * unanswered, and required on a step means every question is answered.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-questionnaire
 *   .state.kind=${'single'}
 *   .state.heading=${'Pick a plan'}
 *   .state.items=${this.state.items}
 *   @questionnaire:change=${this.handleChange}></ui-questionnaire>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // questionnaire:change detail.data is value, values, index.
 * static state = {
 *   picked: '',
 *   items: [
 *     {
 *       value: 'pro',
 *       label: 'Pro',
 *     },
 *     {
 *       value: 'team',
 *       label: 'Team',
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * questionnaire:start { kind:string }
 * questionnaire:change { value:string, values:array, index:number }
 * questionnaire:complete { value:string, values:array, answers:array }
 * questionnaire:edit { index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/input/index.js';
import 'uwc/radio-group/index.js';
import 'uwc/tabs/index.js';
import {
	FormControl, GlidePill, inlineIsRtl, isArray, metroHue, SERIES_INK, syncSlotPresence,
} from 'uwc';
import { UICheckbox } from 'uwc/checkbox/index.js';
import { valueText } from 'uwc/core/forms/valueControl.js';
import { GlideFollow } from 'uwc/core/indicator/glideFollow.js';
import { playTileIntro } from 'uwc/core/metro/tileMotion.js';
import { isEmpty, isTrue, noValue } from 'uwc/core/utilities.js';
const KINDS = new Set([
	'single',
	'multi',
	'step',
]);
const OTHER_VALUE = '__other';
function normalizeKind(kind) {
	return KINDS.has(kind) ? kind : 'single';
}
export class UIQuestionnaire extends FormControl {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		metro: '../../core/metro/metro.css',
		questionnaire: './index.css',
	};
	static state = {
		// What sort of questionnaire: one pick, several picks, or a run of steps.
		kind: 'single',
		/*
		 * card is the bordered panel. metro floats each part on its own: a
		 * display head, the choices as metro tiles that fill with the
		 * question's bold hue when picked, one glide ring over them, and each
		 * step or phase arriving on its own beats.
		 */
		variant: 'card',
		/*
		 * The card's chrome as frosted bars: the question tabs, as pills, on a
		 * bar at the top and the actions on a bar at the foot. The content
		 * between them scrolls under both once it is taller than
		 * --questionnaire-max-block-size. The metro variant has no frame to
		 * hold them, so it ignores the flag.
		 */
		glassBars: false,
		heading: '',
		description: '',
		// Options for single / multi: [{ value, label, description? }]
		items: [],
		// Step questions: [{ id, label, description?, items: [{ value, label }] }]
		questions: [],
		value: '',
		values: [],
		activeIndex: 0,
		currentItems: [],
		answers: [],
		/*
		 * Parallel to answers. True when that step's stored text came
		 * from Other, so a typed value that matches a listed option
		 * still restores the Other row.
		 */
		otherMarks: [],
		tabItems: [],
		/*
		 * When true, every single or step question gains an Other row.
		 * Picking it reveals a text field. The stored answer is the
		 * typed text, not the sentinel.
		 */
		allowOther: false,
		otherText: '',
		otherLabel: 'Other',
		otherPlaceholder: 'Enter a specific answer',
		showAnswers: false,
		allowEdit: false,
		editLabel: 'Edit',
		answerItems: [],
		started: false,
		completed: false,
		hasStartSlot: false,
		hasFinishSlot: false,
		startHeading: '',
		startDescription: '',
		startLabel: 'Begin',
		finishHeading: '',
		finishDescription: '',
	};
	// The metro variant's ring over the multi tiles, and which tile it marks.
	pillGlide = new GlidePill({
		fit: 'box',
	});
	glideFollow = new GlideFollow(this);
	// A newer step or phase change takes over from an arrival still waiting.
	motionToken = 0;
	// The step and the phase the last arrival played for, so the next one knows which way it travels.
	shownStep = 0;
	shownPhase = '';
	/**
	 * Single returns the resolved answer. Multi returns the values.
	 * Step returns one entry per question: its stored answer, '' when none.
	 * @returns {*|Array} The model.
	 */
	readValue() {
		switch (this.kindFlag()) {
			case 'multi': {
				const values = this.state.values;
				return isArray(values) ? values : [];
			}
			case 'step': {
				const questions = isArray(this.state.questions) ? this.state.questions : [];
				const answers = isArray(this.state.answers) ? this.state.answers : [];
				const count = questions.length;
				const entries = [];
				for (let index = 0; index < count; index += 1) {
					const stored = answers[index];
					entries.push(noValue(stored) ? '' : stored);
				}
				return entries;
			}
			default: {
				return this.resolvedValue();
			}
		}
	}
	/**
	 * Silent. A pick still emits through the choice handlers.
	 * @param {*} next - The next model.
	 * @returns {void}
	 */
	writeValue(next) {
		switch (this.kindFlag()) {
			case 'multi': {
				this.state.values = this.listedValues(next);
				break;
			}
			case 'step': {
				this.writeStepAnswers(next);
				break;
			}
			default: {
				this.writeSingleAnswer(next);
				break;
			}
		}
		if (this.isComplete()) {
			this.state.answerItems = this.answersInVariant(this.answerRecords());
		}
	}
	/**
	 * A listed choice stores its own value. Other stores the sentinel and the text.
	 * @param {*} next - The next model.
	 * @returns {void}
	 */
	writeSingleAnswer(next) {
		let value = '';
		let otherText = '';
		if (noValue(next) !== true) {
			const listed = this.listedItem(this.state.items, next);
			if (listed) {
				value = listed.value;
			} else if (valueText(next) !== '' && this.state.allowOther === true) {
				value = OTHER_VALUE;
				otherText = String(next);
			} else {
				value = next;
			}
		}
		this.assignState({
			value,
			otherText,
		});
	}
	/**
	 * Each entry kept as the listed choice's value when one matches.
	 * A non-array clears the set.
	 * @param {*} next - The next model.
	 * @returns {Array} The values to store.
	 */
	listedValues(next) {
		if (isArray(next) !== true) {
			return [];
		}
		const items = this.state.items;
		const values = [];
		const count = next.length;
		for (let index = 0; index < count; index += 1) {
			const entry = next[index];
			values.push(this.listedItem(items, entry)?.value ?? entry);
		}
		return values;
	}
	/**
	 * One stored answer per question. A listed match keeps that choice's value.
	 * An Other answer is text, so the field can read it back.
	 * @param {*} next - The next model.
	 * @returns {void}
	 */
	writeStepAnswers(next) {
		const questions = isArray(this.state.questions) ? this.state.questions : [];
		const entries = isArray(next) ? next : [];
		const count = questions.length;
		const answers = [];
		const otherMarks = [];
		for (let index = 0; index < count; index += 1) {
			const raw = entries[index];
			const entry = noValue(raw) ? '' : raw;
			const question = questions[index];
			const listed = this.listedItem(question?.items, entry);
			const marked = this.allowsOther(question) === true && entry !== '' && !listed;
			let stored = entry;
			if (listed) {
				stored = listed.value;
			} else if (marked) {
				stored = String(entry);
			}
			answers.push(stored);
			otherMarks.push(marked);
		}
		this.assignState({
			answers,
			otherMarks,
		});
		this.restoreStepValue();
	}
	/**
	 * Step needs every question answered. The other kinds use the base rule.
	 * @returns {boolean} Whether the model counts as filled.
	 */
	isFilled() {
		if (this.isStep() !== true) {
			return super.isFilled();
		}
		const questions = isArray(this.state.questions) ? this.state.questions : [];
		const count = questions.length;
		if (count === 0) {
			return false;
		}
		const entries = this.readValue();
		const entryCount = entries.length;
		for (let index = 0; index < count; index += 1) {
			if (index >= entryCount || valueText(entries[index]) === '') {
				return false;
			}
		}
		return true;
	}
	/**
	 * The first check, the Other field, or the choice group.
	 * @returns {Element|null} The element a bubble can focus.
	 */
	validityAnchor() {
		if (this.isMulti()) {
			const checks = this.findComponents('ui-checkbox');
			return checks[0]?.validityAnchor() ?? null;
		}
		if (this.state.value === OTHER_VALUE) {
			return this.refs.other?.validityAnchor() ?? null;
		}
		return this.refs.choices?.validityAnchor() ?? null;
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'kind',
			'questions',
			'items',
			'activeIndex',
			'values',
			'variant',
			'disabled',
			'formDisabled',
		], this.syncDerived);
		this.syncDerived();
		this.shownStep = this.activeStep();
		this.shownPhase = this.phaseToken();
		this.observe('variant', this.syncAnswerVariant);
		this.observe('activeIndex', this.followStep);
		this.observe([
			'activeIndex',
			'started',
			'completed',
		], this.playArrival);
		this.observe([
			'values',
			'answers',
			'otherText',
			'activeIndex',
			'kind',
			'questions',
			'allowOther',
		], this.syncFormControl);
	}
	onDisconnect() {
		super.onDisconnect();
		this.motionToken += 1;
		this.glideFollow.reset();
		this.hidePill();
	}
	isMetro() {
		return this.state.variant === 'metro';
	}
	variantName() {
		return this.isMetro() ? 'metro' : 'card';
	}
	glassBars() {
		return isTrue(this.state.glassBars) && !this.isMetro();
	}
	// A bar's classes. The frost is the core .header-glass class while the bars are glass.
	barClass(barName) {
		return this.glassBars() ? `${barName} header-glass` : barName;
	}
	// The question tabs are pills on a glass bar.
	tabVariant() {
		return this.glassBars() ? 'pill' : 'generic';
	}
	rootGap() {
		return this.isMetro() ? 'lg' : 'md';
	}
	// The choices are metro tiles in the metro variant (ui-radio-group and ui-checkbox layout tile).
	choiceLayout() {
		return this.isMetro() ? 'tile' : '';
	}
	multiDirection() {
		return this.isMetro() ? null : 'column';
	}
	multiColumn() {
		return this.isMetro() ? '16rem' : null;
	}
	pillHidden() {
		return !this.isMetro() || this.hideChecks();
	}
	actionSize() {
		return this.isMetro() ? 'md' : 'sm';
	}
	/**
	 * The question's bold hue, which a picked tile fills with: each step takes
	 * the next Metro hue, with the palette's dark ink on it.
	 * @returns {string} The custom properties, or nothing in the card variant.
	 */
	hueStyle() {
		if (!this.isMetro()) {
			return '';
		}
		return `--metro-hue:${metroHue('', this.activeStep())};--metro-ink:${SERIES_INK}`;
	}
	/**
	 * GlideFollow's answer: the ring glides onto a multi tile. A disabled tile
	 * keeps it where it is.
	 * @param {HTMLElement} item - The ui-checkbox under the pointer or the keys.
	 * @returns {void}
	 */
	lightItem(item) {
		if (!this.isMetro() || item?.state?.disabled === true || this.pillGlide.marks(item)) {
			return;
		}
		const multi = this.multiBox();
		if (!multi) {
			return;
		}
		this.pillGlide.light(this.pillBox(), item, [multi]);
	}
	// The refs of a part read through these: they are null while the part is out.
	copyBox() {
		return this.hideCopy() ? null : this.refs.copy ?? null;
	}
	otherBox() {
		return this.hideOtherFold() ? null : this.refs.other ?? null;
	}
	multiBox() {
		return this.hideChecks() ? null : this.refs.multi ?? null;
	}
	pillBox() {
		return this.hideChecks() ? null : this.refs.multi_pill ?? null;
	}
	hidePill() {
		this.pillGlide.hide();
	}
	handleMultiOver(domEvent) {
		if (this.isMetro()) {
			this.glideFollow.pointerOver(domEvent, [this.multiBox()]);
		}
	}
	handleMultiLeave() {
		this.glideFollow.pointerLeave();
	}
	handleMultiFocus(domEvent) {
		if (this.isMetro()) {
			this.glideFollow.focusIn(domEvent, [this.multiBox()]);
		}
	}
	handleMultiBlur(domEvent) {
		this.glideFollow.focusOut(domEvent, this.multiBox());
	}
	/**
	 * Once a step or a phase has changed and its events have gone out, the
	 * parts that arrived move into place (core/metro/tileMotion.js). A card's
	 * step sweeps in from the side its tab lies toward, and a phase, or any
	 * metro arrival, rises in on the parts' own beats. The change itself never
	 * waits on the motion. A newer change takes over from an arrival still
	 * waiting for its frame, and the metro ring stays hidden until the parts
	 * land. Between glass bars the content opens at its top.
	 * @returns {Promise<void>}
	 */
	async playArrival() {
		this.motionToken += 1;
		const token = this.motionToken;
		const kind = this.arrivalKind();
		this.hidePill();
		this.scrollToStart();
		await this.nextFrame();
		if (token !== this.motionToken || !this.isConnected) {
			return;
		}
		await playTileIntro(this.arrivalParts(kind), this.refs.root, kind, {
			rtl: inlineIsRtl(this),
		});
	}
	/**
	 * How the parts arrive: a later step of a card sweeps in from the end
	 * edge and an earlier one from the start edge, and a phase or a metro
	 * arrival rises. The step and the phase are kept for the next change.
	 * @returns {string} The intro kind (core/metro/tileMotion.js).
	 */
	arrivalKind() {
		const step = this.activeStep();
		const phase = this.phaseToken();
		const sweeps = !this.isMetro() && phase === 'questions' && this.shownPhase === phase && step !== this.shownStep;
		const forward = step > this.shownStep;
		this.shownStep = step;
		this.shownPhase = phase;
		if (!sweeps) {
			return 'rise';
		}
		return forward ? 'sweep-from-end' : 'sweep-from-start';
	}
	// Between glass bars the content scrolls, and a new step or phase opens at its top.
	scrollToStart() {
		const body = this.refs.body;
		if (this.glassBars() && body) {
			body.scrollTop = 0;
		}
	}
	/**
	 * The parts of the phase now showing, in reading order. A rise brings the
	 * actions with them. A sweep leaves the actions where they are.
	 * @param {string} kind - The intro kind the parts play.
	 * @returns {HTMLElement[]} The parts that move in.
	 */
	arrivalParts(kind) {
		const parts = this.phaseParts();
		if (kind === 'rise' && !this.hidePager()) {
			parts.push(...this.shownChildren(this.refs.pager));
		}
		return parts;
	}
	phaseParts() {
		const phase = this.phaseToken();
		if (phase === 'start') {
			return this.shownChildren(this.refs.start);
		}
		if (phase === 'finish') {
			return this.shownChildren(this.refs.finish);
		}
		const parts = [];
		const copy = this.copyBox();
		if (copy) {
			parts.push(copy);
		}
		const tiles = this.findComponents(this.isMulti() ? 'ui-checkbox' : 'ui-radio-option');
		const tileCount = tiles.length;
		for (let index = 0; index < tileCount; index += 1) {
			parts.push(tiles[index]);
		}
		const other = this.hideOther() ? null : this.otherBox();
		if (other) {
			parts.push(other);
		}
		return parts;
	}
	/**
	 * A block's children that are showing.
	 * @param {HTMLElement|undefined} block - The phase block.
	 * @returns {HTMLElement[]} Its shown children.
	 */
	shownChildren(block) {
		const parts = [];
		const children = block?.children ?? [];
		const count = children.length;
		for (let index = 0; index < count; index += 1) {
			if (!children[index].hidden) {
				parts.push(children[index]);
			}
		}
		return parts;
	}
	onRendered() {
		this.syncSlotFlags();
	}
	syncSlotFlags() {
		const startFilled = syncSlotPresence(this, this.refs.start_slot, this.refs.startwrap, 'data-has-start');
		const finishFilled = syncSlotPresence(this, this.refs.finish_slot, this.refs.finishwrap, 'data-has-finish');
		if (this.state.hasStartSlot !== startFilled) {
			this.state.hasStartSlot = startFilled;
		}
		if (this.state.hasFinishSlot !== finishFilled) {
			this.state.hasFinishSlot = finishFilled;
		}
	}
	syncDerived() {
		const kind = normalizeKind(this.state.kind);
		if (kind === 'multi') {
			this.state.tabItems = [];
			this.state.currentItems = this.checksFor(this.state.items);
			return;
		}
		if (kind !== 'step') {
			this.state.tabItems = [];
			this.state.currentItems = this.choiceItems(this.state.items, kind === 'single' && this.state.allowOther === true, null);
			return;
		}
		const questions = isArray(this.state.questions) ? this.state.questions : [];
		const count = questions.length;
		const steps = [];
		for (let index = 0; index < count; index += 1) {
			const question = questions[index];
			steps.push({
				id: String(index),
				label: question?.label || `Question ${index + 1}`,
			});
		}
		if (this.sameStepItems(this.state.tabItems, steps) !== true) {
			this.state.tabItems = steps;
		}
		this.syncCurrentStep();
	}
	syncCurrentStep() {
		const questions = isArray(this.state.questions) ? this.state.questions : [];
		const active = this.activeStep();
		const current = questions[active];
		const allowOther = this.allowsOther(current);
		this.state.currentItems = this.choiceItems(current?.items, allowOther, String(active));
	}
	sameStepItems(current, steps) {
		if (!isArray(current) || current.length !== steps.length) {
			return false;
		}
		const count = steps.length;
		for (let index = 0; index < count; index += 1) {
			if (current[index]?.id !== steps[index].id || current[index]?.label !== steps[index].label) {
				return false;
			}
		}
		return true;
	}
	/*
	 * key is per question. The Other row would otherwise be the same
	 * radio on every step, and switching tabs would keep it checked.
	 */
	scopedChoice(item, scope, index) {
		const value = item.value ?? item.label ?? index;
		const key = scope === undefined || scope === null ? String(value) : `${scope}:${value}`;
		return {
			...item,
			key,
		};
	}
	choiceItems(source, allowOther, scope) {
		const items = isArray(source) ? source : [];
		const next = [];
		const count = items.length;
		let hasOther = false;
		for (let index = 0; index < count; index += 1) {
			const item = items[index] || {};
			if (item.other === true || item.value === OTHER_VALUE) {
				hasOther = true;
			}
			next.push(this.scopedChoice(item, scope, index));
		}
		if (allowOther === true && hasOther === false) {
			next.push(this.scopedChoice({
				value: OTHER_VALUE,
				label: this.state.otherLabel || 'Other',
				other: true,
			}, scope, count));
		}
		return next;
	}
	activeStep() {
		const questions = isArray(this.state.questions) ? this.state.questions : [];
		const count = questions.length;
		const index = Number(this.state.activeIndex) || 0;
		if (count === 0) {
			return 0;
		}
		return Math.max(0, Math.min(count - 1, index));
	}
	checksFor(source) {
		const items = isArray(source) ? source : [];
		const values = isArray(this.state.values) ? this.state.values : [];
		const next = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index] || {};
			const value = item.value ?? item.id ?? '';
			next.push({
				id: value || index,
				value,
				label: item.label || String(value),
				description: item.description || '',
				checked: values.includes(value),
				disabled: this.controlDisabled(),
				layout: this.isMetro() ? 'tile' : 'item',
				glideHover: this.isMetro(),
			});
		}
		return next;
	}
	kindFlag() {
		return normalizeKind(this.state.kind);
	}
	isSingle() {
		return this.kindFlag() === 'single';
	}
	isMulti() {
		return this.kindFlag() === 'multi';
	}
	isStep() {
		return this.kindFlag() === 'step';
	}
	/**
	 * The host flag, or the question's own.
	 * @param {object|undefined} question - The step question.
	 * @returns {boolean} Whether Other is offered.
	 */
	allowsOther(question) {
		return this.state.allowOther === true || question?.allowOther === true;
	}
	hasStartSurface() {
		return isTrue(this.state.hasStartSlot) ||
			!isEmpty(this.state.startHeading) ||
			!isEmpty(this.state.startDescription);
	}
	hasFinishSurface() {
		return isTrue(this.state.hasFinishSlot) ||
			isTrue(this.state.showAnswers) ||
			isTrue(this.state.allowEdit) ||
			!isEmpty(this.state.finishHeading) ||
			!isEmpty(this.state.finishDescription);
	}
	isStarted() {
		return isTrue(this.state.started);
	}
	isComplete() {
		return isTrue(this.state.completed);
	}
	/*
	 * Host phase channel is data-phase via a method spot (map hostPhase /
	 * media phaseToken). Tokens are start → questions → finish. completed is
	 * written by complete(), which also emits questionnaire:complete, so the
	 * finish surface cannot drift from the event. Edit clears it. Start and
	 * finish are opt-in on content: no heading, description, slot,
	 * showAnswers, or allowEdit keeps the host on questions.
	 */
	phaseToken() {
		if (this.isComplete() && this.hasFinishSurface()) {
			return 'finish';
		}
		if (!this.isStarted() && this.hasStartSurface()) {
			return 'start';
		}
		return 'questions';
	}
	hideStart() {
		return this.phaseToken() !== 'start';
	}
	hideQuestions() {
		return this.phaseToken() !== 'questions';
	}
	hideFinish() {
		return this.phaseToken() !== 'finish';
	}
	hideAnswers() {
		return this.phaseToken() !== 'finish' || isTrue(this.state.showAnswers) !== true;
	}
	hideEdit() {
		return this.phaseToken() !== 'finish' || isTrue(this.state.allowEdit) !== true;
	}
	hideStartHeading() {
		return isEmpty(this.state.startHeading);
	}
	hideStartDescription() {
		return isEmpty(this.state.startDescription);
	}
	hideStartAction() {
		return isEmpty(this.state.startLabel);
	}
	hideFinishHeading() {
		return isEmpty(this.state.finishHeading);
	}
	hideFinishDescription() {
		return isEmpty(this.state.finishDescription);
	}
	showQuestionTabs() {
		if (this.hideQuestions() || !this.isStep()) {
			return false;
		}
		const items = this.state.tabItems;
		return isArray(items) && items.length > 1;
	}
	hideTabs() {
		return !this.showQuestionTabs();
	}
	tabId() {
		return String(this.activeStep());
	}
	hideOther() {
		if (this.hideOtherFold()) {
			return true;
		}
		return this.state.value !== OTHER_VALUE;
	}
	// The fold the Other field opens in stays in the column while a single or a step question shows.
	hideOtherFold() {
		return this.hideQuestions() || this.isMulti();
	}
	hideRadio() {
		return this.hideQuestions() || this.isMulti();
	}
	hideChecks() {
		return this.hideQuestions() || !this.isMulti();
	}
	// Back goes to the question before, or to the start. A run of one question with no start has nowhere to go.
	hideBackButton() {
		if (this.hasStartSurface()) {
			return false;
		}
		if (this.isStep()) {
			const questions = this.state.questions;
			return !isArray(questions) || questions.length < 2;
		}
		return true;
	}
	hideNextButton() {
		if (this.isStep()) {
			return false;
		}
		return !this.hasFinishSurface();
	}
	// The one bar of actions: Begin on the start phase, Back and Next on the questions, Edit on the finish.
	hidePager() {
		const phase = this.phaseToken();
		if (phase === 'start') {
			return this.hideStartAction();
		}
		if (phase === 'finish') {
			return this.hideEdit();
		}
		if (this.isStep()) {
			return false;
		}
		return this.hideBackButton() && this.hideNextButton();
	}
	hideBeginAction() {
		return this.hideStart() || this.hideStartAction();
	}
	hideBackAction() {
		return this.hideQuestions() || this.hideBackButton();
	}
	hideNextAction() {
		return this.hideQuestions() || this.hideNextButton();
	}
	currentHeading() {
		if (this.isStep()) {
			const questions = this.state.questions;
			const active = Number(this.state.activeIndex) || 0;
			return questions[active]?.label || this.state.heading;
		}
		return this.state.heading;
	}
	hideHeading() {
		return this.hideQuestions() || !this.currentHeading();
	}
	currentDescription() {
		if (this.isStep()) {
			const questions = this.state.questions;
			const active = Number(this.state.activeIndex) || 0;
			return questions[active]?.description || this.state.description;
		}
		return this.state.description;
	}
	hideDescription() {
		return this.hideQuestions() || !this.currentDescription();
	}
	hideCopy() {
		return this.hideHeading() && this.hideDescription();
	}
	holdChoice() {
		const token = (this.choiceHold || 0) + 1;
		this.choiceHold = token;
		this.releaseChoiceHold(token);
	}
	async releaseChoiceHold(token) {
		await this.nextFrame();
		if (this.choiceHold === token) {
			this.choiceHold = 0;
		}
	}
	handleRadioChange(domEvent) {
		if (this.choiceHold) {
			return;
		}
		const value = domEvent.detail?.data?.value ?? '';
		if (value !== OTHER_VALUE) {
			this.state.otherText = '';
		}
		this.state.value = value;
		if (this.isStep()) {
			this.commitStepAnswer();
		}
		this.emitChange();
	}
	handleOtherInput(domEvent) {
		this.state.otherText = domEvent.detail?.data?.value ?? '';
		if (this.isStep()) {
			this.commitStepAnswer();
		}
	}
	// A step change by any path, a direct activeIndex write included, shows that step's stored answer. Each pick is already stored.
	followStep() {
		if (this.isStep()) {
			this.restoreStepValue();
		}
	}
	handleTabChange(domEvent) {
		const index = Number(domEvent.detail?.data?.id);
		if (!Number.isFinite(index) || index === this.activeStep()) {
			return;
		}
		this.commitStepAnswer();
		this.state.activeIndex = index;
		this.restoreStepValue();
	}
	handleCheckChange(domEvent) {
		const data = domEvent.detail?.data;
		const optionValue = data?.value;
		if (optionValue == null) {
			return;
		}
		const checked = data.checked === true;
		const next = this.state.values.slice();
		const at = next.indexOf(optionValue);
		if (checked && at === -1) {
			next.push(optionValue);
		} else if (!checked && at !== -1) {
			next.splice(at, 1);
		}
		this.state.values = next;
		this.emitChange();
	}
	stepAnswer() {
		if (this.state.value === OTHER_VALUE) {
			return this.state.otherText.trim();
		}
		return this.state.value;
	}
	commitStepAnswer() {
		const answers = this.state.answers.slice();
		const marks = isArray(this.state.otherMarks) ? this.state.otherMarks.slice() : [];
		const index = this.activeStep();
		marks[index] = this.state.value === OTHER_VALUE;
		answers[index] = this.stepAnswer();
		this.assignState({
			answers,
			otherMarks: marks,
		});
	}
	/**
	 * The first listed choice whose value matches as text.
	 * An Other row is not a listed choice.
	 * @param {Array} items - The choices.
	 * @param {*} value - The stored answer.
	 * @returns {object|null} The choice, or null.
	 */
	listedItem(items, value) {
		const list = isArray(items) ? items : [];
		const count = list.length;
		const text = String(value);
		for (let index = 0; index < count; index += 1) {
			const item = list[index];
			if (!item || item.other === true || item.value === OTHER_VALUE) {
				continue;
			}
			if (String(item.value) === text) {
				return item;
			}
		}
		return null;
	}
	// @engram i0://engram/atom/gdnqj7z7kp3c7ys5peisidlqgt — do not preselect Other on tab or Edit
	restoreStepValue() {
		this.holdChoice();
		if (this.isStep()) {
			this.syncCurrentStep();
		}
		const index = this.activeStep();
		const stored = this.state.answers[index] ?? '';
		const marks = this.state.otherMarks;
		if (isArray(marks) && marks[index] === true) {
			this.state.value = OTHER_VALUE;
			this.state.otherText = stored;
			return;
		}
		const items = isArray(this.state.currentItems) ? this.state.currentItems : [];
		const listed = this.listedItem(items, stored);
		if (listed) {
			this.state.value = listed.value;
			this.state.otherText = '';
			return;
		}
		this.state.value = '';
		this.state.otherText = '';
	}
	handleStart() {
		this.state.started = true;
		this.emit('questionnaire:start', {
			kind: this.kindFlag(),
		});
	}
	// @engram i0://engram/atom/5tkrvxje424rtuyyaqrwspjnke — Other text must not become the radio value
	/*
	 * The radio stays on __other. The typed text is the stored answer.
	 * Writing that text into state.value drops Other, and a text that
	 * matches a listed value selects that row instead.
	 */
	resolvedValue() {
		if (this.isStep()) {
			const stored = this.state.answers[this.activeStep()];
			return stored ?? '';
		}
		if (this.state.value === OTHER_VALUE) {
			return this.state.otherText.trim();
		}
		return this.state.value ?? '';
	}
	choiceLabel(items, stored) {
		const value = stored ?? '';
		const listed = this.listedItem(items, value);
		if (listed) {
			return listed.label || String(value);
		}
		return String(value);
	}
	multiAnswerLabel() {
		const values = isArray(this.state.values) ? this.state.values : [];
		const labels = [];
		const count = values.length;
		for (let index = 0; index < count; index += 1) {
			labels.push(this.choiceLabel(this.state.items, values[index]));
		}
		return labels.join(', ');
	}
	answerRecords() {
		if (this.isStep()) {
			const questions = isArray(this.state.questions) ? this.state.questions : [];
			const answers = isArray(this.state.answers) ? this.state.answers : [];
			const marks = isArray(this.state.otherMarks) ? this.state.otherMarks : [];
			const rows = [];
			const count = questions.length;
			for (let index = 0; index < count; index += 1) {
				const question = questions[index];
				const stored = answers[index] ?? '';
				let value = String(stored);
				if (marks[index] !== true) {
					value = this.choiceLabel(question?.items, stored);
				}
				rows.push({
					id: String(index),
					label: question?.label || `Question ${index + 1}`,
					value,
				});
			}
			return rows;
		}
		if (this.isMulti()) {
			return [
				{
					id: 'selected',
					label: this.state.heading || 'Selected',
					value: this.multiAnswerLabel(),
				},
			];
		}
		let selected = this.state.otherText.trim();
		if (this.state.value !== OTHER_VALUE) {
			selected = this.choiceLabel(this.state.items, this.state.value);
		}
		return [
			{
				id: 'selected',
				label: this.state.heading || 'Selected',
				value: selected,
			},
		];
	}
	answerRow(item) {
		return this.partial`
			<div class=${item?.metro === true ? 'questionnaire-answer metro-part' : 'questionnaire-answer'} data-direction="column" data-gap="xs">
				<div class="questionnaire-answer-label">${item?.label || ''}</div>
				<div class="questionnaire-answer-value">${item?.value ?? ''}</div>
			</div>
		`;
	}
	/*
	 * An answer is a metro part in the metro variant. A light row patches only
	 * when the list is handed a new row object, so the variant rides on each
	 * answer, and a variant change hands the rows over again.
	 */
	answersInVariant(rows) {
		const metro = this.isMetro();
		const next = [];
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			next.push({
				...rows[index],
				metro,
			});
		}
		return next;
	}
	syncAnswerVariant() {
		const rows = isArray(this.state.answerItems) ? this.state.answerItems : [];
		if (rows.length > 0) {
			this.state.answerItems = this.answersInVariant(rows);
		}
	}
	complete() {
		if (this.isStep()) {
			this.commitStepAnswer();
		}
		const value = this.resolvedValue();
		this.assignState({
			answerItems: this.answersInVariant(this.answerRecords()),
			completed: true,
		});
		/* Arm the sync patch pass so the finish surface is in the tree when
		   questionnaire:complete fires — the bus flush is a later microtask. */
		if (this.isConnected) {
			this.templateBuilt = false;
			this.renderDepDirty = true;
			this.updateView();
		}
		this.emit('questionnaire:complete', {
			value,
			values: this.state.values,
			answers: this.state.answers,
		});
	}
	handleEdit() {
		if (this.isComplete() !== true) {
			return;
		}
		this.state.completed = false;
		if (this.isStep()) {
			this.restoreStepValue();
		}
		this.emit('questionnaire:edit', {
			index: this.state.activeIndex,
		});
	}
	handleNext() {
		if (!this.isStep()) {
			this.complete();
			return;
		}
		this.commitStepAnswer();
		const last = (this.state.questions.length || 1) - 1;
		if (this.state.activeIndex >= last) {
			this.complete();
			return;
		}
		this.state.activeIndex += 1;
		this.restoreStepValue();
	}
	returnToStart() {
		if (!this.hasStartSurface()) {
			return;
		}
		this.state.started = false;
	}
	handleBack() {
		if (!this.isStep()) {
			this.returnToStart();
			return;
		}
		this.commitStepAnswer();
		if (this.state.activeIndex <= 0) {
			this.returnToStart();
			return;
		}
		this.state.activeIndex -= 1;
		this.restoreStepValue();
	}
	emitChange() {
		this.emit('questionnaire:change', {
			value: this.state.value,
			values: this.state.values,
			index: this.state.activeIndex,
		});
	}
	nextLabel() {
		const last = (this.state.questions.length || 1) - 1;
		return this.state.activeIndex >= last ? 'Finish' : 'Next';
	}
	backDisabled() {
		if (this.controlDisabled() === true) {
			return true;
		}
		if (this.hasStartSurface()) {
			return false;
		}
		return this.state.activeIndex <= 0;
	}
	tabsPart() {
		if (this.hideTabs()) {
			return '';
		}
		return this.htmlElement`
			<div class=${this.barClass('questionnaire-bar')} data-edge="start">
				<ui-tabs
					.state.contentMode=${'remote'}
					.state.variant=${this.tabVariant()}
					.state.frame=${!this.glassBars()}
					.state.indicatorMotion=${'stretch'}
					.state.size=${'sm'}
					.state.items=${this.state.tabItems}
					.state.activeIndex=${this.tabId()}
					?inert=${this.controlDisabled}
					@tabs:change=${this.handleTabChange}></ui-tabs>
			</div>`;
	}
	startHeadingPart() {
		if (this.hideStartHeading()) {
			return '';
		}
		return this.htmlElement`<div class="questionnaire-head">${this.state.startHeading}</div>`;
	}
	startDescriptionPart() {
		if (this.hideStartDescription()) {
			return '';
		}
		return this.htmlElement`<div class="questionnaire-description">${this.state.startDescription}</div>`;
	}
	headingPart() {
		if (this.hideHeading()) {
			return '';
		}
		return this.htmlElement`<div class="questionnaire-head">${this.currentHeading()}</div>`;
	}
	descriptionPart() {
		if (this.hideDescription()) {
			return '';
		}
		return this.htmlElement`<div class="questionnaire-description">${this.currentDescription()}</div>`;
	}
	copyPart() {
		if (this.hideCopy()) {
			return '';
		}
		return this.htmlElement`
			<div #copy class="questionnaire-copy" data-direction="column" data-gap="xs">
				${this.headingPart()}
				${this.descriptionPart()}
			</div>`;
	}
	radioPart() {
		if (this.hideRadio()) {
			return '';
		}
		return this.htmlElement`
			<ui-radio-group
				#choices
				.state.items=${this.state.currentItems}
				.state.value=${this.state.value}
				.state.layout=${this.choiceLayout()}
				.state.disabled=${this.controlDisabled}
				@radio-group:change=${this.handleRadioChange}></ui-radio-group>`;
	}
	/* The fold stays in the column while a single or step question shows, and opens and closes by data-open. */
	otherPart() {
		if (this.hideOtherFold()) {
			return '';
		}
		return this.htmlElement`
			<div class="questionnaire-other" data-collapse data-collapse-fade ?data-open=${!this.hideOther()} ?inert=${this.hideOther()}>
				<div data-collapse-inner>
					<ui-input
						#other
						.state.value=${this.state.otherText}
						.state.placeholder=${this.state.otherPlaceholder}
						.state.disabled=${this.controlDisabled}
						@input:input=${this.handleOtherInput}></ui-input>
				</div>
			</div>`;
	}
	/* The pill is the glide's moving indicator, which keeps its element: it stays a hidden attribute. */
	multiPart() {
		if (this.hideChecks()) {
			return '';
		}
		return this.htmlElement`
			<div #multi class="questionnaire-multi"
				data-direction=${this.multiDirection()}
				?data-grid=${this.isMetro()}
				data-minimum-column-width=${this.multiColumn()}
				data-gap="md"
				@checkbox:change=${this.handleCheckChange}
				@pointerover=${this.handleMultiOver}
				@pointerleave=${this.handleMultiLeave}
				@focusin=${this.handleMultiFocus}
				@focusout=${this.handleMultiBlur}>
				<span #multi_pill class="questionnaire-pill glide-pill metro-ring" data-pace="fast" aria-hidden="true" ?hidden=${this.pillHidden()}></span>
				${this.list('currentItems', UICheckbox)}
			</div>`;
	}
	finishHeadingPart() {
		if (this.hideFinishHeading()) {
			return '';
		}
		return this.htmlElement`<div class="questionnaire-head">${this.state.finishHeading}</div>`;
	}
	finishDescriptionPart() {
		if (this.hideFinishDescription()) {
			return '';
		}
		return this.htmlElement`<div class="questionnaire-description">${this.state.finishDescription}</div>`;
	}
	answersPart() {
		if (this.hideAnswers()) {
			return '';
		}
		return this.htmlElement`
			<div class="questionnaire-answers" data-direction=${this.multiDirection()} ?data-grid=${this.isMetro()} data-minimum-column-width=${this.multiColumn()} data-gap="sm">
				${this.list('answerItems', this.answerRow)}
			</div>`;
	}
	/*
	 * The start and finish boxes stay hidden attributes (keep:slot): each holds
	 * the slot whose slotchange writes hasStartSlot or hasFinishSlot, which
	 * decides its phase, so an absent box could never report a slotted surface.
	 * The pager and its Begin, Back, Next and Edit buttons stay (keep:focus):
	 * each press writes the started, completed or step state that hides it, and
	 * a removed pressed button would drop the focus the press holds.
	 */
	render() {
		/* Phase flags and parts are called (StaticSpots) so complete()'s sync patch
		   pass paints the finish surface before questionnaire:complete fires.
		   Bare method refs skip refresh on a forced patch. */
		this.html`
			<div #root class="questionnaire" data-direction="column" data-gap=${this.rootGap()} data-kind=${this.kindFlag()} data-phase=${this.phaseToken()} data-variant=${this.variantName()} ?data-glass-bars=${this.glassBars()} ?data-head-bar=${this.showQuestionTabs()} ?data-foot-bar=${!this.hidePager()} style=${this.hueStyle()}>
				${this.tabsPart()}
				<div #body class="questionnaire-body" data-direction="column" data-gap=${this.rootGap()}>
					<div #start class="questionnaire-start" data-direction="column" data-gap="md" ?hidden=${this.hideStart()}>
						${this.startHeadingPart()}
						${this.startDescriptionPart()}
						<div class="questionnaire-slot" hidden #startwrap>
							<slot name="start" #start_slot @slotchange=${this.syncSlotFlags}></slot>
						</div>
					</div>
					${this.copyPart()}
					${this.radioPart()}
					${this.otherPart()}
					${this.multiPart()}
					<div #finish class="questionnaire-finish" data-direction="column" data-gap="md" ?hidden=${this.hideFinish()}>
						${this.finishHeadingPart()}
						${this.finishDescriptionPart()}
						${this.answersPart()}
						<div class="questionnaire-slot" hidden #finishwrap>
							<slot name="finish" #finish_slot @slotchange=${this.syncSlotFlags}></slot>
						</div>
					</div>
				</div>
				<div #pager class=${this.barClass('questionnaire-pager questionnaire-bar')} data-edge="end" data-direction="row" data-align="center" data-justify="end" data-gap="sm" ?hidden=${this.hidePager()}>
					<ui-button class="questionnaire-begin" .state.text=${this.state.startLabel} .state.variant=${'solid'} .state.tone=${'primary'} .state.size=${this.actionSize()} .state.disabled=${this.controlDisabled} ?hidden=${this.hideBeginAction()} @button:click=${this.handleStart}></ui-button>
					<ui-button class="questionnaire-back" .state.text=${'Back'} .state.variant=${'outline'} .state.tone=${'neutral'} .state.size=${this.actionSize()} .state.disabled=${this.backDisabled()} ?hidden=${this.hideBackAction()} @button:click=${this.handleBack}></ui-button>
					<ui-button class="questionnaire-next" .state.text=${this.nextLabel()} .state.variant=${'solid'} .state.tone=${'primary'} .state.size=${this.actionSize()} .state.disabled=${this.controlDisabled} ?hidden=${this.hideNextAction()} @button:click=${this.handleNext}></ui-button>
					<ui-button class="questionnaire-edit" .state.text=${this.state.editLabel} .state.variant=${'outline'} .state.tone=${'neutral'} .state.size=${this.actionSize()} .state.disabled=${this.controlDisabled} ?hidden=${this.hideEdit()} @button:click=${this.handleEdit}></ui-button>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-questionnaire', UIQuestionnaire);
