/**
 * <i0-component name="drawer" tag="ui-drawer" version="3.3.7">
 *
 * NAME: drawer
 * TAG: ui-drawer
 * VERSION: 3.3.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Edge drawer (backdrop + surface + head + body + foot). The head and
 * the foot are the window's own bars, ui-window-title-bar and
 * ui-window-footer-bar, the bars a modal wears. There is no ui-sheet
 * tag. Side tokens are logical: start | end | block-start | block-end
 * (RTL flips inline edges). Physical side aliases map left→start,
 * right→end, top→block-start, bottom→block-end.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-drawer .state.side=${'end'} .state.heading=${'Inbox'} .state.showClose=${true}>
 *     <p>Body</p>
 *     <div slot="footer">Done</div>
 *   </ui-drawer>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIDrawer } from './index.js';
 *   const host = new UIDrawer({ side: 'end', heading: 'Inbox', showClose: true });
 *   document.body.append(host);
 *   host.open();
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * drawer:open { open }
 * drawer:close { open }
 * drawer:after-close { open }
 * drawer:resize { size:number }
 * drawer:dragstart { open }
 * drawer:drag { progress:number, edge:number, delta:number }
 * drawer:dragend { open }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-window-title-bar
 * ui-window-footer-bar
 * ui-modal
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIDialog } from 'uwc/dialog/index.js';
// The grow's open and close, in ms, on the grow's spring.
const GROW_OPEN_MS = 420;
const GROW_CLOSE_MS = 300;
/*
 * `<ui-drawer>` — the edge sheet: ui-dialog at the edge of the view, with the
 * drawer's defaults and its events. There is no `ui-sheet` tag. Side tokens
 * are logical (`start` | `end` | `block-start` | `block-end`), so RTL flips
 * the inline edges, and the physical names alias: left→start, right→end,
 * top→block-start, bottom→block-end.
 *
 * The dialog draws and runs it: the card, the scrim, the window bar and the
 * footer bar, the edge's looks (panel, floor, page, plain) and a page's
 * entrances, the drag to close, the edge swipe, the shared drag, the handle,
 * the resize, the dock, the opener, the hotkey, the toggle message and the
 * grow. This preset keeps the drawer's own policy:
 * - its defaults: the edge on side end, a glass card under a clear bar, the
 *   heading in the middle, the close shown, and a dim scrim;
 * - its events, which bubble: drawer:open as open() opens it, drawer:close as
 *   close() starts the leave, the flag already false, and drawer:after-close
 *   once the leave has played, whichever way it closed. A write to the open
 *   flag announces no open and no close;
 * - dismissable, which Escape, the scrim and a press outside a floating
 *   drawer all ask, and blockScroll, which alone locks the page behind a modal
 *   drawer. A floating drawer draws no scrim;
 * - a body that is a column the card's size, so what it holds fills it and
 *   scrolls itself, and the footer slot as the foot's free line;
 * - openFrom, which grows one open out of any element, whatever the entrance;
 * - the side and the variant, written back as their own words.
 *
 * ui-page-slide is its page preset, ui-pulldown its full-screen top sheet,
 * and ui-sidebar its rail. Every close from the chrome (Escape, the scrim, a
 * press outside, the close button) runs through `dismiss(reason)`, which a
 * preset that settles on a bus overrides.
 *
 *   <ui-drawer .state.open=${open} .state.heading=${'Notifications'}>
 *     <button slot="header-end" type="button">Clear All</button>
 *     …body…
 *     <ui-button slot="footer-end" .state.text=${'Done'}></ui-button>
 *   </ui-drawer>
 */
