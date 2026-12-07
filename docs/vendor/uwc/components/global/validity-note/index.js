/**
 * <i0-component name="validity-note" tag="ui-validity-note" version="1.0.4">
 *
 * NAME: validity-note
 * TAG: ui-validity-note
 * CATEGORY: base>forms>composition
 * TAGS: validation, required, invalid, warning, note, form
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A see-through glass note that points at a field and says what it
 * needs. Every form control shows it when a check fails: the first
 * field that fails takes focus and the note, and the edit that fixes
 * the field hides it. show(anchor, message) puts it on any element.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <form data-direction="column" data-gap="md" @submit=${this.handleSubmit}>
 *   <ui-field .state.label=${'Email'} .state.required=${true}>
 *     <ui-input .state.type=${'email'} .state.name=${'email'} .state.required=${true}></ui-input>
 *   </ui-field>
 *   <ui-checkbox .state.name=${'terms'} .state.required=${true} .state.label=${'I accept the terms'}></ui-checkbox>
 *   <div data-direction="row" data-gap="sm">
 *     <button type="submit" data-variant="solid" data-tone="primary" data-size="sm">Create account</button>
 *   </div>
 * </form>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // submit is the native event. It fires once every field passes.
 * handleSubmit(domEvent) {
 *   domEvent.preventDefault();
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * validity-note:open { value:string }
 * validity-note:close { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-field
 * ui-input
 * ui-checkbox
 * ui-alert
 * ui-tooltip
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	computeAnchor,
	IntersectionWatch,
	rafCoalesce,
	rafCoalesceCancel,
	WebComponent,
} from 'uwc';
import { collectScrollTargets } from 'uwc/core/dom/hideOnScroll.js';
import { closeLayer, openLayer } from 'uwc/core/layers/layerStack.js';
import { tipOffset } from 'uwc/core/tooltips/tipArrow.js';
import { toneIcon } from 'uwc/icon/tones.js';
// Room kept between the note and the viewport's edge.
const EDGE_MARGIN = 12;
/*
 * The note sits further off its anchor than a hover tip. The tip hangs half
 * its size into the gap, so the gap clears that hang and the tip never lands
 * on the control.
 */
