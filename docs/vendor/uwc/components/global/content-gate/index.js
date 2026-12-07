/**
 * <i0-component name="content-gate" tag="ui-content-gate" version="1.0.5">
 *
 * NAME: content-gate
 * TAG: ui-content-gate
 * VERSION: 1.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-content-gate — age and graphic-content confirmations over any
 * content: a ui-video-player, a ui-youtube-video-player, an iframe
 * embed, an image. Until every warning it asks for is confirmed, the
 * content is blurred and inert under a card with Cancel and the confirm
 * action. Age comes first, then graphic. Cancel puts the card away and
 * keeps the content covered, with a button that shows the warning
 * again.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-content-gate
 *   .state.ageConfirm=${true}
 *   .state.graphicConfirm=${true}
 *   @content-gate:confirm=${this.handleConfirm}
 *   @content-gate:cancel=${this.handleCancel}>
 *   <ui-video-player .state.src=${this.state.src} .state.lazy=${false}></ui-video-player>
 * </ui-content-gate>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // content-gate:confirm detail.data is gate, and minAge when the gate is age.
 * // content-gate:cancel detail.data is gate.
 * static state = {
 *   src: '/media/clip.mp4',
 *   gate: '',
 * };
 * handleConfirm(domEvent) {
 *   this.state.gate = domEvent.detail.data.gate;
 * }
 * handleCancel(domEvent) {
 *   this.state.gate = domEvent.detail.data.gate;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * content-gate:confirm
 * content-gate:cancel
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-video-player
 * ui-youtube-video-player
 * ui-dialog-actions
 * ui-backdrop
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/backdrop/index.js';
import 'uwc/button/index.js';
import 'uwc/dialog-actions/index.js';
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
import { FOCUS_IN_PLACE } from 'uwc/core/dom/focus.js';
import { isTrue } from 'uwc/core/utilities.js';
export class UIContentGate extends WebComponent {
	static url = import.meta.url;
	static styles = {
		contentGate: './index.css',
	};
	static state = {
		// Ask the viewer to confirm their age before the content shows.
		ageConfirm: false,
		minAge: 18,
		ageConfirmed: false,
		// Warn that the content is graphic before it shows.
		graphicConfirm: false,
		graphicConfirmed: false,
		/*
		 * Cancel put the warning away. The content stays covered until it is
		 * confirmed; the cover offers the warning again.
		 */
		dismissed: false,
	};
	needsAge() {
		return isTrue(this.state.ageConfirm) && !isTrue(this.state.ageConfirmed);
	}
	needsGraphic() {
		return isTrue(this.state.graphicConfirm) && !isTrue(this.state.graphicConfirmed);
	}
	// A confirmation is still owed, so the content stays covered and inert.
	pending() {
		return this.needsAge() || this.needsGraphic();
	}
	// One warning at a time: age first, then graphic.
	activeGate() {
		if (this.needsAge()) {
			return 'age';
		}
		if (this.needsGraphic()) {
			return 'graphic';
		}
		return '';
	}
	minAgeValue() {
		return Number(this.state.minAge) || 18;
	}
	gateAttr() {
		return this.activeGate() || undefined;
	}
	cardShown() {
		return this.pending() && !isTrue(this.state.dismissed);
	}
	badgeText() {
		return this.activeGate() === 'age' ? `${this.minAgeValue()}+` : '';
	}
	// The warning glyph is in the DOM only on the graphic warning; the age warning shows its number.
	badgeIconPart() {
		if (this.activeGate() === 'age') {
			return '';
		}
		return this.htmlElement`<ui-icon .state.name=${'triangle-alert'} .state.size=${'sm'}></ui-icon>`;
	}
	headingText() {
		return this.activeGate() === 'age' ? 'Age confirmation required' : 'Graphic content warning';
	}
	bodyText() {
		if (this.activeGate() === 'age') {
			return `You must be ${this.minAgeValue()} or older to view this. Confirm your age to continue.`;
		}
		return 'This may contain graphic or disturbing material. Continue only if you want to see it.';
	}
	actionText() {
		return this.activeGate() === 'age' ? `I am ${this.minAgeValue()}+` : 'I understand, continue';
	}
	hiddenText() {
		return this.activeGate() === 'age' ? `Hidden: ${this.minAgeValue()}+ only` : 'Hidden: graphic content';
	}
	/*
	 * The answer row's own events stop here; the gate reports under its name.
	 * Confirming the last warning uncovers the content.
	 */
	handleConfirm(domEvent) {
		domEvent?.stopPropagation();
		const gate = this.activeGate();
		if (gate === 'age') {
			this.state.ageConfirmed = true;
			this.emit('content-gate:confirm', {
				gate,
				minAge: this.minAgeValue(),
			});
		} else if (gate === 'graphic') {
			this.state.graphicConfirmed = true;
			this.emit('content-gate:confirm', {
				gate,
			});
		}
		this.focusAfter(this.pending() ? 'action' : 'content');
	}
	handleCancel(domEvent) {
		domEvent?.stopPropagation();
		this.state.dismissed = true;
		this.emit('content-gate:cancel', {
			gate: this.activeGate(),
		});
		this.focusAfter('reopen');
	}
	// The cover's button brings the warning back.
	handleReopen(domEvent) {
		domEvent?.stopPropagation();
		this.state.dismissed = false;
		this.focusAfter('action');
	}
	/*
	 * Confirm and Cancel take away the control that had focus. Its
	 * replacement paints on the next frame, so focus moves then: to the next
	 * warning's action, to the cover's button, or to the uncovered content.
	 */
	async focusAfter(target) {
		await this.nextFrame();
		if (this.isDisconnected) {
			return;
		}
		if (target === 'action') {
			this.refs.actions?.firstFocusTarget({
				defaultFocus: 'action',
			})?.focus();
			return;
		}
		if (target === 'reopen') {
			this.refs.reopen?.focus();
			return;
		}
		this.refs.content?.focus(FOCUS_IN_PLACE);
	}
	cardView() {
		if (!this.cardShown()) {
			return '';
		}
		/*
		 * Scoped to the content, not the page: a non-modal dialog, so the rest
		 * of the document stays usable.
		 */
		return this.htmlElement`
			<div class="content-gate-card" role="dialog" aria-labelledby="content-gate-heading" aria-describedby="content-gate-body" data-direction="column" data-align="center" data-gap="md">
				<span class="content-gate-badge" data-gate=${this.gateAttr} aria-hidden="true">${this.badgeText}${this.badgeIconPart}</span>
				<h3 class="content-gate-heading" id="content-gate-heading">${this.headingText}</h3>
				<p class="content-gate-body" id="content-gate-body">${this.bodyText}</p>
				<ui-dialog-actions #actions .state.actionLabel=${this.actionText} .state.cancelLabel=${'Cancel'} .state.tone=${'primary'} @dialog-actions:action=${this.handleConfirm} @dialog-actions:cancel=${this.handleCancel}></ui-dialog-actions>
			</div>
		`;
	}
	hiddenView() {
		if (!this.pending() || this.cardShown()) {
			return '';
		}
		return this.htmlElement`
			<div class="content-gate-hidden" data-direction="column" data-align="center" data-gap="sm">
				<ui-icon .state.name=${'eye-off'} .state.size=${'md'}></ui-icon>
				<span class="content-gate-hidden-text">${this.hiddenText}</span>
				<ui-button #reopen .state.text=${'Show warning'} .state.variant=${'outline'} .state.tone=${'neutral'} .state.size=${'sm'} @button:click=${this.handleReopen}></ui-button>
			</div>
		`;
	}
	// The cover, with its scrim and its card, is in the DOM only while a confirmation is owed.
	coverPart() {
		if (!this.pending()) {
			return '';
		}
		return this.htmlElement`
			<div class="content-gate-cover">
				<ui-backdrop class="content-gate-scrim" .state.open=${true} .state.contained=${true} .state.dismissable=${false}></ui-backdrop>
				${this.cardView}
				${this.hiddenView}
			</div>
		`;
	}
	render() {
		this.html`
			<div class="content-gate" ?data-pending=${this.pending} data-gate=${this.gateAttr}>
				<div class="content-gate-content" #content tabindex="-1" ?inert=${this.pending}>
					<slot></slot>
				</div>
				${this.coverPart}
			</div>
		`;
	}
}
customElements.define('ui-content-gate', UIContentGate);
