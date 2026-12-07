/**
 * <i0-component name="split-button" tag="ui-split-button" version="2.0.4">
 *
 * NAME: split-button
 * TAG: ui-split-button
 * VERSION: 2.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Split button: a primary action and a caret menu. variant text is a
 * quiet cluster with no elevation and radius --radius-sm; its halves
 * use the ghost button variant. size is xs, sm, md, or lg. label is the
 * caption beside the cluster; empty renders nothing. text is the button
 * text. Inline text in the default slot is those words and wins when it
 * has words; whitespace-only light DOM does not count. The accessible
 * name is text, or "caption: text" when a caption is set. aria.label
 * overrides that name. Disabled, expanded, haspopup, controls and
 * invalid stay owned. state.icon hides the primary word and makes an
 * icon split: the primary takes the icon-only square of its size, the
 * face of a ui-icon-button, and the caret keeps that height. Inline
 * words name an icon-only primary through aria-labelledby. The caret
 * menu is a ui-menu, so a row with items hosts a nested menu and a pick
 * emits split-button:select with path. A row closeOnSelect false keeps
 * that row, or a list inside it, from closing the menu. The menu
 * closeOnSelect still covers every other row. It is a menu-item field,
 * not a split-button setting. submenuMode auto is a flyout at md and an
 * inline accordion below it. Escape closes one level (WAI-ARIA APG),
 * not the whole submenu chain. command receives the select event or the
 * keydown. Selection mode ignores nested items. Hierarchical picking is
 * ui-cascade-select. nav-section stays a disclosure of nav-link rows.
 * hoverVariant is wash or iris. Each half opens its own circle. A link
 * half keeps the wash.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-split-button>Deploy</ui-split-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UISplitButton } from './index.js';
 *   const host = new UISplitButton();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/invert-arrow/index.js';
import { pointerHovers } from 'uwc';
import { UIMenu } from 'uwc/menu/index.js';
export class UISplitButton extends UIMenu {
	static url = import.meta.url;
	static styles = {
		// Drop UIMenu's menu.css (:host + .menu-trigger) — cluster owns layout.
		menu: null,
		menuSurface: '../menu/menu-surface.css',
		splitButton: './index.css',
	};
	static state = {
		text: 'Action',
		align: 'end',
		// Open the panel when the pointer enters the pill (x.ai hover affordance).
		openOnHover: true,
		/*
		 * false = one control (default). true = halves are independent:
		 * hover-open is caret-only. Caret is always the dropdown latch.
		 */
		split: false,
		href: '',
		target: '',
		tone: 'primary',
		variant: 'solid',
		size: 'md',
		// wash or iris: iris opens the hover colour as a circle from the pointer, on each half.
		hoverVariant: 'wash',
	};
	keepOpenRect() {
		return this.refs.cluster ? this.refs.cluster.getBoundingClientRect() : super.keepOpenRect();
	}
	/* Place the panel under the whole primary+caret cluster. */
	anchorElement() {
		return this.refs.cluster ?? super.anchorElement();
	}
	/* After a click-close, ignore hover-open until the pointer leaves. */
	hoverArmed = true;
	/*
	 * text is a quiet cluster. The halves stay on ghost so the button sheet
	 * never sees an unknown variant.
	 */
	halfVariant() {
		if (this.state.variant === 'text') {
			return 'ghost';
		}
		return this.state.variant || 'solid';
	}
	splitVariant() {
		if (this.state.variant === 'text') {
			return 'text';
		}
		return '';
	}
	/*
	 * An icon hides the word, so the primary is icon only. It takes the
	 * icon-only box of its size, the face of a ui-icon-button, and the cluster
	 * says so for the caret and the glyphs.
	 */
	iconic() {
		return !this.hideTriggerIcon();
	}
	primaryIconSize() {
		const size = this.state.size;
		if (size === 'xs' || size === 'sm' || size === 'md' || size === 'lg') {
			return size;
		}
		return 'sm';
	}
	handleToggle(domEvent) {
		super.handleToggle(domEvent);
		const isOpen = domEvent.newState === 'open';
		// data-open drives unified open paint + chevron spin (CSS only).
		this.refs.cluster?.toggleAttribute('data-open', isOpen);
	}
	openMenu() {
		if (!this.refs.surface || this.isOpen()) {
			return;
		}
		// Same open as show(). The halves' own popover action never opens:
		// hover opens first, and a native toggle on the click would close.
		this.show();
	}
	/**
	 * Caret keys open through the menu and latch, so a keyboard open
	 * does not vanish on the next pointer move.
	 * @param {KeyboardEvent} domEvent - keydown on the caret.
	 * @returns {void}
	 */
	handleCaretKey(domEvent) {
		if (domEvent.defaultPrevented || this.state.disabled === true) {
			return;
		}
		if (this.closedKeyOpens(domEvent)) {
			this.menuLatched = true;
		}
		this.handleKey(domEvent);
	}
	closeMenu() {
		const surface = this.refs.surface;
		if (surface?.matches(':popover-open')) {
			surface.hidePopover();
		}
	}
	/**
	 * Hover-open is for a pointer that hovers. A finger enters the cluster
	 * where it lands, at the start of a press, so its enter opens nothing
	 * and the click does.
	 * @param {PointerEvent} [domEvent] - pointerenter.
	 * @returns {boolean} True when this enter may open the panel.
	 */
	hoverOpens(domEvent) {
		if (!pointerHovers(domEvent) || this.state.disabled) {
			return false;
		}
		return Boolean(this.hoverArmed && this.state.openOnHover);
	}
	/* Hover opens unless split mode (caret-only) or a click-close disarmed hover. */
	handleClusterEnter(domEvent) {
		if (this.state.split || !this.hoverOpens(domEvent)) {
			return;
		}
		this.openMenu();
	}
	handleClusterLeave() {
		this.hoverArmed = true;
	}
	handleCaretEnter(domEvent) {
		if (!this.state.split || !this.hoverOpens(domEvent)) {
			return;
		}
		this.openMenu();
	}
	handleCaretClick(domEvent) {
		// The caret names the panel as its popover target. Cancelled, the click leaves the latch as the one toggle.
		domEvent.preventDefault();
		if (this.state.disabled) {
			return;
		}
		if (!this.state.split) {
			this.emitPrimary(domEvent);
		}
		this.latchMenu();
	}
	/**
	 * Unified, the primary is the split control, so it names the panel as its
	 * popover target and a press on it is not a press outside the panel. A
	 * split primary is its own button: a press on it dismisses an open panel.
	 * @returns {string|undefined} The panel id, or nothing.
	 */
	primaryPopoverTarget() {
		if (this.state.split) {
			return undefined;
		}
		return 'menu-pop';
	}
	/*
	 * A click on a latching half. It pins a hover-opened panel, opens a closed
	 * one, or closes a pinned one. Those halves are the panel's popover
	 * targets, so their own press never dismisses it and nothing is shown
	 * twice. Do not flatten popover to manual. The pin is the menu's
	 * menuLatched: a pinned panel stays when the pointer leaves, and every
	 * close ends it. The close here clears it at once, before the toggle.
	 */
	latchMenu() {
		if (this.menuLatched) {
			this.menuLatched = false;
			this.hoverArmed = false;
			this.closeMenu();
			this.emit('split-button:toggle', {
				open: false,
			});
			return;
		}
		this.menuLatched = true;
		this.openMenu();
		this.emit('split-button:toggle', {
			open: true,
		});
	}
	emitPrimary(domEvent) {
		this.emit('split-button:click', {
			href: this.state.href || undefined,
		});
		if (!this.state.href) {
			domEvent.preventDefault();
		}
	}
	handlePrimaryClick(domEvent) {
		if (this.state.disabled) {
			domEvent.preventDefault();
			return;
		}
		this.emitPrimary(domEvent);
		/*
		 * Unified + no href: the primary IS the split control — latch the
		 * menu. split:true and href keep the primary as its own button / CTA.
		 * Caret click calls emitPrimary + latchMenu separately so this does
		 * not toggle twice. emitPrimary cancelled this click, so the primary's
		 * own popover action does not run after the latch.
		 */
		if (this.state.split || this.state.href) {
			return;
		}
		this.latchMenu();
	}
	/**
	 * The public pick is split-button:select. The path and the close stay
	 * on the menu. menu:select is not emitted.
	 * @returns {string} The select event name.
	 */
	selectEventName() {
		return 'split-button:select';
	}
	/*
	 * An icon hides the label. With no icon, hide it only when neither
	 * state text nor the slot has words. hideTriggerLabel does not
	 * cover that empty face. The span stays in the DOM (slot): it holds the
	 * slot whose slotchange writes the words this reads, so an absent span
	 * could never come back.
	 */
	hidePrimaryLabel() {
		if (this.hideTriggerLabel()) {
			return true;
		}
		return !this.slotText.hasWords(this.state.text);
	}
	/*
	 * The slot sync lives on UIMenu.onRendered. A branch swap is a
	 * patch, so this hook does not run again; the new slot's slotchange does.
	 */
	onRendered() {
		super.onRendered();
	}
	/**
	 * Primary naming. The author's aria merges over the slot and caption
	 * name. Disabled stays owned on the anchor.
	 * @returns {object} Normalized aria suffix map.
	 */
	primaryAria() {
		const computed = {
			label: this.triggerAriaLabel(),
			labelledby: this.triggerAriaLabelledBy(),
		};
		if (this.state.href) {
			computed.disabled = this.state.disabled ? 'true' : 'false';
		}
		return this.namingAria(computed, [
			'disabled',
			'expanded',
			'haspopup',
			'controls',
			'invalid',
		]);
	}
	/**
	 * Caption and cluster. htmlElement needs one root. The wrapper draws
	 * no box, so the host gap still spaces the caption and the cluster,
	 * and the caption's adjacent-sibling size rules still match.
	 * @returns {HTMLElement} The face.
	 */
	menuFace() {
		return this.htmlElement`
			<div class="split-face">
				${this.captionPart}
				<div #cluster class="split" data-direction="row" data-inline data-align="stretch" role="group"
					data-variant=${this.splitVariant}
					data-size=${this.state.size || 'md'}
					?data-split=${this.state.split}
					?data-iconic=${this.iconic}
					@pointerenter=${this.handleClusterEnter}
					@pointerleave=${this.handleClusterLeave}>
					${this.renderPrimary()}
					<button #trigger class="split-caret" type="button"
						data-variant=${this.halfVariant}
						data-tone=${this.state.tone || 'primary'}
						data-size=${this.state.size || 'md'}
						?disabled=${this.state.disabled}
						aria-haspopup="menu"
						aria-expanded="false"
						aria-label="More actions"
						popovertarget="menu-pop"
						popovertargetaction="show"
						iris=${this.irisOn()}
						@pointerenter=${this.handleCaretEnter}
						@click=${this.handleCaretClick}
						@keydown=${this.handleCaretKey}>
						${this.caretIrisPart}
						<span class="split-seam" aria-hidden="true"></span>
						<ui-invert-arrow class="split-chevron" .state.size=${'sm'}></ui-invert-arrow>
					</button>
				</div>
			</div>
		`;
	}
	/*
	 * A link half has no face to fill, so it keeps wash. Each half writes its
	 * own lane in its own markup: one render method would hand both halves
	 * the same cached node, and the second half would take it from the first.
	 */
	irisOn() {
		return this.state.hoverVariant === 'iris' && this.halfVariant() !== 'link';
	}
	hideIris() {
		return !this.irisOn();
	}
	// The three lanes (the caret, the link half, the button half) are three literals, so three methods share hideIris.
	caretIrisPart() {
		if (this.hideIris()) {
			return '';
		}
		return this.htmlElement`<span class="split-iris" data-iris-lane aria-hidden="true"></span>`;
	}
	linkIrisPart() {
		if (this.hideIris()) {
			return '';
		}
		return this.htmlElement`<span class="split-iris" data-iris-lane aria-hidden="true"></span>`;
	}
	buttonIrisPart() {
		if (this.hideIris()) {
			return '';
		}
		return this.htmlElement`<span class="split-iris" data-iris-lane aria-hidden="true"></span>`;
	}
	// The icon is in the DOM only while the face has one. Link and button halves are separate literals.
	linkIconPart() {
		if (this.hideTriggerIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="split-icon" .state.name=${this.state.icon} .state.size=${this.primaryIconSize}></ui-icon>`;
	}
	buttonIconPart() {
		if (this.hideTriggerIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="split-icon" .state.name=${this.state.icon} .state.size=${this.primaryIconSize}></ui-icon>`;
	}
	renderPrimary() {
		// Real anchor when href is set — native ⌘-click / middle-click / status URL.
		if (this.state.href) {
			return this.htmlElement`
				<a class="split-primary"
					data-variant=${this.halfVariant}
					data-tone=${this.state.tone || 'primary'}
					data-size=${this.state.size || 'md'}
					?data-iconic=${this.iconic}
					href=${this.state.href}
					target=${this.state.target || undefined}
					rel=${this.state.target === '_blank' ? 'noopener noreferrer' : undefined}
					aria=${this.primaryAria()}
					tooltip=${this.state.tooltip || undefined}
					iris=${this.irisOn()}
					@click=${this.handlePrimaryClick}>
					${this.linkIrisPart}
					${this.linkIconPart}
					<span class="split-label" id="menu_face" ?hidden=${this.hidePrimaryLabel()}>${this.faceText()}<slot #label_slot @slotchange=${this.handleLabelSlot}></slot></span>
				</a>
			`;
		}
		return this.htmlElement`
			<button class="split-primary" type="button"
				data-variant=${this.halfVariant}
				data-tone=${this.state.tone || 'primary'}
				data-size=${this.state.size || 'md'}
				?data-iconic=${this.iconic}
				?disabled=${this.state.disabled}
				aria=${this.primaryAria()}
				popovertarget=${this.primaryPopoverTarget}
				popovertargetaction="show"
				tooltip=${this.state.tooltip || undefined}
				iris=${this.irisOn()}
				@click=${this.handlePrimaryClick}>
				${this.buttonIrisPart}
				${this.buttonIconPart}
				<span class="split-label" id="menu_face" ?hidden=${this.hidePrimaryLabel()}>${this.faceText()}<slot #label_slot @slotchange=${this.handleLabelSlot}></slot></span>
			</button>
		`;
	}
}
customElements.define('ui-split-button', UISplitButton);
