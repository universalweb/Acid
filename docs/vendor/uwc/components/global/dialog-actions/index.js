/**
 * <i0-component name="dialog-actions" tag="ui-dialog-actions" version="2.2.3">
 *
 * NAME: dialog-actions
 * TAG: ui-dialog-actions
 * VERSION: 2.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The answer row of a dialog: Cancel, an optional alternate answer and
 * the action button, each emitting its own event.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-dialog-actions
 *   .state.actionLabel=${'Delete'}
 *   .state.tone=${'danger'}
 *   @dialog-actions:cancel=${this.handleCancel}
 *   @dialog-actions:action=${this.handleDelete}></ui-dialog-actions>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // dialog-actions:cancel and dialog-actions:action carry no detail.data fields.
 * static state = {
 *   choice: '',
 * };
 * handleCancel(domEvent) {
 *   this.state.choice = 'cancel';
 * }
 * handleDelete(domEvent) {
 *   this.state.choice = 'delete';
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * dialog-actions:action
 * dialog-actions:alternate
 * dialog-actions:cancel
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-confirm-popup
 * ui-alert-dialog
 * ui-task-edit
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/field/index.js';
import 'uwc/input/index.js';
import { WebComponent } from 'uwc';
import { fillText } from 'uwc/core/format/text.js';
import { holdDuration } from 'uwc/core/gestures/holdPress.js';
export class UIDialogActions extends WebComponent {
	static url = import.meta.url;
	static styles = {
		dialogActions: './index.css',
	};
	static state = {
		actionLabel: 'Continue',
		cancelLabel: 'Cancel',
		// ui-button leadicon names for the two answers.
		actionIcon: '',
		cancelIcon: '',
		// The action button's tone. The cancel button stays outline, in cancelTone.
		tone: 'primary',
		cancelTone: 'neutral',
		// Type-to-confirm: the action stays disabled until these words are typed.
		requireText: '',
		// The field label. {0} is the words to type.
		typePrompt: 'Type "{0}" to confirm',
		// What the user has typed so far. reset() clears it for the next prompt.
		typedText: '',
		// Hold-to-confirm: milliseconds the action must stay pressed. 0 answers on a click.
		hold: 0,
		// The hold hint and the action button's description while a hold is required.
		holdHint: 'Press and hold to confirm',
		// A third answer between Cancel and the action, such as Archive beside Delete. Empty draws none.
		alternateLabel: '',
		alternateIcon: '',
		alternateTone: 'neutral',
	};
	// Outer spaces are forgiven, so a pasted trailing space does not block the answer.
	typedMatches() {
		return this.state.typedText.trim() === this.state.requireText;
	}
	actionBlocked() {
		return this.state.requireText !== '' && !this.typedMatches();
	}
	confirmPrompt() {
		return fillText(this.state.typePrompt, this.state.requireText);
	}
	holdsAction() {
		return holdDuration(this.state.hold) > 0;
	}
	// The action button's description while a hold is required. Empty removes it.
	holdDescription() {
		return this.holdsAction() ? this.state.holdHint : '';
	}
	/**
	 * Clear what the last prompt left behind. An owner calls it when a new prompt opens.
	 * @returns {void}
	 */
	reset() {
		this.state.typedText = '';
		this.refs.action?.cancelHold();
	}
	/**
	 * The control an owner focuses when its prompt opens. The owner passes its
	 * own settings: its template copies them onto this row only on the next
	 * patch, after a focus move made in the same tick.
	 * @param {{ defaultFocus?: string, tone?: string }} settings - defaultFocus 'action', 'cancel' or 'alternate'; empty is cancel for a danger tone, else the action.
	 * @returns {HTMLElement|null} The cancel, alternate or action button.
	 */
	firstFocusTarget(settings) {
		if (settings.requireText) {
			return this.refs.typed ?? null;
		}
		const choice = settings.defaultFocus;
		if (choice === 'action' || choice === 'cancel' || choice === 'alternate') {
			return this.refs[choice] ?? null;
		}
		return settings.tone === 'danger' ? this.refs.cancel : this.refs.action;
	}
	handleCancel() {
		this.emit('dialog-actions:cancel', {});
	}
	// The alternate answers on a plain press: the hold and the typed words guard the action only.
	handleAlternate() {
		this.emit('dialog-actions:alternate', {});
	}
	/*
	 * With a hold, the button answers only when the press has lasted, or on a
	 * click with no press at all: ui-button's hold owns that (core
	 * gestures/holdPress.js), so this is the answer either way.
	 */
	handleAction() {
		if (this.actionBlocked()) {
			return;
		}
		this.emit('dialog-actions:action', {});
	}
	handleTyped(domEvent) {
		this.state.typedText = String(domEvent.detail?.data?.value ?? '');
	}
	// Enter in the field answers, as a form's submit would, once the words match. A hold needs the button.
	handleTypedKey(domEvent) {
		if (domEvent.key !== 'Enter' || domEvent.isComposing === true || this.actionBlocked() || this.holdsAction()) {
			return;
		}
		domEvent.preventDefault();
		this.handleAction();
	}
	/*
	 * The confirm field stays a hidden attribute (keep:focus): an owner focuses
	 * refs.typed in the tick it opens (firstFocusTarget), before this row's
	 * requireText patch lands, so a part would be missing or stale then.
	 */
	render() {
		this.html`
			<div class="dialog-actions" data-direction="column" data-gap="md">
				<ui-field class="dialog-actions-confirm" .state.label=${this.confirmPrompt} .state.size=${'sm'} ?hidden=${!this.state.requireText}>
					<ui-input
						#typed
						spellcheck="false"
						.state.value=${this.state.typedText}
						.state.size=${'sm'}
						.state.autocomplete=${'off'}
						@input:input=${this.handleTyped}
						@keydown=${this.handleTypedKey}></ui-input>
				</ui-field>
				<div class="dialog-actions-row" data-direction="row" data-wrap data-justify="end" data-align="center" data-gap="sm">
					${this.holdHintPart}
					<ui-button
						#cancel
						.state.text=${this.state.cancelLabel}
						.state.leadicon=${this.state.cancelIcon}
						.state.variant=${'outline'}
						.state.tone=${this.state.cancelTone}
						.state.size=${'sm'}
						@button:click=${this.handleCancel}></ui-button>
					${this.alternateButton}
					<ui-button
						#action
						.state.text=${this.state.actionLabel}
						.state.leadicon=${this.state.actionIcon}
						.state.tone=${this.state.tone}
						.state.size=${'sm'}
						.state.disabled=${this.actionBlocked}
						.state.hold=${this.state.hold}
						.state.aria.description=${this.holdDescription}
						@button:click=${this.handleAction}></ui-button>
				</div>
			</div>
		`;
	}
	// The hold hint is in the DOM only while the action asks for a hold.
	holdHintPart() {
		if (!this.state.hold) {
			return '';
		}
		return this.htmlElement`<span class="dialog-actions-hint" data-flex="1">${this.state.holdHint}</span>`;
	}
	// The alternate answer is drawn only while it has words, so a two-answer row holds two buttons.
	alternateButton() {
		if (!this.state.alternateLabel) {
			return '';
		}
		return this.htmlElement`
			<ui-button
				#alternate
				.state.text=${this.state.alternateLabel}
				.state.leadicon=${this.state.alternateIcon}
				.state.variant=${'outline'}
				.state.tone=${this.state.alternateTone}
				.state.size=${'sm'}
				@button:click=${this.handleAlternate}></ui-button>
		`;
	}
}
customElements.define('ui-dialog-actions', UIDialogActions);