const NOTE_GAP = 18;
const TONES = new Set([
	'warning',
	'danger',
	'info',
]);
export class UIValidityNote extends WebComponent {
	static url = import.meta.url;
	static styles = {
		popoverMotion: '../../core/dom/popover-motion.css',
		tipArrow: '../../core/tooltips/tip-arrow.css',
		validityNote: './index.css',
	};
	static state = {
		message: '',
		// warning, danger or info. Any other value reads as warning.
		tone: 'warning',
		// Where the note sits: the side of the anchor, its viewport corner, and the tip's centre along the facing edge.
		placement: 'top',
		x: 0,
		y: 0,
		arrowOffset: 0,
		// Shown but not placed yet: measured hidden, then placed and revealed.
		placing: false,
	};
	// The element the note points at while it is shown; null while hidden.
	anchor = null;
	// Popover bookkeeping, written on beforetoggle. A method of this name would be shadowed by it.
	isOpen = false;
	// Whether the anchor has been on screen since this show. Only then does its leaving hide the note.
	landed = false;
	shellW = 0;
	shellH = 0;
	scrollTargets = [];
	// Bumped by every show and hide, so a placement waiting on its frame drops out.
	placeToken = 0;
	anchorWatch = new IntersectionWatch(this, 'handleAnchorEntries');
	/**
	 * Show the note on an element: the sentence, the tone's glyph, and the tip
	 * toward the element. The note appears once the element is on screen, so
	 * a field still scrolling into view gets it when it arrives. It follows
	 * the element while its scrollers move and goes once it leaves the screen.
	 * @param {Element} anchor - The element the note points at.
	 * @param {string} [message] - The sentence. The anchor's validationMessage when omitted.
	 * @returns {void}
	 */
	show(anchor, message) {
		const text = String(message ?? anchor?.validationMessage ?? '');
		if (!anchor || text === '') {
			this.hide();
			return;
		}
		this.state.message = text;
		if (this.anchor === anchor) {
			if (this.isOpen) {
				this.settle();
			}
			return;
		}
		this.release();
		this.anchor = anchor;
		this.landed = false;
		this.follow(anchor);
	}
	/**
	 * Hide the note and stop following its anchor.
	 * @returns {void}
	 */
	hide() {
		this.release();
		this.anchor = null;
		this.landed = false;
		this.placeToken += 1;
		const shell = this.refs.shell;
		if (this.isOpen && shell) {
			this.hideSurfacePopover(shell);
		}
	}
	/*
	 * The anchor's scrollers and the window move the note with it. scroll does
	 * not cross a shadow root, so a listener sits on every scroller between the
	 * anchor and the page. The intersection watch says when the anchor is on
	 * screen and when it leaves: scrolled away, hidden, or removed.
	 */
	follow(anchor) {
		const targets = collectScrollTargets(anchor);
		const count = targets.length;
		for (let index = 0; index < count; index += 1) {
			targets[index].addEventListener('scroll', this, {
				capture: true,
				passive: true,
			});
		}
		globalThis.addEventListener('resize', this);
		this.scrollTargets = targets;
		this.anchorWatch.observe(anchor);
	}
	release() {
		rafCoalesceCancel(this);
		this.anchorWatch.disconnect();
		const targets = this.scrollTargets;
		const count = targets.length;
		for (let index = 0; index < count; index += 1) {
			targets[index].removeEventListener('scroll', this, {
				capture: true,
			});
		}
		globalThis.removeEventListener('resize', this);
		this.scrollTargets = [];
	}
	// A scroll of one of the anchor's scrollers, or a resize of the window.
	handleEvent() {
		rafCoalesce(this, this.followFrame);
	}
	followFrame() {
		if (this.isOpen && this.state.placing !== true) {
			this.place();
		}
	}
	/**
	 * Intersection reports for the anchor. Only the last entry for the current
	 * anchor counts: on screen opens the note, and off screen after it landed
	 * hides it.
	 * @param {IntersectionObserverEntry[]} entries - The watch's records.
	 * @returns {void}
	 */
	handleAnchorEntries(entries) {
		let matched = null;
		const count = entries.length;
		for (let index = 0; index < count; index += 1) {
			if (entries[index].target === this.anchor) {
				matched = entries[index];
			}
		}
		if (!matched) {
			return;
		}
		if (matched.isIntersecting !== true) {
			if (this.landed) {
				this.hide();
			}
			return;
		}
		if (this.landed) {
			return;
		}
		this.landed = true;
		this.open();
	}
	// A note shown in the same task it was created in lands before its first render.
	async open() {
		await this.lifecycle.whenRendered;
		const shell = this.refs.shell;
		if (!shell || !this.landed) {
			return;
		}
		if (!this.isOpen) {
			this.showSurfacePopover(shell);
		}
		this.settle();
	}
	/*
	 * The sentence lands on the state flush, so the shell has its size one
	 * frame later. It is measured then, placed, and revealed.
	 */
	async settle() {
		const token = ++this.placeToken;
		this.state.placing = true;
		await this.nextFrame();
		if (token !== this.placeToken || !this.anchor) {
			return;
		}
		const shell = this.refs.shell;
		// The layout box: the shell opens from a scaled start, and a scaled rect would place it short.
		this.shellW = shell.offsetWidth;
		this.shellH = shell.offsetHeight;
		this.place();
		this.state.placing = false;
	}
	place() {
		const rect = this.anchor.getBoundingClientRect();
		const box = {
			width: this.shellW,
			height: this.shellH,
		};
		const placed = computeAnchor(rect, box, {
			placement: 'top-center',
			offset: NOTE_GAP,
			padding: EDGE_MARGIN,
			fallbackAxis: true,
		});
		const placement = placed.placement.split('-')[0];
		box.x = placed.left;
		box.y = placed.top;
		this.assignState({
			placement,
			x: placed.left,
			y: placed.top,
			arrowOffset: tipOffset(placement, box, rect.left + (rect.width / 2), rect.top + (rect.height / 2)),
		});
	}
	/**
	 * Whether the note is the open layer, for Escape.
	 * @returns {boolean} Whether the popover is showing.
	 */
	layerOpen() {
		return this.isOpen === true;
	}
	/**
	 * Escape, through the layer stack.
	 * @returns {void}
	 */
	dismissLayer() {
		this.hide();
	}
	handleBeforeToggle(toggleEvent) {
		this.isOpen = toggleEvent.newState === 'open';
		if (this.isOpen) {
			openLayer(this, {
				close: 'dismissLayer',
				isOpen: 'layerOpen',
			});
			return;
		}
		closeLayer(this);
	}
	handleToggle(toggleEvent) {
		this.emit(toggleEvent.newState === 'open' ? 'validity-note:open' : 'validity-note:close', {
			value: this.state.message,
		});
	}
	onDisconnect() {
		this.release();
		this.anchor = null;
		this.landed = false;
		this.placeToken += 1;
		this.isOpen = false;
		closeLayer(this);
	}
	toneName() {
		return TONES.has(this.state.tone) ? this.state.tone : 'warning';
	}
	toneGlyph() {
		return toneIcon(this.toneName());
	}
	render() {
		this.html`
			<div #shell
				class="note-shell popover-motion glass"
				popover="manual"
				data-arrow
				data-placement=${this.state.placement}
				data-tone=${this.toneName}
				?data-placing=${this.state.placing}
				style=${() => {
					return `left:${this.state.x}px;top:${this.state.y}px;--tip-arrow-offset:${this.state.arrowOffset}px;`;
				}}
				@beforetoggle=${this.handleBeforeToggle}
				@toggle=${this.handleToggle}>
				<div class="note-body" data-direction="row" data-align="start" data-gap="sm">
					<ui-icon class="note-icon" .state.name=${this.toneGlyph} .state.size=${'sm'}></ui-icon>
					<span class="note-text" role="alert">${this.state.message}</span>
				</div>
				<span class="tip-arrow" aria-hidden="true"></span>
			</div>
		`;
	}
}
customElements.define('ui-validity-note', UIValidityNote);
