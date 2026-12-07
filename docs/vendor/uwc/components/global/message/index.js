/**
 * <i0-component name="message" tag="ui-message" version="1.0.2">
 *
 * NAME: message
 * TAG: ui-message
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One row in a conversation: author, name, time, and alignment. text
 * composes a ui-text-message. Slotted content sits with it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-message
 *   .state.author=${'user'}
 *   .state.name=${'Ada'}
 *   .state.showAvatar=${true}
 *   .state.text=${'Ship it.'}
 *   .state.time=${this.state.sent}></ui-message>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   sent: 1750000000000,
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/text-message/index.js';
import { WebComponent } from 'uwc';
import { formatLocaleTime } from 'uwc/core/time/locale.js';
const AUTHORS = new Set([
	'user',
	'assistant',
	'system',
]);
function normalizeAuthor(author) {
	return AUTHORS.has(author) ? author : 'user';
}
export class UIMessage extends WebComponent {
	static url = import.meta.url;
	static styles = {
		message: './index.css',
	};
	static state = {
		author: 'user',
		/*
		 * Convenience only. When set, the row composes a ui-text-message around it
		 * — the common case, without making every caller mount the bubble by hand.
		 * Leave it empty and slot whatever the message actually contains.
		 */
		text: '',
		time: 0,
		tone: '',
		/* Display name. Falls back to the author role, so a log with real people
		   reads as their names rather than "You" thirty times. */
		name: '',
		/* Avatar image; initials come from `name` when there is none. */
		avatar: '',
		showAvatar: false,
		/*
		 * Which edge the message hangs from. 'auto' (default) puts the user on the
		 * end and everyone else on the start — the arrangement every chat client
		 * uses — while 'start' / 'end' force it for a log that reads in one column.
		 */
		align: 'auto',
		/* A run from one author drops the header and avatar, so it reads as one
		   turn rather than the same name stamped five times. */
		continued: false,
	};
	authorFlag() {
		return normalizeAuthor(this.state.author);
	}
	alignFlag() {
		const align = this.state.align;
		if (align === 'start' || align === 'end') {
			return align;
		}
		return this.authorFlag() === 'user' ? 'end' : 'start';
	}
	messageDirection() {
		return this.alignFlag() === 'end' ? 'row-reverse' : 'row';
	}
	columnAlign() {
		return this.alignFlag() === 'end' ? 'end' : null;
	}
	bodyAlign() {
		return this.alignFlag() === 'end' ? 'end' : 'start';
	}
	authorLabel() {
		const displayName = String(this.state.name ?? '').trim();
		if (displayName !== '') {
			return displayName;
		}
		const author = this.authorFlag();
		if (author === 'user') {
			return 'You';
		}
		if (author === 'assistant') {
			return 'Assistant';
		}
		return 'System';
	}
	timeLabel() {
		return formatLocaleTime(this.state.time);
	}
	hideTime() {
		return this.timeLabel() === '';
	}
	/* A continued message keeps its alignment but drops the identity chrome. */
	hideHead() {
		return this.state.continued === true;
	}
	// A continued row keeps its avatar, unseen (index.css), so its column lines up under the first message of the run.
	hideAvatar() {
		return this.state.showAvatar !== true;
	}
	/*
	 * The convenience bubble, only when there is text. A caller that slots its
	 * own content and sets no text gets no stray empty box.
	 */
	renderText() {
		if (String(this.state.text ?? '').trim() === '') {
			return '';
		}
		return this.htmlElement`<ui-text-message
			.state.text=${this.state.text}
			.state.side=${this.alignFlag()}
			.state.tone=${this.state.tone || 'default'}></ui-text-message>`;
	}
	avatarPart() {
		if (this.hideAvatar()) {
			return '';
		}
		return this.htmlElement`<ui-avatar class="message-avatar"
			.state.src=${this.state.avatar}
			.state.name=${this.authorLabel}
			.state.size=${'sm'}></ui-avatar>`;
	}
	timePart() {
		if (this.hideTime()) {
			return '';
		}
		return this.htmlElement`<time class="message-time">${this.timeLabel}</time>`;
	}
	headPart() {
		if (this.hideHead()) {
			return '';
		}
		return this.htmlElement`<header class="message-head"
			data-direction=${this.messageDirection}
			data-align=${'baseline'}
			data-gap=${'md'}>
			<span class="message-author">${this.authorLabel}</span>
			${this.timePart}
		</header>`;
	}
	render() {
		this.html`
			<article class="message"
				data-author=${this.authorFlag}
				data-direction=${this.messageDirection}
				data-align=${'end'}
				data-gap=${'xs'}
				data-tone=${this.state.tone || 'default'}
				?data-continued=${this.state.continued === true}>
				${this.avatarPart}
				<div class="message-column"
					data-direction=${'column'}
					data-gap=${'2xs'}
					data-align=${this.columnAlign}>
					${this.headPart}
					<div class="message-body"
						data-direction=${'column'}
						data-align=${this.bodyAlign}
						data-gap=${'xs'}>
						${this.renderText}
						<slot></slot>
					</div>
				</div>
			</article>
		`;
	}
}
customElements.define('ui-message', UIMessage);
