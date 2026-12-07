/**
 * <i0-component name="popover" tag="ui-popover" version="1.10.6">
 *
 * NAME: popover
 * TAG: ui-popover
 * VERSION: 1.10.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-popover — compact morph popover. Grows from its trigger;
 * transparent outside-click catcher (no page dim). On a touch the press
 * alone opens and closes it. triggerIcon makes the trigger icon-only:
 * just the icon, with no padding, border or fill, laid out like a bare
 * icon in its row.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-popover .state.text=${'Details'} .state.heading=${'City'}>
 *   <p>Sydney</p>
 * </ui-popover>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // A click opens the panel against the trigger.
 * // The heading is City. The default slot's text is Sydney.
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * popover:open { open }
 * popover:close { open, returnValue:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { composeAria } from 'uwc';
import { tooltipName } from 'uwc/core/tooltips/tooltip-service.js';
import { UIDialog } from 'uwc/dialog/index.js';
import {
	capToRoom, CARD_ARROW_INSET, CARD_CLOSE_MS, CARD_OPEN_MS, popoverCard,
} from './card.js';
/*
 * `<ui-popover>` — the compact popover: a ui-dialog preset. It grows out of
 * its trigger and floats beside it, below by default, in glass, over a clear
 * backdrop that takes a press outside without dimming the page. Its heading,
 * description and body scroll together in one ui-scroll-area, and Escape, a
 * press outside and a scroll around the trigger close it.
 *
 * Options: side · align · offset · heading · description · icon · showArrow ·
 * dialogRole · openOnHover · openDelay · closeDelay. open opens and closes
 * it, as on every dialog.
 *
 * Usage:
 *   <ui-popover .state.text=${'Account ▾'} .state.heading=${'Signed in as'}
 *     .state.side=${'bottom'} .state.align=${'center'}>
 *     …body…
 *   </ui-popover>
 */
