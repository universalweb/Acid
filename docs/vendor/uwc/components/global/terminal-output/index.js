/**
 * <i0-component name="terminal-output" tag="ui-terminal-output" version="1.3.5">
 *
 * NAME: terminal-output
 * TAG: ui-terminal-output
 * VERSION: 1.3.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Run-in-terminal row: command, streamed plain-text output, and
 * outcome.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-terminal-output .state.command=${'npm test'} .state.cwd=${'~/uwc'} .state.status=${'done'} .state.exitCode=${0} .state.durationMs=${840} .state.expanded=${true}></ui-terminal-output>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UITerminalOutput } from './index.js';
 *   const host = new UITerminalOutput();
 *   host.state.command = 'npm test';
 *   host.state.status = 'running';
 *   host.appendOutput('ok 1\n');
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * terminal-output:stop { callId:string, command:string }
 * terminal-output:rerun { callId:string, command:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-02
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/ai-approval/index.js';
import 'uwc/button/index.js';
import 'uwc/copy-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import { WebComponent } from 'uwc';
import { aiStatusView } from 'uwc/ai-tool-call/status.js';
import { rafCoalesce, rafCoalesceCancel } from 'uwc/core/dom/rafCoalesce.js';
import { StickToBottom } from 'uwc/core/dom/stickToBottom.js';
import { textBlockRow, TextBlocks } from 'uwc/core/text/textBlocks.js';
import { isString, upperFirst } from 'uwc/core/utilities.js';
import { stripAnsi } from './stripAnsi.js';
const TERMINAL_VERBS = new Map([
	['approval', 'Run in terminal'],
	['running', 'Running'],
	['done', 'Ran'],
	['error', 'Failed'],
	['cancelled', 'Cancelled'],
]);
function terminalVerb(runStatus, exitCode) {
	if (!runStatus) {
		return '';
	}
	const token = String(runStatus);
	if (token === 'error' && Number.isFinite(exitCode)) {
		return `Failed (exit ${exitCode})`;
	}
	const verb = TERMINAL_VERBS.get(token);
	if (verb) {
		return verb;
	}
	return upperFirst(token);
}
export class UITerminalOutput extends WebComponent {
	static url = import.meta.url;
	static styles = {
		chatRow: '../../core/dom/chat-row.css',
		aiTerminal: './index.css',
	};
	static state = {
		command: '',
		cwd: '',
		output: '',
		status: '',
		exitCode: null,
		durationMs: null,
		expanded: false,
		callId: '',
		// false leaves Rerun and Stop out for a host that cannot act on them, such as a read-only log.
		rerunnable: true,
		stoppable: true,
	};
	stick = new StickToBottom();
	displaySource = null;
	displayText = '';
	// The output as sealed blocks, so a streamed chunk lays out only the open block.
	outputBlocks = new TextBlocks();
	onConnect() {
		super.onConnect();
		this.observe('output', this.scheduleFollow);
	}
	onDisconnect() {
		rafCoalesceCancel(this);
	}
	// The follow reads the pane's height. Chunks that land within a frame share one read.
	scheduleFollow() {
		rafCoalesce(this, this.followOutput);
	}
	get statusIcon() {
		return aiStatusView(this.state.status).icon;
	}
	get statusSpins() {
		return aiStatusView(this.state.status).spin === true;
	}
	get statusTone() {
		return aiStatusView(this.state.status).tone;
	}
	get statusIconHidden() {
		return !this.state.status;
	}
	get statusVerb() {
		return terminalVerb(this.state.status, this.state.exitCode);
	}
	get stopHidden() {
		return this.state.stoppable === false || this.state.status !== 'running';
	}
	get cwdHidden() {
		return !this.state.cwd;
	}
	get bodyInert() {
		return this.state.expanded !== true;
	}
	get expandedFlag() {
		if (this.state.expanded === true) {
			return 'true';
		}
		return 'false';
	}
	get outputText() {
		const raw = this.state.output;
		if (!isString(raw)) {
			return '';
		}
		if (raw === this.displaySource) {
			return this.displayText;
		}
		this.displaySource = raw;
		this.displayText = stripAnsi(raw);
		return this.displayText;
	}
	approvalView() {
		if (this.state.status !== 'approval') {
			return '';
		}
		return this.htmlElement`<ui-ai-approval .state.name=${'run_in_terminal'} .state.callId=${this.state.callId}></ui-ai-approval>`;
	}
	get outputHidden() {
		return this.outputText.length === 0;
	}
	durationText() {
		const durationMs = this.state.durationMs;
		if (!Number.isFinite(durationMs)) {
			return '';
		}
		if (durationMs < 1000) {
			return `${durationMs}ms`;
		}
		const seconds = Math.round(durationMs / 100) / 10;
		return `${seconds}s`;
	}
	metaText() {
		const parts = [];
		const code = this.state.exitCode;
		if (this.state.status === 'done' && Number.isFinite(code)) {
			parts.push(`exit ${code}`);
		}
		const duration = this.durationText();
		if (duration) {
			parts.push(duration);
		}
		return parts.join(' · ');
	}
	get metaHidden() {
		return !this.metaText();
	}
	followOutput() {
		if (this.state.status !== 'running') {
			return;
		}
		this.stick.follow(this.outputBox());
	}
	handleOutputScroll() {
		this.stick.noteScroll(this.outputBox());
	}
	/**
	 * The output pane, or null while it is out of the DOM (no output): a part
	 * that is out keeps its cached root, so the ref alone would answer a stale one.
	 * @returns {HTMLElement|null} The pane, or null.
	 */
	outputBox() {
		return this.outputHidden ? null : this.refs.output ?? null;
	}
	handleToggle() {
		this.state.expanded = this.state.expanded !== true;
	}
	handleStop() {
		this.emit('terminal-output:stop', {
			callId: this.state.callId,
			command: this.state.command,
		});
	}
	get rerunHidden() {
		if (this.state.rerunnable === false) {
			return true;
		}
		const status = this.state.status;
		if (status === 'done' || status === 'error' || status === 'cancelled') {
			return false;
		}
		return true;
	}
	handleRerun() {
		this.emit('terminal-output:rerun', {
			callId: this.state.callId,
			command: this.state.command,
		});
	}
	appendOutput(chunk) {
		if (!isString(chunk) || chunk.length === 0) {
			return;
		}
		const current = isString(this.state.output) ? this.state.output : '';
		this.state.output = current + chunk;
	}
	statusIconPart() {
		if (this.statusIconHidden) {
			return '';
		}
		return this.htmlElement`<ui-icon class="ai-terminal-status-icon" data-shrink="0" .state.name=${this.statusIcon} .state.size=${'xs'} .state.spin=${this.statusSpins}></ui-icon>`;
	}
	metaPart() {
		if (this.metaHidden) {
			return '';
		}
		return this.htmlElement`<span class="ai-terminal-meta">${this.metaText}</span>`;
	}
	stopPart() {
		if (this.stopHidden) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="ai-terminal-stop" data-shrink="0" .state.icon=${'square'} .state.size=${'xs'} .state.tone=${'danger'} .state.tooltip=${'Stop'} @icon-button:click=${this.handleStop}></ui-icon-button>`;
	}
	rerunPart() {
		if (this.rerunHidden) {
			return '';
		}
		return this.htmlElement`<ui-button class="ai-terminal-rerun" data-shrink="0" .state.text=${'Rerun'} .state.variant=${'ghost'} .state.size=${'xs'} @button:click=${this.handleRerun}></ui-button>`;
	}
	cwdPart() {
		if (this.cwdHidden) {
			return '';
		}
		return this.htmlElement`<span class="ai-terminal-cwd">${this.state.cwd}</span>`;
	}
	outputPart() {
		if (this.outputHidden) {
			return '';
		}
		return this.htmlElement`<div #output class="ai-terminal-output" @scroll=${this.handleOutputScroll}>${this.outputBlocksPart}</div>`;
	}
	outputBlocksPart() {
		return this.each(this.outputBlocks.rows(this.outputText), textBlockRow);
	}
	copyOutputPart() {
		if (this.outputHidden) {
			return '';
		}
		return this.htmlElement`<ui-copy-button .state.value=${this.outputText} .state.display=${'both'} .state.text=${'Copy output'} .state.variant=${'ghost'} .state.size=${'xs'} .state.toast=${true} .state.toastMessage=${'Output copied'}></ui-copy-button>`;
	}
	render() {
		this.html`
			<section class="ai-terminal" data-chat-row data-status=${this.state.status} data-tone=${this.statusTone} ?data-expanded=${this.state.expanded}>
				<div class="ai-terminal-summary" data-chat-summary data-direction="row" data-align="stretch">
					<button type="button" class="ai-terminal-toggle" data-chat-toggle data-direction="row" data-align="center" data-gap="sm" data-flex="1" aria-expanded=${this.expandedFlag} @click=${this.handleToggle}>
						<ui-icon class="ai-terminal-mark" data-shrink="0" .state.name=${'terminal'} .state.size=${'sm'}></ui-icon>
						<span class="ai-terminal-state" data-direction="row" data-inline data-align="center" data-gap="xs" data-shrink="0">
							${this.statusIconPart}
							<span class="ai-terminal-verb">${this.statusVerb}</span>
						</span>
						<code class="ai-terminal-command truncate" data-flex="1">${this.state.command}</code>
						${this.metaPart}
						<ui-icon class="ai-terminal-chevron" data-chat-chevron data-shrink="0" .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
					</button>
					${this.stopPart}
					${this.rerunPart}
				</div>
				<div class="ai-terminal-body" data-chat-body data-collapse ?data-open=${this.state.expanded} ?inert=${this.bodyInert}>
					<div class="ai-terminal-body-inner" data-chat-body-inner data-collapse-inner>
						<div class="ai-terminal-body-pad" data-chat-pad data-direction="column" data-gap="md">
							<div class="ai-terminal-screen" data-direction="column" data-gap="xs">
								<div class="ai-terminal-prompt" data-direction="row" data-align="baseline" data-gap="sm">
									${this.cwdPart}
									<span class="ai-terminal-sigil">$</span>
									<code class="ai-terminal-prompt-command" data-flex="1">${this.state.command}</code>
								</div>
								${this.outputPart}
							</div>
							${this.approvalView}
							<div class="ai-terminal-actions" data-direction="row" data-wrap data-gap="xs">
								<ui-copy-button .state.value=${this.state.command} .state.display=${'both'} .state.text=${'Copy command'} .state.variant=${'ghost'} .state.size=${'xs'} .state.toast=${true} .state.toastMessage=${'Command copied'}></ui-copy-button>
								${this.copyOutputPart}
							</div>
						</div>
					</div>
				</div>
			</section>
		`;
	}
}
customElements.define('ui-terminal-output', UITerminalOutput);
