/**
 * <i0-component name="pulldown" tag="ui-pulldown" version="2.0.5">
 *
 * NAME: pulldown
 * TAG: ui-pulldown
 * VERSION: 2.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A full-screen sheet that drops from the top edge and is pulled back
 * up to close. It is ui-drawer's top-sheet preset: open is the overlay
 * boolean, and Escape, a press on the frost and a drag up close it
 * through pulldown:toggle, the page-wide message every pulldown
 * answers.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <button type="button" @click=${this.handleOpen}>Menu</button>
 * <ui-pulldown
 *   .state.open=${this.state.open}
 *   @pulldown:toggle=${this.handleToggle}>
 *   <nav>
 *     <a href="/">Home</a>
 *     <a href="/notes">Notes</a>
 *   </nav>
 * </ui-pulldown>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // pulldown:toggle detail.data is open. Escape, the backdrop and a drag up all send open false.
 * static state = {
 *   open: false,
 * };
 * handleOpen() {
 *   this.state.open = true;
 * }
 * handleToggle(domEvent) {
 *   this.state.open = domEvent.detail.data.open;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * pulldown:toggle { open }
 * pulldown:dragstart { open }
 * pulldown:drag { progress:number, barTop:number, delta:number }
 * pulldown:dragend { open }
 * drawer:open { open }
 * drawer:close { open }
 * drawer:after-close { open }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-drawer
 * ui-page-slide
 * ui-backdrop
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIDrawer } from 'uwc/drawer/index.js';
/*
 * `<ui-pulldown>` — the full-screen top sheet: ui-drawer's pull-down preset.
 * It drops from the top edge over the whole view. `state.open` is the overlay
 * boolean every overlay shares.
 *
 * BUILT ON ui-drawer, ui-dialog's edge preset. The sheet, the grab handle, the
 * shared drag, the clear scrim and the dismiss hook are the dialog's, so this
 * class keeps only the pulldown's contract: the tag, open, handlePosition,
 * dragToClose, the pulldown:* messages and the --pulldown-* variables.
 *
 * pulldown:toggle { open } is the page-wide message: every mounted pulldown
 * answers it, whatever it names. The pulldown settles its own closes and drags
 * on it, so a bar pinned to the sheet's edge snaps with the sheet.
 */
// handlePosition, the pulldown's word for where the grab bar sits, as the drawer's handle edge.
const HANDLE_FOR_POSITION = {
	bottom: 'inner',
	top: 'outer',
	none: 'none',
};
export class UIPullDown extends UIDrawer {
	static url = import.meta.url;
	static styles = {
		pulldown: './index.css',
	};
	static toggleEvent = 'pulldown:toggle';
	static toggleTarget = 'none';
	static dragEvents = 'pulldown';
	// A bar reads the sheet's bottom edge as barTop, the top it pins itself under.
	static dragEdgeKey = 'barTop';
	static state = {
		side: 'block-start',
		size: '100%',
		variant: 'plain',
		backdrop: 'clear',
		showClose: false,
		sharedDrag: true,
		/*
		 * Where the grab bar sits: bottom, the sheet's inner edge, gives a whole
		 * view of travel to pull it up by; top has almost none before it clears
		 * the edge; none hides it. Dragging the frost works wherever it sits.
		 */
		handlePosition: 'bottom',
		handle: 'inner',
		// Dragging the handle or the frost up closes the sheet. false turns the gesture off.
		dragToClose: true,
	};
	// Lets the scrim take a dismiss again once a drag's release has gone by.
	scrimRelease = null;
	onConnect() {
		super.onConnect();
		this.scrimRelease ??= this.createTimeout(this.releaseScrim, 0);
		this.observe('handlePosition', this.syncHandlePosition);
		this.syncHandlePosition();
	}
	onDisconnect() {
		super.onDisconnect();
		this.scrimRelease?.clear();
		this.releaseScrim(this);
	}
	syncHandlePosition() {
		this.state.handle = HANDLE_FOR_POSITION[this.state.handlePosition] ?? 'inner';
	}
	// The sheet draws no head: its content is the whole view.
	hideHead() {
		return true;
	}
	/*
	 * The bus is the close. Escape, the scrim and a press outside go out as
	 * pulldown:toggle, so every mounted pulldown and a bar close together.
	 */
	dismiss(reason) {
		if (reason === 'escape' && this.state.dismissable !== true) {
			return false;
		}
		this.emit('pulldown:toggle', {
			open: false,
		});
	}
	// The frost is the clear scrim behind the content, so the stage that holds the scrim and the card, not the card, carries the drag.
	dragSpec() {
		const spec = super.dragSpec();
		spec.target = this.pulldownDragTarget;
		return spec;
	}
	pulldownDragTarget() {
		return this.refs.stage;
	}
	// A press on the frost drags the sheet, as a press on the handle does. Slotted content never drags.
	isDragSurface(domEvent) {
		const scrim = this.refs.backdrop;
		const path = domEvent.composedPath?.() ?? [];
		if (scrim && path.includes(scrim)) {
			return true;
		}
		return super.isDragSurface(domEvent);
	}
	/*
	 * A drag holds the scrim, so the release that ends a drag from the frost is
	 * not a press that dismisses. The drag's release reaches the document
	 * before it reaches the scrim, so the hold lets go a turn after the settle.
	 */
	beginPanelDrag(startedOpen, session) {
		this.holdScrim();
		super.beginPanelDrag(startedOpen, session);
	}
	/*
	 * The sheet's own drag settles on the bus after the snap and the commit, a
	 * spring back too: a bar that rode the sheet's edge snaps home on it.
	 */
	settlePanelDrag(shouldOpen) {
		super.settlePanelDrag(shouldOpen);
		this.emit('pulldown:toggle', {
			open: shouldOpen,
		});
		this.scrimRelease?.run();
	}
	holdScrim() {
		this.scrimRelease?.clear();
		const scrim = this.refs.backdrop;
		if (scrim) {
			scrim.state.dismissable = false;
		}
	}
	// The release timer's callback: the timer hands the component in as its first argument.
	releaseScrim(component) {
		const scrim = component.refs.backdrop;
		if (scrim) {
			scrim.state.dismissable = component.state.dismissable;
		}
	}
}
customElements.define('ui-pulldown', UIPullDown);
