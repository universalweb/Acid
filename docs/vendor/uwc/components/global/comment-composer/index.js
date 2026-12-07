/**
 * <i0-component name="comment-composer" tag="ui-comment-composer" version="1.1.0">
 *
 * NAME: comment-composer
 * TAG: ui-comment-composer
 * VERSION: 1.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-comment-composer — the box a comment is written in: a field that
 * grows with its words, a send button, and Cancel for a reply.
 * ui-comment-section sets one above its thread and ui-comment opens one
 * under the comment being answered.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-comment-composer .state.value=${this.state.draft} .state.name=${'Ada Lovelace'} .state.avatar=${'/images/robot-frien.jpg'}
 *     @comment-composer:input=${this.handleInput} @comment-composer:submit=${this.handleSubmit}></ui-comment-composer>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UICommentComposer } from './index.js';
 *   const composer = new UICommentComposer({ placeholder: 'Reply to Grace', submitText: 'Reply', showCancel: true });
 *   composer.addEventListener('comment-composer:submit', (domEvent) => {
 *     console.log(domEvent.detail.data.value);
 *     composer.state.value = '';
 *   });
 *   document.body.append(composer);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * comment-composer:input
 * comment-composer:submit
 * comment-composer:cancel
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-comment-section
 * ui-comment
 * ui-textarea
 * ui-avatar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/button/index.js';
import 'uwc/textarea/index.js';
import { ValueControl } from 'uwc';
import { blank } from 'uwc/core/format/text.js';
export class UICommentComposer extends ValueControl {
	static url = import.meta.url;
	static styles = {
		commentComposer: './index.css',
	};
	static state = {
		placeholder: 'Write a comment',
		// The words on the send button.
		submitText: 'Comment',
		// True adds Cancel before the send button: the box under a comment being answered.
		showCancel: false,
		// The writer. A name or a picture draws their face before the field.
		name: '',
		avatar: '',
		// True puts the caret in the field each time the box is shown.
		autoFocus: false,
		disabled: false,
	};
	onConnect() {
		super.onConnect();
		this.on('keydown', this.handleKeydown);
		this.focusWhenShown();
	}
	/* Every showing is a new connect, so a box that is taken out and put back takes the caret again. */
	async focusWhenShown() {
		if (this.state.autoFocus !== true) {
			return;
		}
		await this.lifecycle.whenMounted;
		this.focus();
	}
	focus() {
		this.findComponent('ui-textarea')?.focus();
	}
	draftText() {
		return String(this.state.value ?? '').trim();
	}
	faceHidden() {
		return blank(this.state.name) && blank(this.state.avatar);
	}
	// Nothing but spaces is nothing to send.
	sendDisabled() {
		return this.state.disabled === true || this.draftText() === '';
	}
	handleInput(domEvent) {
		this.state.value = domEvent.detail?.data?.value ?? '';
		this.emit('comment-composer:input', {
			value: this.state.value,
		});
	}
	/* Asks; the owner keeps the comment and empties the draft, or leaves the words to be sent again. */
	handleSubmit() {
		if (this.sendDisabled()) {
			return;
		}
		this.emit('comment-composer:submit', {
			value: this.draftText(),
		});
	}
	handleCancel() {
		this.emit('comment-composer:cancel', {});
	}
	/*
	 * Enter is a new line, so sending from the keyboard is Enter with Control
	 * or Command. Escape leaves a reply only while it is empty: a draft is not
	 * lost to one key.
	 */
	handleKeydown(domEvent) {
		if (domEvent.key === 'Enter' && (domEvent.metaKey || domEvent.ctrlKey)) {
			domEvent.preventDefault();
			this.handleSubmit();
			return;
		}
		if (domEvent.key === 'Escape' && this.state.showCancel === true && this.draftText() === '') {
			domEvent.preventDefault();
			this.handleCancel();
		}
	}
	// The face and Cancel are in the DOM only while they show.
	facePart() {
		if (this.faceHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="composer-face" data-shrink="0" aria-hidden="true">
				<ui-avatar .state.name=${this.state.name} .state.src=${this.state.avatar} .state.size=${'sm'}></ui-avatar>
			</span>
		`;
	}
	cancelPart() {
		if (this.state.showCancel !== true) {
			return '';
		}
		return this.htmlElement`<ui-button class="composer-cancel"
			.state.variant=${'ghost'}
			.state.size=${'sm'}
			.state.text=${'Cancel'}
			@button:click=${this.handleCancel}></ui-button>`;
	}
	render() {
		this.html`
			<div class="composer" data-direction="row" data-align="start" data-gap="sm">
				${this.facePart}
				<div class="composer-body" data-direction="row" data-wrap data-align="end" data-gap="sm" data-flex="1">
					<ui-textarea class="composer-field" data-grow data-basis="16rem"
						.state.value=${this.state.value}
						.state.placeholder=${this.state.placeholder}
						.state.aria.label=${this.state.placeholder}
						.state.rows=${1}
						.state.autoResize=${true}
						.state.disabled=${this.state.disabled === true}
						@textarea:input=${this.handleInput}></ui-textarea>
					<div class="composer-actions" data-direction="row" data-align="center" data-gap="xs">
						${this.cancelPart}
						<ui-button class="composer-send"
							.state.tone=${'primary'}
							.state.size=${'sm'}
							.state.text=${this.state.submitText}
							.state.disabled=${this.sendDisabled}
							@button:click=${this.handleSubmit}></ui-button>
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-comment-composer', UICommentComposer);
