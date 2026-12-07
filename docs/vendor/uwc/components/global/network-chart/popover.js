/*
 * The details of a picked device over the map, where the device sits: a
 * ui-dialog preset that grows out of the card's box and shrinks back into it.
 * The chart slots its map in, so a press on the map is never a press outside:
 * a press on another card moves the open details over to that card instead of
 * closing them. A press anywhere else, Escape, or a scroll that carries the
 * card away closes them.
 */
import { slotContentMounted } from 'uwc/core/dom/lazyContent.js';
import { SurfaceController } from 'uwc/core/dom/surfaceController.js';
import { UIDialog } from 'uwc/dialog/index.js';
/**
 * `<ui-network-popover>` — the details ui-network-chart opens over its map
 * for the picked device. The map rides the `map` slot and the details the
 * default slot. The chart places them with openAt() and closes them with
 * close().
 */
export class UINetworkPopover extends UIDialog {
	static url = import.meta.url;
	static styles = {
		networkPopover: './popover.css',
	};
	/*
	 * Merges over ui-dialog's state: a card beside the device's card, level with
	 * its top, on its right where there is room, that grows out of it and points
	 * at it. No backdrop lies over the map, so it stays live around the details.
	 */
	static state = {
		mode: 'floating',
		placement: 'anchor',
		side: 'end',
		align: 'start',
		entrance: 'grow',
		showArrow: true,
		backdrop: 'none',
	};
	eventPrefix() {
		return 'network-popover';
	}
	// The map is the part before the dialog, so the host stays on the page while the details are closed.
	hasTrigger() {
		return true;
	}
	openDuration() {
		return 320;
	}
	closeDuration() {
		return 220;
	}
	// Room between the device's card and the details: the arrow stands in it and stops short of the card.
	anchorGap() {
		return 16;
	}
	arrowInset() {
		return 22;
	}
	// Details that fit no side of the card, as on a phone, open over it.
	overWhenCramped() {
		return true;
	}
	/*
	 * A press outside the map and the details closes them. The map is slotted
	 * into this host, so a press on it, a card included, is inside, and the
	 * chart moves the details to the card pressed. The dialog keeps Escape and
	 * the scroll close, so this hears only the press.
	 */
	pressOutside() {
		this.outsidePress ??= new SurfaceController(this, {
			surfaceRef: 'dialog',
			closeMethod: 'close',
			esc: false,
			outside: true,
			scroll: false,
		});
		return this.outsidePress;
	}
	showDialog(dialog, byHover) {
		super.showDialog(dialog, byHover);
		this.pressOutside().attach();
	}
	/*
	 * Every close comes through here: the chart's, Escape, a press outside and
	 * a scroll. It lets the press go and drops an openAt still waiting.
	 */
	close(returnValue) {
		this.openTurn += 1;
		this.outsidePress?.detach();
		return super.close(returnValue);
	}
	onDisconnect() {
		super.onDisconnect();
		this.outsidePress?.detach();
	}
	/**
	 * Open the details against an element, or move them to it when they are
	 * open at another: they grow out of its box, or glide over from where they
	 * are. Either waits for the next frame and for the details the caller just
	 * wrote to mount, so the card is measured whole before it is placed:
	 * measured any sooner, it is placed for a shorter box and then grows past
	 * the view. Details already on their way out take no open, as a close
	 * already leaving goes on.
	 * @param {Element|null} anchor - The element to place the details against. null closes them.
	 * @returns {Promise<void>} Settles once the details are shown or moved, or once a close or a newer open took over.
	 */
	async openAt(anchor) {
		if (!anchor) {
			this.close();
			return;
		}
		if (this.closing === true) {
			return;
		}
		this.openTurn += 1;
		const turn = this.openTurn;
		await this.nextFrame();
		await slotContentMounted(this, this.refs.content);
		if (turn !== this.openTurn) {
			return;
		}
		this.openFrom(anchor);
	}
	/*
	 * The map is the part before the dialog: the anchor until a card is one, and
	 * never hidden, since the details always sit at a card in it.
	 */
	triggerPart() {
		return this.htmlElement`<div class="network-popover-map" #trigger><slot name="map"></slot></div>`;
	}
}
customElements.define('ui-network-popover', UINetworkPopover);