export class UIPopover extends UIDialog {
	static url = import.meta.url;
	static styles = {
		popoverCard: './card.css',
		popover: './index.css',
	};
	// Merges over ui-dialog's state: the popover's way, place and look, its trigger and its parts.
	static state = {
		mode: 'floating',
		placement: 'anchor',
		// Preferred side of the trigger; may flip on collision.
		side: 'bottom',
		backdrop: 'clear',
		entrance: 'grow',
		style: 'glass',
		/*
		 * Icon-only trigger: the button shows just this ui-icon, with no padding,
		 * border or fill, and lays out like a bare icon in its row. text is then
		 * the trigger's name instead of its words.
		 */
		triggerIcon: '',
		triggerIconSize: 'sm',
		/*
		 * The trigger's face. Empty keeps the popover's own framed button. A
		 * button variant (ghost, outline, solid) paints it with the framework
		 * button face in triggerTone at triggerSize, so the popover sits in a
		 * row of icon buttons. With triggerIcon that is the square icon-only face.
		 */
		triggerVariant: '',
		triggerTone: 'neutral',
		triggerSize: 'sm',
		// Tooltip on the trigger: text, or rich content. A text tooltip names an icon-only trigger.
		tooltip: '',
		description: '',
		// ui-icon name painted before the heading.
		icon: '',
		// The dialog's role: 'dialog', or 'alertdialog' for a prompt that waits on an answer.
		dialogRole: 'dialog',
		// Gap between the trigger and the card (px), which the arrow stands in.
		offset: 8,
	};
	eventPrefix() {
		return 'popover';
	}
	hasTrigger() {
		return true;
	}
	// Snappier than floating-panel: the compact card's spring is tighter.
	openDuration() {
		return CARD_OPEN_MS;
	}
	closeDuration() {
		return CARD_CLOSE_MS;
	}
	anchorGap() {
		const gap = Number(this.state.offset);
		return Number.isFinite(gap) ? gap : 8;
	}
	// The compact arrow and the small round need less room from a corner than the dialog keeps, so a short trigger is still pointed at near its middle.
	arrowInset() {
		return CARD_ARROW_INSET;
	}
	// A card too tall for its side caps its scroll area to the roomier side (card.js).
	anchorSide(anchorBox, side) {
		return capToRoom(this, anchorBox, side);
	}
	onConnect() {
		super.onConnect();
		this.observe('triggerIcon', this.syncIconOnly, {
			immediate: true,
		});
	}
	/*
	 * An icon-only host lays out as a flex box (:host([data-icon-only])), so the
	 * trigger is not set on a text line whose height and descender space would
	 * sit under the icon.
	 */
	syncIconOnly() {
		this.toggleAttribute('data-icon-only', Boolean(this.state.triggerIcon));
	}
	// An icon-only trigger is a plain face: the shared plain rule strips the button chrome.
	plainFace() {
		if (this.state.triggerVariant) {
			return false;
		}
		return this.state.plainTrigger === true || Boolean(this.state.triggerIcon);
	}
	// A variant hands the trigger to the framework button face; without one these attributes stay off.
	triggerVariantAttr() {
		return this.state.triggerVariant || null;
	}
	triggerToneAttr() {
		return this.state.triggerVariant ? this.state.triggerTone : null;
	}
	triggerSizeAttr() {
		return this.state.triggerVariant ? this.state.triggerSize : null;
	}
	triggerIconic() {
		return Boolean(this.state.triggerVariant && this.state.triggerIcon);
	}
	renderTriggerIcon() {
		if (!this.state.triggerIcon) {
			return '';
		}
		return this.htmlElement`<ui-icon .state.name=${this.state.triggerIcon} .state.size=${this.state.triggerIconSize}></ui-icon>`;
	}
	triggerText() {
		return this.state.triggerIcon ? '' : this.state.text;
	}
	// An icon-only trigger has no words: a text tooltip names it, else text does.
	triggerName() {
		return this.state.triggerIcon ? tooltipName(this.state.tooltip, this.state.text) : '';
	}
	/**
	 * The dialog name is the painted heading, or the trigger words. A painted
	 * description is the dialog's description.
	 * @returns {object} Normalized aria suffix map.
	 */
	dialogAria() {
		return composeAria({
			label: this.state.heading || this.state.text || undefined,
			describedby: this.state.description ? 'popover-description' : undefined,
		}, this.state.aria, null);
	}
	// A prompt that waits on an answer is an alertdialog; anything else keeps the dialog's own role.
	dialogRoleName() {
		return this.state.dialogRole === 'alertdialog' ? 'alertdialog' : null;
	}
	// The heading sits in the popover's own title row, so the card has no window bar.
	barClass() {
		return '';
	}
	// The compact card (card.js): the heading, the description and the body in one scroll area.
	cardParts() {
		return popoverCard(this);
	}
	// The popover's own trigger on the dialog's trigger class: the framed button, an icon-only or plain face, or the framework button face. It hides while the popover opens from another element.
	triggerPart() {
		return this.htmlElement`
			<button
				class="dialog-trigger"
				data-direction="row"
				data-inline
				data-align="center"
				data-gap="xs"
				type="button"
				?data-plain=${this.plainFace}
				data-variant=${this.triggerVariantAttr}
				data-tone=${this.triggerToneAttr}
				data-size=${this.triggerSizeAttr}
				?data-iconic=${this.triggerIconic}
				?hidden=${this.anchored}
				#trigger
				tabindex=${this.state.tabIndex}
				aria-haspopup="dialog"
				aria-expanded=${this.triggerExpanded}
				aria-label=${this.triggerName}
				tooltip=${this.state.tooltip}
				@click=${this.handleTriggerClick}
				@pointerenter=${this.handleTriggerPointerEnter}
				@pointerleave=${this.handleTriggerPointerLeave}>
				<slot name="trigger">${this.renderTriggerIcon}${this.triggerText}</slot>
			</button>
		`;
	}
}
customElements.define('ui-popover', UIPopover);