export class UIDrawer extends UIDialog {
	static url = import.meta.url;
	static styles = {
		drawer: './index.css',
	};
	static state = {
		placement: 'edge',
		side: 'end',
		entrance: 'edge',
		style: 'glass',
		headStyle: 'clear',
		headAlign: 'center',
		showClose: true,
		// The scrim behind a modal drawer: dim shades the page, clear draws nothing and still takes the press that closes. true is dim, false clear.
		backdrop: 'dim',
		// Escape, the scrim and a press outside a floating drawer close it. false leaves the close to the caller.
		dismissable: true,
		// The page behind a modal drawer holds still while it is open. Off, the page still scrolls under the scrim.
		blockScroll: false,
	};
	// True while a write to the open flag drives the dialog (syncOpen): that close announces no drawer:close.
	flagTurn = false;
	// True from openFrom until that open has closed: the open grows out of the element, and its close shrinks back into it.
	growOnce = false;
	onConnect() {
		super.onConnect();
		this.observe('side', this.syncSideAttr);
		this.observe('variant', this.syncVariantAttr);
		this.observe('dismissable', this.syncDismissable);
		this.syncSideAttr(this.state.side);
		this.syncVariantAttr(this.state.variant);
		this.syncDismissable();
	}
	eventPrefix() {
		return 'drawer';
	}
	/*
	 * The drawer's events bubble and compose, so a page hears them anywhere
	 * above it. The dialog's close fires once the leave has played, which is the
	 * drawer's after-close. The drawer announces its own open (open), so the
	 * dialog's is not heard twice.
	 */
	emitOwn(action, data, init) {
		if (action === 'open') {
			return true;
		}
		return this.emit(`drawer:${action === 'close' ? 'after-close' : action}`, data, {
			cancelable: init?.cancelable === true,
		});
	}
	// A write to the open flag opens and closes the drawer without a word: only open() and close() announce. The leave's end still fires drawer:after-close.
	syncOpen() {
		this.flagTurn = true;
		super.syncOpen();
		this.flagTurn = false;
	}
	/**
	 * Open the drawer. A drawer that is closed, or on its way out, announces
	 * drawer:open; one already open does nothing. Before the first render the
	 * flag holds the open, and the mount shows it.
	 * @returns {void}
	 */
	open() {
		const arriving = this.state.open !== true;
		this.state.open = true;
		super.open();
		if (arriving && this.flagTurn !== true) {
			this.emit('drawer:open', {
				open: true,
			});
		}
	}
	/**
	 * Close the drawer. The flag is false as the leave starts, and drawer:close
	 * goes out then; drawer:after-close follows once the leave has played. An
	 * Escape the drawer is not dismissable by is refused. Every close writes the
	 * flag, so the flag asking for the open again during the leave takes the
	 * card back (flagClosed).
	 * @param {string} [reason] - Why it closes: 'escape', or nothing.
	 * @returns {boolean|void} False when the close is refused.
	 */
	close(reason) {
		if (reason === 'escape' && this.state.dismissable === false) {
			return false;
		}
		const leaving = this.state.open === true;
		this.state.open = false;
		this.flagClosed = true;
		if (leaving && this.flagTurn !== true) {
			this.emit('drawer:close', {
				open: false,
			});
		}
		super.close();
	}
	/**
	 * The reader closed the drawer from its chrome: Escape (reason 'escape'),
	 * the scrim, a press outside, or the close button. A preset that settles
	 * its closes on a bus answers here.
	 * @param {string} [reason] - Why it closes: 'escape', or nothing.
	 * @returns {boolean|void} False when the close is refused.
	 */
	dismiss(reason) {
		return this.close(reason);
	}
	/**
	 * Open growing out of an element's box, whatever the entrance, and shrink
	 * back into the last box it drew as the drawer closes. On an open drawer the
	 * element only becomes where its close shrinks to.
	 * @param {Element} element - The element to grow from.
	 * @returns {boolean} True when this call opened the drawer; false when it was already open.
	 */
	openFrom(element) {
		if (this.state.open === true) {
			return super.openFrom(element);
		}
		this.growOnce = true;
		this.state.anchor = element;
		this.open();
		return this.state.open === true;
	}
	// An open from openFrom grows and shrinks back whatever the entrance; the grow entrance grows every open out of its anchor.
	growsOut() {
		return this.growOnce === true || super.growsOut();
	}
	// The open that grew has closed, so the next open slides in unless it grows again.
	finishClose(returnValue) {
		if (this.closeOwed === true) {
			this.growOnce = false;
		}
		super.finishClose(returnValue);
	}
	openDuration() {
		return GROW_OPEN_MS;
	}
	closeDuration() {
		return GROW_CLOSE_MS;
	}
	modalBackdropDismissable() {
		return this.state.dismissable !== false;
	}
	// Only blockScroll locks the page behind a modal drawer.
	modalBackdropLock() {
		return this.state.blockScroll === true && super.modalBackdropLock();
	}
	// A floating drawer draws no scrim: the page around it stays live, and a press outside closes it while it is dismissable.
	floatingBackdrop() {
		return false;
	}
	// A press outside a floating drawer closes it, and it takes Escape, while it is dismissable.
	syncDismissable() {
		const outside = this.state.dismissable !== false;
		if (this.state.closeOnOutside !== outside) {
			this.state.closeOnOutside = outside;
		}
	}
	// The body is a column the card's size: what it holds fills it and scrolls itself.
	bodyFills() {
		return true;
	}
	// The footer slot is the foot's free line, a whole line under its regions.
	footerRegion() {
		return null;
	}
	/*
	 * The side reads its logical word: left, right, top and bottom are start,
	 * end, block-start and block-end, and any other word is end. The dialog
	 * writes it on the host. A preset with its own words for the side takes it
	 * here.
	 */
	syncSideAttr() {
		const next = this.dialogSide();
		if (next !== this.state.side) {
			this.state.side = next;
		}
	}
	// The host says which look the drawer wears, and the variant reads its word: any other is panel. A preset with its own looks takes it here.
	syncVariantAttr() {
		const next = this.edgeVariant() ?? 'panel';
		this.dataset.variant = next;
		if (next !== this.state.variant) {
			this.state.variant = next;
		}
	}
}
customElements.define('ui-drawer', UIDrawer);
