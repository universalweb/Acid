/**
 * <i0-component name="hover-card" tag="ui-hover-card" version="1.2.2">
 *
 * NAME: hover-card
 * TAG: ui-hover-card
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hover-card — content that appears on hover/focus. A touch does not
 * open it from the enter; focus still does. Slots: name="trigger";
 * default = card body. openDelay / closeDelay in ms. Surface is
 * `popover="manual"` (top-layer) so it escapes preview clip.
 * HideOnScroll dismisses on stage / page scroll, Escape dismisses by
 * key.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hover-card>
 *   <span slot="trigger">Ada</span>
 *   <p>Wrote the notes.</p>
 * </ui-hover-card>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * hover-card:open { open }
 * hover-card:close { open, returnValue:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIDialog } from 'uwc/dialog/index.js';
/*
 * `<ui-hover-card>` — content that appears while the pointer rests on its
 * trigger or focus is on it: a ui-dialog preset. The card floats beside the
 * trigger, below it and lined up with its start by default, in glass, with no
 * backdrop, so the page stays usable around it. It opens without taking
 * focus, and stays while the pointer or focus is on the trigger or the card,
 * so the controls in it stay in reach. Escape and a scroll around the trigger
 * close it, and focus inside goes back to the trigger.
 *
 * The trigger is the slotted element itself, a link, an avatar or a name,
 * never a button around it, so a press follows the link.
 *
 * Usage:
 *   <ui-hover-card .state.side=${'end'}>
 *     <a slot="trigger" href="/ada">@ada</a>
 *     <ui-profile-card .state.name=${'Ada Lovelace'}></ui-profile-card>
 *   </ui-hover-card>
 */
export class UIHoverCard extends UIDialog {
	static url = import.meta.url;
	static styles = {
		hoverCard: './index.css',
	};
	// Merges over ui-dialog's state: a glass card at its trigger that a hover or a focus opens.
	static state = {
		mode: 'floating',
		placement: 'anchor',
		// top, bottom, start or end of the trigger; it flips when that side has no room.
		side: 'bottom',
		align: 'start',
		style: 'glass',
		openOnHover: true,
		closeDelay: 150,
	};
	eventPrefix() {
		return 'hover-card';
	}
	hasTrigger() {
		return true;
	}
	// The slotted trigger takes focus back: the wrapper around its slot takes none.
	openerElement() {
		if (this.anchored()) {
			return super.openerElement();
		}
		return this.refs.trigger_slot?.assignedElements()[0] ?? null;
	}
	/*
	 * Focus on the trigger opens the card as a hover does, after openDelay and
	 * without taking focus, so a keyboard user reads it and tabs into it. The
	 * focus a close hands back to the trigger opens nothing.
	 */
	handleTriggerFocusIn() {
		if (this.closing === true) {
			return;
		}
		this.armHoverOpen();
	}
	/*
	 * The trigger is a wrapper around the slotted element, not a button: the
	 * element keeps its own press, focus and name. The wrapper is the anchor the
	 * card sits at, and it hears the hover and the focus.
	 */
	triggerPart() {
		return this.htmlElement`
			<div class="hover-card-trigger" data-direction="row" data-inline #trigger
				@pointerenter=${this.handleTriggerPointerEnter}
				@pointerleave=${this.handleTriggerPointerLeave}
				@focusin=${this.handleTriggerFocusIn}>
				<slot name="trigger" #trigger_slot></slot>
			</div>
		`;
	}
}
customElements.define('ui-hover-card', UIHoverCard);
