/**
 * <i0-component name="ai-message" tag="ui-ai-message" version="1.6.2">
 *
 * NAME: ai-message
 * TAG: ui-ai-message
 * VERSION: 1.6.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One chat message. A head strip a shade apart names the author and the
 * time, the words sit in their own padded region on the strip's text
 * edge, and the actions, feedback and branch ride a foot toolbar.
 * Content is text unless kind is html. The foot is opt-in and stays out
 * while streaming.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-message
 *   .state.author=${'user'}
 *   .state.content=${'Quote a swap'}
 *   .state.time=${1750000000000}></ui-ai-message>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-icon
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/ai-branch/index.js';
import 'uwc/ai-feedback/index.js';
import 'uwc/ai-message-actions/index.js';
import 'uwc/ai-reasoning/index.js';
import 'uwc/copy-button/index.js';
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
import { authorLabel } from 'uwc/ai-identity/index.js';
import { textBlockRow, TextBlocks } from 'uwc/core/text/textBlocks.js';
import { formatLocaleTime } from 'uwc/core/time/locale.js';
import {
	messageHasActions,
	messageShowsBranch,
	messageShowsChrome,
	messageShowsFeedback,
	messageShowsHtml,
	messageShowsReasoning,
} from './parts.js';
// The glyph that stands for each known author. Any other author keeps its name in words.
const AUTHOR_ICONS = new Map([
	[
		'user',
		'user',
	],
	[
		'assistant',
		'sparkles',
	],
	[
		'system',
		'terminal',
	],
	[
		'tool',
		'wrench',
	],
]);
/*
 * `<ui-ai-message>` shows one chat row. `content` is text unless `kind` is
 * `html`, which paints that string as markup. The host owns the markup.
 * Drive it with `.author`, `.content`, `.kind`, and `.streaming`.
 * The chrome stays hidden while streaming.
 */
