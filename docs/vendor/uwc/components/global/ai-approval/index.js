/**
 * <i0-component name="ai-approval" tag="ui-ai-approval" version="1.3.3">
 *
 * NAME: ai-approval
 * TAG: ui-ai-approval
 * VERSION: 1.3.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A gate for a pending tool call. The parent supplies the name, the
 * summary, and the arguments. Approve, Reject, and Allow for session
 * write decided and emit ai-approval:decision. The first decision wins.
 * The card takes the width of what holds it: a flex or grid parent may
 * shrink it, the head wraps the tool name under the title, and the
 * arguments toolbar and the choices wrap in a narrow column.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-approval
 *   .state.name=${'sendFunds'}
 *   .state.summary=${'Send 100 VIAT'}
 *   .state.callId=${'call-1'}
 *   .state.args=${this.state.callArgs}
 *   .state.decided=${this.state.decision}
 *   @ai-approval:decision=${this.handleDecision}></ui-ai-approval>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-approval:decision detail.data is decision, name, callId.
 * // The gate writes decided. The handler writes the parent's key.
 * static state = {
 *   decision: '',
 *   callArgs: {
 *     to: 'ada',
 *   },
 * };
 * handleDecision(domEvent) {
 *   this.state.decision = domEvent.detail.data.decision;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-approval:decision { decision:string, name:string, callId:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/icon/index.js';
import 'uwc/json-inspector/index.js';
import { WebComponent } from 'uwc';
export class UIAiApproval extends WebComponent {
	static url = import.meta.url;
	static styles = {
		approval: './index.css',
	};
	static state = {
		name: '',
		callId: '',
		summary: '',
		args: null,
		decided: '',
		showSession: true,
		approveText: 'Approve',
		rejectText: 'Reject',
		sessionText: 'Allow for session',
		approveValue: 'approved',
		rejectValue: 'rejected',
	};
	get hasArgs() {
		return this.state.args !== null && this.state.args !== undefined;
	}
	get outcomeIcon() {
		if (this.state.decided === 'rejected') {
			return 'circle-x';
		}
		return 'circle-check';
	}
	get outcomeLabel() {
		if (this.state.decided === 'session') {
			return 'Allowed for session';
		}
		if (this.state.decided === 'approved') {
			return 'Approved';
		}
		return 'Rejected';
	}
	isDecided() {
		return Boolean(this.state.decided);
	}
	hideActionRow() {
		return this.isDecided();
	}
	hideDecisionButtons() {
		return this.isDecided();
	}
	hideSessionAction() {
		if (this.isDecided()) {
			return true;
		}
		return this.state.showSession !== true;
	}
	hideOutcome() {
		return !this.isDecided();
	}
	gateDecided() {
		return this.state.decided || 'pending';
	}
	// The tone the gate reads in: waiting, refused, or allowed in any way.
	decisionTone() {
		const decided = this.state.decided;
		if (!decided) {
			return 'warning';
		}
		if (decided === 'rejected' || decided === this.state.rejectValue) {
			return 'danger';
		}
		return 'success';
	}
	handleApprove() {
		this.decide(this.state.approveValue);
	}
	handleSession() {
		this.decide('session');
	}
	handleReject() {
		this.decide(this.state.rejectValue);
	}
	decide(decision) {
		// First decision wins; a settled gate never re-fires.
		if (this.isDecided()) {
			return;
		}
		this.state.decided = decision;
		this.emitDecision(decision);
	}
	emitDecision(decision) {
		this.emit('ai-approval:decision', {
			decision,
			name: this.state.name,
			callId: this.state.callId,
		});
	}
	gateExtra() {
		return '';
	}
	// Each optional part is in the DOM only while it shows.
	approvePart() {
		if (this.hideDecisionButtons()) {
			return '';
		}
		return this.htmlElement`<ui-button .state.text=${this.state.approveText} .state.variant=${'solid'} .state.tone=${'success'} .state.size=${'sm'} @button:click=${this.handleApprove}></ui-button>`;
	}
	sessionPart() {
		if (this.hideSessionAction()) {
			return '';
		}
		return this.htmlElement`<ui-button .state.text=${this.state.sessionText} .state.variant=${'outline'} .state.tone=${'success'} .state.size=${'sm'} @button:click=${this.handleSession}></ui-button>`;
	}
	rejectPart() {
		if (this.hideDecisionButtons()) {
			return '';
		}
		return this.htmlElement`<ui-button .state.text=${this.state.rejectText} .state.variant=${'ghost'} .state.tone=${'danger'} .state.size=${'sm'} @button:click=${this.handleReject}></ui-button>`;
	}
	gateActions() {
		if (this.hideActionRow()) {
			return '';
		}
		return this.htmlElement`
			<footer class="ai-approval-actions" data-direction="row" data-wrap data-gap="sm">
				${this.approvePart}
				${this.sessionPart}
				${this.rejectPart}
				${this.gateExtra}
			</footer>
		`;
	}
	gateOutcome() {
		if (this.hideOutcome()) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-approval-outcome" data-direction="row" data-inline data-align="center" data-gap="xs" data-tone=${this.decisionTone}>
				<ui-icon .state.name=${this.outcomeIcon} .state.size=${'xs'}></ui-icon>
				<span>${this.outcomeLabel}</span>
			</div>
		`;
	}
	summaryPart() {
		if (!this.state.summary) {
			return '';
		}
		return this.htmlElement`<p class="ai-approval-summary">${this.state.summary}</p>`;
	}
	argsPart() {
		if (!this.hasArgs) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-approval-args">
				<ui-json-inspector .data=${this.state.args} .state.expandDepth=${1} .state.rootLabel=${'args'}></ui-json-inspector>
			</div>
		`;
	}
	render() {
		this.html`
			<section class="ai-approval" data-direction="column" data-gap="md" data-decided=${this.gateDecided} data-tone=${this.decisionTone}>
				<header class="ai-approval-head" data-direction="row" data-wrap data-align="center" data-gap="sm">
					<ui-icon class="ai-approval-icon" .state.name=${'circle-alert'} .state.size=${'sm'}></ui-icon>
					<span class="ai-approval-title">Approval required</span>
					<code class="ai-approval-name">${this.state.name}</code>
				</header>
				${this.summaryPart}
				${this.argsPart}
				${this.gateActions}
				${this.gateOutcome}
			</section>
		`;
	}
}
customElements.define('ui-ai-approval', UIAiApproval);
