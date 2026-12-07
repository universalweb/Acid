/**
 * <i0-component name="ai-edit" tag="ui-ai-edit" version="1.1.0">
 *
 * NAME: ai-edit
 * TAG: ui-ai-edit
 * VERSION: 1.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One file review on ui-ai-approval. Shows a unified diff. Accept and
 * Reject use that gate's lock and outcome, and review false leaves them
 * out. Open is an icon button at the end of the path line and stays
 * after a decision. The path is cut at its start. The host applies the
 * patch.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-edit .state.path=${'src/app.js'} .state.action=${'edited'} .state.patch=${'@@ -1 +1 @@\n-old\n+new'}></ui-ai-edit>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiEdit } from './index.js';
 *   const host = new UIAiEdit({ path: 'src/app.js', action: 'edited', patch: '' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-edit:accept { path:string, action:string }
 * ai-edit:reject { path:string, action:string }
 * ai-edit:open { path:string, action:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-approval
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import { UIAiApproval } from 'uwc/ai-approval/index.js';
import { isArray, isString } from 'uwc/core/utilities.js';
export function parseDiffLines(patch) {
	const text = isString(patch) ? patch : '';
	if (!text) {
		return [];
	}
	const raw = text.split('\n');
	const lines = [];
	const count = raw.length;
	for (let index = 0; index < count; index += 1) {
		const textLine = raw[index];
		lines.push({
			id: String(index),
			text: textLine,
			change: lineChange(textLine),
		});
	}
	return lines;
}
function lineChange(textLine) {
	if (textLine.startsWith('@@')) {
		return 'hunk';
	}
	if (textLine.startsWith('+++') || textLine.startsWith('---')) {
		return 'meta';
	}
	if (textLine.startsWith('+')) {
		return 'add';
	}
	if (textLine.startsWith('-')) {
		return 'remove';
	}
	return 'context';
}
/*
 * File review on the approval gate. The lock, the action row, and the
 * outcome belong to UIAiApproval. This class adds the diff and Open, an
 * icon button at the end of the path line that stays after a decision.
 * review false leaves the gate out: a change already made, or one with
 * nothing to decide, keeps its diff and Open.
 */
export class UIAiEdit extends UIAiApproval {
	static url = import.meta.url;
	static styles = {
		aiEdit: './index.css',
	};
	static state = {
		path: '',
		action: 'edited',
		patch: '',
		added: null,
		removed: null,
		lines: [],
		showSession: false,
		approveText: 'Accept',
		approveValue: 'accepted',
		review: true,
	};
	onConnect() {
		super.onConnect();
		this.observe('patch', this.syncLines);
		this.syncLines();
	}
	syncLines() {
		this.state.lines = parseDiffLines(this.state.patch);
	}
	hasPatch() {
		return isArray(this.state.lines) && this.state.lines.length > 0;
	}
	hidePatch() {
		return !this.hasPatch();
	}
	hideCounts() {
		return !this.countLabel();
	}
	// Each optional part is in the DOM only while it shows.
	countsPart() {
		if (this.hideCounts()) {
			return '';
		}
		return this.htmlElement`<span class="ai-edit-counts" data-shrink="0">${this.countLabel}</span>`;
	}
	diffPart() {
		if (this.hidePatch()) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-edit-diff">
				${this.list('lines', this.renderLine, this.lineKey)}
			</div>
		`;
	}
	emptyPart() {
		if (this.hasPatch()) {
			return '';
		}
		return this.htmlElement`<p class="ai-edit-empty">No diff</p>`;
	}
	countLabel() {
		const parts = [];
		if (Number.isFinite(this.state.added)) {
			parts.push(`+${this.state.added}`);
		}
		if (Number.isFinite(this.state.removed)) {
			parts.push(`−${this.state.removed}`);
		}
		return parts.join(' ');
	}
	get outcomeLabel() {
		if (this.state.decided === 'accepted') {
			return 'Accepted';
		}
		return super.outcomeLabel;
	}
	// Accept and Reject leave once decided, and never show when there is nothing to review.
	hideActionRow() {
		return this.state.review !== true || super.hideActionRow();
	}
	lineKey(line) {
		return line.id;
	}
	renderLine(line) {
		return this.htmlElement`
			<div class="ai-edit-line" data-change=${line.change}>${line.text}</div>
		`;
	}
	editPayload() {
		return {
			path: this.state.path,
			action: this.state.action,
		};
	}
	emitDecision(decision) {
		if (decision === 'accepted') {
			this.emit('ai-edit:accept', this.editPayload());
			return;
		}
		if (decision === 'rejected') {
			this.emit('ai-edit:reject', this.editPayload());
		}
	}
	handleOpen() {
		this.emit('ai-edit:open', {
			path: this.state.path,
			action: this.state.action,
		});
	}
	// The open button's name says which file it opens; its tooltip says Open.
	openLabel() {
		return `Open ${this.state.path}`;
	}
	render() {
		this.html`
			<section class="ai-edit" data-direction="column" data-gap="sm" data-action=${this.state.action} data-decided=${this.gateDecided}>
				<header class="ai-edit-head" data-direction="row" data-align="center" data-gap="sm">
					<span class="ai-edit-action" data-shrink="0">${this.state.action}</span>
					<span class="ai-edit-path truncate-start" data-flex="1" tooltip=${this.state.path} tooltipVerbatim><bdi>${this.state.path}</bdi></span>
					${this.countsPart}
					<ui-icon-button class="ai-edit-open" data-shrink="0"
						.state.icon=${'square-arrow-out-up-right'}
						.state.tooltip=${'Open'}
						.state.aria.label=${this.openLabel}
						.state.size=${'sm'}
						@click=${this.handleOpen}></ui-icon-button>
				</header>
				<div data-direction="column" data-gap="xs">
					${this.diffPart}
					${this.emptyPart}
				</div>
				${this.gateActions}
				${this.gateOutcome}
			</section>
		`;
	}
}
customElements.define('ui-ai-edit', UIAiEdit);
