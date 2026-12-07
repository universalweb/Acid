/*
 * ConfirmBase — the prompt ui-alert-dialog and ui-confirm-popup share: one
 * ui-dialog in two places, modal in both. In the middle of the view it is a
 * window over the dimmed page: the question in its title bar beside the close
 * button, and the description and the answers in its body. At its anchor it
 * is the popover's compact card (uwc/popover/card.js): the icon and the
 * question on one row, then the description and the answers, in glass, grown
 * out of the anchor, over a clear backdrop that takes a press outside as a
 * cancel. The page is inert while either shows, so a prompt asked from inside
 * an open modal dialog sits over it and takes its presses.
 *
 * A prompt ends in one answer event: <prefix>:action, <prefix>:alternate (the
 * third answer this.choose draws) or <prefix>:cancel. The close button, a
 * press outside and Escape are each a cancel. <prefix>:close follows once the
 * leave has played. A close from a script answers nothing.
 *
 * ask(prompt, anchor) shows one prompt with its place: this.confirm() asks
 * every prompt on the page-wide ui-alert-dialog through it
 * (core/dialogs/confirm.js). Not a custom element.
 *
 * Author: Thomas Marchi
 * Date: 2026-11-18
 */
import 'uwc/dialog-actions/index.js';
import { composeAria } from 'uwc';
import { FOCUS_IN_PLACE } from 'uwc/core/dom/focus.js';
import { UIDialog } from 'uwc/dialog/index.js';
import {
	capToRoom, CARD_ARROW_INSET, CARD_CLOSE_MS, CARD_OPEN_MS, popoverCard,
} from 'uwc/popover/card.js';
// The answers a prompt can end in.
const ANSWERS = new Set([
	'action',
	'alternate',
	'cancel',
]);
/*
 * The look of each place. ask() writes every key of the place it takes, so
 * the look of one place never carries into the other on the page-wide prompt.
 * In the middle: a window over the dimmed page, answered only by its buttons,
 * its close button or Escape.
 */
