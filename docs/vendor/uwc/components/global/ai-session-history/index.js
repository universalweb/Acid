/**
 * <i0-component name="ai-session-history" tag="ui-ai-session-history" version="1.3.0">
 *
 * NAME: ai-session-history
 * TAG: ui-ai-session-history
 * VERSION: 1.3.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Read-only chronological replay of a structured AI session.
 * ui-ai-session-entry dispatches message, tool-call, error, usage,
 * terminal, changed-files, plan, sources, approval, artifact, and
 * inquire. A missing kind is a message, and so is html or text. Parser
 * contract: SCHEMA.md.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-session-history .state=${this.state.history}></ui-ai-session-history>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   history: {
 *     session: {
 *       title: 'Ship the row',
 *       provider: 'local',
 *       model: 'note',
 *       startedAt: '2026-10-13T12:00:00Z',
 *     },
 *     entries: [
 *       {
 *         id: 'm1',
 *         kind: 'message',
 *         data: {
 *           author: 'user',
 *           content: 'Hello',
 *         },
 *       },
 *     ],
 *   },
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-02
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/ai-usage/index.js';
import 'uwc/text/index.js';
import { composeAria, WebComponent } from 'uwc';
import { TRANSCRIPT_LIST } from 'uwc/ai-transcript/listOptions.js';
import { formatLocaleStamp } from 'uwc/core/time/locale.js';
import { isEmpty, noValue } from 'uwc/core/utilities.js';
import { UIAiSessionEntry } from './entry.js';
/**
 * Read-only chronological replay. Blank-slate primitive — caller supplies
 * the schema v1 session. Not a live client; that is ui-ai-chat. The entries
 * are windowed with the transcript's list options, so a long replay mounts
 * only the rows in and near the view of the box that scrolls it.
 * @tag ui-ai-session-history
 */
export class UIAiSessionHistory extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aiSessionHistory: './index.css',
	};
	static state = {
		aria: {},
		schema: 1,
		session: {},
		totals: {},
		entries: [],
	};
	sessionTitle() {
		const title = this.state.session?.title;
		if (isEmpty(title)) {
			return '';
		}
		return String(title);
	}
	isTitleHidden() {
		return isEmpty(this.sessionTitle());
	}
	rangeLabel() {
		const session = this.state.session;
		if (noValue(session)) {
			return '';
		}
		const start = formatLocaleStamp(session.startedAt);
		const end = formatLocaleStamp(session.endedAt);
		if (!isEmpty(start) && !isEmpty(end)) {
			return `${start} – ${end}`;
		}
		return start || end;
	}
	isRangeHidden() {
		return isEmpty(this.rangeLabel());
	}
	isProviderHidden() {
		return isEmpty(this.state.session?.provider);
	}
	isModelHidden() {
		return isEmpty(this.state.session?.model);
	}
	isProjectHidden() {
		return isEmpty(this.state.session?.project);
	}
	isHeaderHidden() {
		return this.isTitleHidden() &&
			this.isProviderHidden() &&
			this.isModelHidden() &&
			this.isProjectHidden() &&
			this.isRangeHidden();
	}
	hasTotals() {
		const totals = this.state.totals;
		if (noValue(totals)) {
			return false;
		}
		return Number(totals.promptTokens) > 0 ||
			Number(totals.completionTokens) > 0 ||
			Number(totals.totalTokens) > 0 ||
			Number(totals.cost) > 0;
	}
	isTotalsHidden() {
		return !this.hasTotals();
	}
	/**
	 * The article name is the painted session title, or AI session.
	 * @returns {object} Normalized aria suffix map.
	 */
	sessionAria() {
		return composeAria({
			label: this.state.session?.title || 'AI session',
		}, this.state.aria, null);
	}
	// Each optional part is in the DOM only while the session has it.
	titlePart() {
		if (this.isTitleHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-text
				class="ai-session-title"
				.state.variant=${'body'}
				.state.weight=${'semibold'}
				.state.tone=${'muted'}
				.state.leadicon=${'history'}
				.state.text=${this.state.session?.title || ''}></ui-text>
		`;
	}
	providerPart() {
		if (this.isProviderHidden()) {
			return '';
		}
		return this.htmlElement`<span class="ai-session-meta-item">${this.state.session?.provider}</span>`;
	}
	modelPart() {
		if (this.isModelHidden()) {
			return '';
		}
		return this.htmlElement`<span class="ai-session-meta-item">${this.state.session?.model}</span>`;
	}
	projectPart() {
		if (this.isProjectHidden()) {
			return '';
		}
		return this.htmlElement`<span class="ai-session-meta-item">${this.state.session?.project}</span>`;
	}
	rangePart() {
		if (this.isRangeHidden()) {
			return '';
		}
		return this.htmlElement`<time class="ai-session-meta-item">${this.rangeLabel()}</time>`;
	}
	headerPart() {
		if (this.isHeaderHidden()) {
			return '';
		}
		return this.htmlElement`
			<header class="ai-session-head" data-direction="column" data-gap="xs">
				${this.titlePart}
				<p class="ai-session-meta" data-direction="row" data-wrap data-align="center" data-row-gap="xs" data-column-gap="sm">
					${this.providerPart}
					${this.modelPart}
					${this.projectPart}
					${this.rangePart}
				</p>
			</header>
		`;
	}
	totalsPart() {
		if (this.isTotalsHidden()) {
			return '';
		}
		return this.htmlElement`
			<footer class="ai-session-foot" data-direction="row" data-wrap data-align="center">
				<ui-ai-usage .state=${this.state.totals}></ui-ai-usage>
			</footer>
		`;
	}
	render() {
		this.html`
			<article class="ai-session" data-direction="column" data-gap="base" aria=${this.sessionAria}>
				${this.headerPart}
				<div class="ai-session-entries" data-direction="column" data-gap="md">${this.list('entries', UIAiSessionEntry, TRANSCRIPT_LIST)}</div>
				${this.totalsPart}
			</article>
		`;
	}
}
customElements.define('ui-ai-session-history', UIAiSessionHistory);
export { UIAiSessionEntry };