export class UIAiMessage extends WebComponent {
	static url = import.meta.url;
	static styles = {
		message: './index.css',
	};
	static state = {
		id: '',
		// `author` NOT `role`: `role` is a native Element ARIA-reflection property,
		// so a `.role=` binding sets the host attribute and silently misses state
		// (the native-prop-name footgun). OpenAI's user/assistant/system maps here.
		author: 'user',
		// '' and text show content as text. html paints content as markup.
		kind: '',
		content: '',
		// true hides the chrome. The text on screen is `content` either way.
		streaming: false,
		// The agent's thinking (bridge `reasoning_content`). Streams live into a
		// collapsible block ABOVE the answer, independent of the stream/settled
		// toggle; empty = no block.
		reasoning: '',
		// Empty leaves the reasoning block on its own display default.
		reasoningDisplay: '',
		reasoningDurationMs: 0,
		// Epoch ms (0 = no timestamp shown).
		time: 0,
		// Opt-in chrome. Empty / false / count < 2 renders nothing, so existing
		// rows stay as they are. The host sets these; there is no author rule.
		actions: [],
		rateable: false,
		feedback: '',
		branchIndex: 0,
		branchCount: 0,
	};
	get hasActions() {
		return messageHasActions(this.state);
	}
	get showsFeedback() {
		return messageShowsFeedback(this.state);
	}
	get showsBranch() {
		return messageShowsBranch(this.state);
	}
	get showsChrome() {
		return messageShowsChrome(this.state);
	}
	get hidesCopy() {
		if (this.state.streaming) {
			return true;
		}
		return this.hasActions;
	}
	get showsHtml() {
		return messageShowsHtml(this.state);
	}
	get bodyText() {
		if (this.showsHtml) {
			return '';
		}
		return this.state.content;
	}
	get bodyHtml() {
		if (!this.showsHtml) {
			return '';
		}
		return this.state.content;
	}
	get roleLabel() {
		return authorLabel(this.state.author);
	}
	get authorIcon() {
		return AUTHOR_ICONS.get(this.state.author) ?? '';
	}
	get timeLabel() {
		return formatLocaleTime(this.state.time);
	}
	// Set once the thinking block exists. Its literal keeps that one element from then on.
	reasoningBlockSeen = false;
	// The words as sealed blocks, so a streamed write lays out only the open block.
	bodyBlocks = new TextBlocks();
	onConnect() {
		super.onConnect();
		this.observe('reasoningDisplay', this.syncReasoningDisplay);
		this.observe('reasoning', this.watchReasoningBlock);
	}
	onRendered() {
		this.syncReasoningDisplay();
	}
	/*
	 * The thinking block is built the first time the message has reasoning, on a
	 * patch pass, which runs no onRendered. Until the block has been seen, each
	 * reasoning change waits a frame for that patch and pushes the display.
	 */
	watchReasoningBlock() {
		if (this.reasoningBlockSeen) {
			return;
		}
		this.nextFrame().then(() => {
			this.syncReasoningDisplay();
		});
	}
	syncReasoningDisplay() {
		const reasoning = this.findComponent('ui-ai-reasoning');
		if (!reasoning) {
			return;
		}
		this.reasoningBlockSeen = true;
		const display = this.state.reasoningDisplay;
		if (!display) {
			return;
		}
		reasoning.syncDisplay(display);
	}
	// Each optional part is in the DOM only while it shows.
	authorIconPart() {
		if (!this.authorIcon) {
			return '';
		}
		return this.htmlElement`<ui-icon class="ai-message-author" role="img" aria-label=${this.roleLabel} .state.name=${this.authorIcon} .state.size=${'sm'}></ui-icon>`;
	}
	roleLabelPart() {
		if (this.authorIcon) {
			return '';
		}
		return this.htmlElement`<span class="ai-message-role">${this.roleLabel}</span>`;
	}
	timePart() {
		if (!this.state.time) {
			return '';
		}
		return this.htmlElement`<time class="ai-message-time">${this.timeLabel}</time>`;
	}
	copyPart() {
		if (this.hidesCopy) {
			return '';
		}
		return this.htmlElement`<ui-copy-button class="ai-message-copy" .state.value=${this.state.content} .state.display=${'icon'} .state.text=${'Copy message'} tooltip="Copy message"></ui-copy-button>`;
	}
	reasoningPart() {
		if (!messageShowsReasoning(this.state)) {
			return '';
		}
		return this.htmlElement`<ui-ai-reasoning class="ai-message-reasoning" .state.text=${this.state.reasoning} .state.streaming=${this.state.streaming} .state.durationMs=${this.state.reasoningDurationMs}></ui-ai-reasoning>`;
	}
	textBodyPart() {
		if (this.showsHtml) {
			return '';
		}
		return this.htmlElement`<div class="ai-message-body">${this.bodyBlocksPart}</div>`;
	}
	bodyBlocksPart() {
		return this.each(this.bodyBlocks.rows(this.bodyText), textBlockRow);
	}
	htmlBodyPart() {
		if (!this.showsHtml) {
			return '';
		}
		return this.htmlElement`<div class="ai-message-body" data-html>^html${this.bodyHtml}</div>`;
	}
	actionsPart() {
		if (!this.hasActions) {
			return '';
		}
		return this.htmlElement`<ui-ai-message-actions .state.messageId=${this.state.id} .state.content=${this.state.content} .state.actions=${this.state.actions}></ui-ai-message-actions>`;
	}
	feedbackPart() {
		if (!this.showsFeedback) {
			return '';
		}
		return this.htmlElement`<ui-ai-feedback .state.messageId=${this.state.id} .state.value=${this.state.feedback}></ui-ai-feedback>`;
	}
	branchPart() {
		if (!this.showsBranch) {
			return '';
		}
		return this.htmlElement`<ui-ai-branch .state.index=${this.state.branchIndex} .state.count=${this.state.branchCount}></ui-ai-branch>`;
	}
	// The foot toolbar: a strip under the words that holds the actions, the feedback and the branch.
	chromePart() {
		if (!this.showsChrome) {
			return '';
		}
		return this.htmlElement`
			<footer class="ai-message-chrome" data-direction="row" data-align="center" data-gap="xs">
				${this.actionsPart}
				${this.feedbackPart}
				${this.branchPart}
			</footer>
		`;
	}
	/*
	 * The head is a strip a shade apart from the words, as a composer's top
	 * toolbar is: who wrote it, when, and its copy. The words sit in their own
	 * padded region under the strip's hairline, on the strip's text edge.
	 */
	render() {
		this.html`
			<div class="ai-message" data-direction="column" data-role=${this.state.author}>
				<header class="ai-message-head" data-direction="row" data-align="center" data-gap="xs">
					${this.authorIconPart}
					${this.roleLabelPart}
					${this.timePart}
					${this.copyPart}
				</header>
				<div class="ai-message-content" data-direction="column" data-gap="sm">
					${this.reasoningPart}
					${this.textBodyPart}
					${this.htmlBodyPart}
				</div>
				${this.chromePart}
			</div>
		`;
	}
}
customElements.define('ui-ai-message', UIAiMessage);