export const CENTER_LOOK = {
	placement: 'center',
	style: 'solid',
	backdrop: '',
	entrance: '',
	closeOnBackdrop: false,
};
// At its anchor: the compact glass card grown out of the anchor, over a clear backdrop that takes a press outside as a cancel.
export const ANCHOR_LOOK = {
	placement: 'anchor',
	style: 'glass',
	backdrop: 'clear',
	entrance: 'grow',
	closeOnBackdrop: true,
};
export class ConfirmBase extends UIDialog {
	static url = import.meta.url;
	static styles = {
		popoverCard: '../popover/card.css',
		alertDialog: './index.css',
	};
	static state = {
		...CENTER_LOOK,
		// Modal in both places: the page waits on the answer.
		mode: 'modal',
		// The question names what it is about, so it wraps and reads whole on a narrow screen.
		headingWrap: true,
		showClose: true,
		description: '',
		// ui-icon name painted before the question on the card at its anchor.
		icon: '',
		actionLabel: 'Continue',
		cancelLabel: 'Cancel',
		// ui-button leadicon names for the two answers.
		actionIcon: '',
		cancelIcon: '',
		// The action button's tone. The cancel button stays outline, in cancelTone.
		tone: 'danger',
		cancelTone: 'neutral',
		// First focus: 'action', 'cancel' or 'alternate'. Empty is cancel for a danger tone, else the action. A requireText starts focus in its field.
		defaultFocus: '',
		// Type-to-confirm words. While set, the action waits for them.
		requireText: '',
		// The field label. {0} is the words to type.
		typePrompt: 'Type "{0}" to confirm',
		// Hold-to-confirm: milliseconds the action must stay pressed. 0 answers on a click.
		hold: 0,
		// The hold hint and the action button's description while a hold is required.
		holdHint: 'Press and hold to confirm',
		// A third answer between Cancel and the action (this.choose). Empty draws none.
		alternateLabel: '',
		alternateIcon: '',
		alternateTone: 'neutral',
	};
	// True once the prompt showing has its answer, so it ends in one answer event.
	answered = false;
	// Every ask and every withdraw takes the next turn, so an ask still waiting on a leave or a frame does nothing once a newer one or a withdraw has come.
	askTurn = 0;
	// An open asked for while the last prompt leaves: it shows once that leave has played.
	openAfterLeave = false;
	// An ask's wait for the leave in flight (leaveDone), settled once the leave has played.
	leaveWait = null;
	onDisconnect() {
		super.onDisconnect();
		this.openAfterLeave = false;
		this.settleLeave();
	}
	/**
	 * Show one prompt at its place. A prompt asked while the last one leaves
	 * shows once that leave has played. One asked while a prompt shows takes
	 * that card: its words land in it, and a new anchor moves the card there in
	 * one box morph. One that takes over at the other place closes there first
	 * and opens at its own.
	 * @param {object} promptState - The prompt's state: heading, description, the answer keys, icon, defaultFocus, side, align and showArrow.
	 * @param {Element|null} anchor - The element to ask beside, or null for the middle of the view.
	 * @returns {Promise<boolean>} True when this prompt showed; false when a newer ask or a withdraw took its turn.
	 */
	async ask(promptState, anchor) {
		const place = anchor ? {
			...ANCHOR_LOOK,
			anchor,
		} : {
			...CENTER_LOOK,
			anchor: null,
		};
		if (this.dialogShowing() && this.state.placement !== place.placement) {
			this.close();
		}
		this.askTurn += 1;
		const turn = this.askTurn;
		await this.leaveDone();
		if (turn !== this.askTurn) {
			return false;
		}
		// A card that shows takes the words where it stands, and moves once they have rendered, so the morph measures the new card.
		const moves = this.dialogShowing();
		this.assignState(moves ? promptState : {
			...promptState,
			...place,
		});
		await this.nextFrame();
		if (turn !== this.askTurn) {
			return false;
		}
		if (moves) {
			this.assignState(place);
		}
		this.open();
		return true;
	}
	/*
	 * A new prompt starts on its first answer with nothing typed. An open while
	 * one shows is a new prompt in the same card. An open while the last prompt
	 * leaves waits for that leave (finishClose).
	 */
	open() {
		if (this.closing === true) {
			this.openAfterLeave = true;
			return;
		}
		this.answered = false;
		this.answers()?.reset();
		if (this.dialogShowing()) {
			this.focusFirst();
			return;
		}
		super.open();
	}
	/**
	 * Close the prompt, and drop an ask still waiting on a leave or a frame:
	 * the prompt was answered or given up elsewhere, as on an abort.
	 * @returns {void}
	 */
	withdraw() {
		this.askTurn += 1;
		this.close();
	}
	/*
	 * A close takes no ask turn: the open observer closes again once every
	 * leave has played, which must not drop the ask that waited for it.
	 */
	async close(returnValue) {
		this.openAfterLeave = false;
		await super.close(returnValue);
		if (this.closing !== true) {
			this.settleLeave();
		}
	}
	finishClose(returnValue) {
		super.finishClose(returnValue);
		this.settleLeave();
		if (this.openAfterLeave === true) {
			this.openAfterLeave = false;
			this.open();
		}
	}
	// Resolves once a leave in flight has played; null while no close runs.
	leaveDone() {
		if (this.closing !== true) {
			return null;
		}
		this.leaveWait ??= Promise.withResolvers();
		return this.leaveWait.promise;
	}
	settleLeave() {
		this.leaveWait?.resolve();
		this.leaveWait = null;
	}
	// Every answer event marks the prompt answered, the cancel Escape emits included.
	emitOwn(action, data, init) {
		const proceed = super.emitOwn(action, data, init);
		if (ANSWERS.has(action) && proceed !== false) {
			this.answered = true;
		}
		return proceed;
	}
	// The first answer closes the prompt and is its one answer; a press on a leaving card does nothing.
	answer(kind) {
		if (this.answered === true) {
			return;
		}
		this.close();
		this.emitOwn(kind, {});
	}
	handleCancel() {
		this.answer('cancel');
	}
	handleAlternate() {
		this.answer('alternate');
	}
	handleAction() {
		this.answer('action');
	}
	// The close button and a press outside are each a cancel, as Escape is.
	handleCloseClick(domEvent) {
		domEvent.stopPropagation();
		this.answer('cancel');
	}
	handleBackdropDismiss() {
		this.answer('cancel');
	}
	// showModal focuses the card; the prompt then moves focus to its first answer.
	applyAutoFocus() {
		this.focusFirst();
	}
	// The first focus moves into a card the page cannot scroll under, so it never scrolls.
	focusFirst() {
		this.answers()?.firstFocusTarget(this.state)?.focus(FOCUS_IN_PLACE);
	}
	// Whether the prompt shows the compact card at its anchor rather than the window.
	atAnchor() {
		return this.dialogPlacement() === 'anchor';
	}
	// The answer row of the card the prompt shows.
	answers() {
		return this.atAnchor() ? this.refs.anchor_answers : this.refs.window_answers;
	}
	// The prompt waits on an answer.
	dialogRoleName() {
		return 'alertdialog';
	}
	// The question names the prompt, and its description describes it.
	dialogAria() {
		return composeAria({
			label: this.state.heading || undefined,
			describedby: this.state.description ? this.descriptionId() : undefined,
		}, this.state.aria, null);
	}
	// The description's id in the card the prompt shows.
	descriptionId() {
		return this.atAnchor() ? 'popover-description' : 'prompt-description';
	}
	// The card at its anchor has no window bar: the question sits in its own title row.
	barClass() {
		return this.atAnchor() ? '' : super.barClass();
	}
	// The compact card at the anchor, the window anywhere else.
	cardParts() {
		return this.atAnchor() ? popoverCard(this, this.anchorAnswers) : super.cardParts();
	}
	// The card at its anchor caps its scroll area to the roomier side when it fits neither (card.js).
	anchorSide(anchorBox, side) {
		return capToRoom(this, anchorBox, side);
	}
	arrowInset() {
		return CARD_ARROW_INSET;
	}
	openDuration() {
		return CARD_OPEN_MS;
	}
	closeDuration() {
		return CARD_CLOSE_MS;
	}
	// The prompt keys the answer row draws.
	answerState() {
		return {
			actionLabel: this.state.actionLabel,
			cancelLabel: this.state.cancelLabel,
			actionIcon: this.state.actionIcon,
			cancelIcon: this.state.cancelIcon,
			tone: this.state.tone,
			cancelTone: this.state.cancelTone,
			requireText: this.state.requireText,
			typePrompt: this.state.typePrompt,
			hold: this.state.hold,
			holdHint: this.state.holdHint,
			alternateLabel: this.state.alternateLabel,
			alternateIcon: this.state.alternateIcon,
			alternateTone: this.state.alternateTone,
		};
	}
	/*
	 * Each card keeps an answer row of its own, so a card held while the other
	 * shows never loses its row to it.
	 */
	anchorAnswers() {
		return this.htmlElement`<ui-dialog-actions #anchor_answers class="prompt-answers" .state=${this.answerState} @dialog-actions:cancel=${this.handleCancel} @dialog-actions:alternate=${this.handleAlternate} @dialog-actions:action=${this.handleAction}></ui-dialog-actions>`;
	}
	// The window's body: the description over the answers.
	bodyContent() {
		return this.htmlElement`
			<div class="alert-dialog" data-direction="column" data-gap="base">
				<p class="alert-dialog-description" id="prompt-description" ?hidden=${!this.state.description}>${this.state.description}</p>
				<ui-dialog-actions #window_answers class="prompt-answers" .state=${this.answerState} @dialog-actions:cancel=${this.handleCancel} @dialog-actions:alternate=${this.handleAlternate} @dialog-actions:action=${this.handleAction}></ui-dialog-actions>
			</div>
		`;
	}
}
