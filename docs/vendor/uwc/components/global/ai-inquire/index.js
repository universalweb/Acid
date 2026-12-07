/**
 * <i0-component name="ai-inquire" tag="ui-ai-inquire" version="2.1.2">
 *
 * NAME: ai-inquire
 * TAG: ui-ai-inquire
 * VERSION: 2.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A series of questions on ui-questionnaire. Each question is a step
 * with its own tab. Its question tabs are pills on a frosted bar at the
 * top and its actions sit on a frosted bar at the foot, and long
 * content scrolls under both. allowOther is on, so every question has
 * an Other row and a text field. Next stores the selected option, or
 * the typed text, and moves on. Finish lists the choices. Edit returns
 * to the questions. The last step emits ai-inquire:answer { answers,
 * value }.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-inquire
 *   .state.questions=${this.state.questions}
 *   @ai-inquire:answer=${this.handleAnswers}></ui-ai-inquire>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-inquire:answer detail.data is answers, value.
 * static state = {
 *   questions: [
 *     {
 *       id: 'ship',
 *       label: 'Ship the row?',
 *       items: [
 *         {
 *           value: 'yes',
 *           label: 'Yes',
 *         },
 *         {
 *           value: 'no',
 *           label: 'No',
 *         },
 *       ],
 *     },
 *   ],
 *   answer: '',
 * };
 * handleAnswers(domEvent) {
 *   const value = domEvent.detail.data.value;
 *   this.state.answer = Array.isArray(value) ? value.join(', ') : String(value);
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-inquire:answer { answers:array, value:string|array }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-questionnaire
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { isArray, isString } from 'uwc';
import { UIQuestionnaire } from 'uwc/questionnaire/index.js';
function optionRecord(option) {
	if (isString(option)) {
		return {
			value: option,
			label: option,
		};
	}
	const value = option?.value ?? '';
	return {
		value,
		label: option?.label ?? value,
	};
}
/*
 * A series of questions on ui-questionnaire. Each question is one step.
 * allowOther is on, so every question has an Other row and a text field.
 * Next stores the choice, or the typed text, and moves on. Finish lists
 * the choices. Edit returns to the questions. The last step emits
 * ai-inquire:answer.
 */
export class UIAiInquire extends UIQuestionnaire {
	static url = import.meta.url;
	static styles = {
		inquire: './index.css',
	};
	static state = {
		kind: 'step',
		// The question tabs ride a frosted bar as pills and the actions a frosted foot bar, and the content scrolls under both.
		glassBars: true,
		allowOther: true,
		showAnswers: true,
		allowEdit: true,
		question: '',
		mode: 'choice',
		placeholder: 'Enter a specific answer',
	};
	onConnect() {
		super.onConnect();
		this.seedQuestion();
	}
	seedQuestion() {
		const questions = this.state.questions;
		if (isArray(questions) && questions.length > 0) {
			return;
		}
		if (!this.state.question) {
			return;
		}
		const source = this.state.mode === 'text' ? [] : this.state.items;
		const items = [];
		const count = isArray(source) ? source.length : 0;
		for (let index = 0; index < count; index += 1) {
			items.push(optionRecord(source[index]));
		}
		this.state.questions = [
			{
				id: 'ask',
				label: this.state.question,
				items,
			},
		];
		if (this.state.placeholder) {
			this.state.otherPlaceholder = this.state.placeholder;
		}
	}
	complete() {
		super.complete();
		const answers = isArray(this.state.answers) ? this.state.answers.slice() : [];
		this.emit('ai-inquire:answer', {
			answers,
			value: answers.length === 1 ? (answers[0] || '') : answers,
		});
	}
}
customElements.define('ui-ai-inquire', UIAiInquire);
