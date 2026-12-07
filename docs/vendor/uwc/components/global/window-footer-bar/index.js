/**
 * <i0-component name="window-footer-bar" tag="ui-window-footer-bar" version="1.1.1">
 *
 * NAME: window-footer-bar
 * TAG: ui-window-footer-bar
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The foot of a dialog or window: a frosted bar with start, center and
 * end regions for its actions. Start and end share the bar evenly, so
 * the center sits on the bar's middle line, and a region of controls
 * keeps their width, wrapping onto another line before it overlaps.
 * Free content, such as a composer, takes a line of its own after the
 * regions. contentComponent puts the owner's own content in the bar
 * instead. glass frosts the bar so content can scroll under it; clear
 * draws only its hairline. The owner places the bar and decides when it
 * shows.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-window-footer-bar>
 *   <ui-button slot="start" .state.text=${'Back'} .state.variant=${'ghost'}></ui-button>
 *   <ui-text slot="center" .state.variant=${'caption'} .state.text=${'Step 2 of 3'}></ui-text>
 *   <ui-button slot="end" .state.text=${'Next'} .state.tone=${'primary'}></ui-button>
 * </ui-window-footer-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-window-title-bar
 * ui-modal
 * ui-drawer
 * ui-region-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/region-bar/index.js';
import { syncSlotPresence, WebComponent } from 'uwc';
import { isMountable } from 'uwc/core/utilities.js';
/*
 * `<ui-window-footer-bar>` — the dialog foot, the twin of ui-window-title-bar
 * at the frame's other edge. Composes `<ui-region-bar>`, whose start, center
 * and end regions are public slots: start and end share the bar evenly, so
 * the center sits on the frame's middle line, and a region that holds
 * controls keeps their width, wrapping onto another line before it overlaps.
 *
 * The default slot takes free content, such as a composer or a toolbar, on a
 * line of its own after the regions: alone it fills the bar, and beside
 * filled regions it wraps under them.
 *
 * contentComponent puts the owner's own content in the bar instead: a
 * WebComponent class, mounted once and kept, or an element. The regions and
 * the free content leave while it is set and come back as they were when it
 * is cleared.
 *
 * The bar owns its fill, frost, hairline, corner and clip, and its inset.
 * The owner places it: ui-modal keeps it in the card's flow, raised over the
 * body by its measured height, and decides when it shows. ui-drawer keeps it
 * at the foot of its panel's column.
 *
 *   <ui-window-footer-bar>
 *     <ui-text slot="start" .state.variant=${'caption'}>Step 2 of 3</ui-text>
 *     <ui-button slot="end" .state.text=${'Next'} .state.tone=${'primary'}></ui-button>
 *   </ui-window-footer-bar>
 *
 * Author: Universal Web
 * Date: 2026-11-16
 */
export class UIWindowFooterBar extends WebComponent {
	static url = import.meta.url;
	static styles = {
		windowFooterBar: './index.css',
	};
	static state = {
		/*
		 * glass frosts the bar, so content can scroll under it. clear paints no
		 * fill, frost or drop of its own, so the bar sits on its frame's fill.
		 * A state key, always written .state.style: a bare .style= is the
		 * inline style.
		 */
		style: 'glass',
		/*
		 * The owner's own content: a WebComponent class the bar mounts one of
		 * and keeps, or an element. While one is set the bar holds it alone and
		 * the regions leave. null shows the regions.
		 */
		contentComponent: null,
	};
	onConnect() {
		super.onConnect();
		this.observe('style', this.syncStyle);
		this.syncStyle();
	}
	onRendered() {
		this.syncFreeSlot();
	}
	syncStyle() {
		this.dataset.style = this.state.style === 'clear' ? 'clear' : 'glass';
	}
	/*
	 * The free content's line shows only while the default slot holds
	 * something, so an empty one adds no row gap under the regions. The read
	 * is flattened, so an owner's forwarding slot that assigns nothing is no
	 * content.
	 */
	syncFreeSlot() {
		syncSlotPresence(this, this.refs.free_slot, this.refs.free, null);
	}
	// The owner's own content, when a spot can mount it. Otherwise the regions stay.
	ownContent() {
		const content = this.state.contentComponent;
		if (isMountable(content)) {
			return content;
		}
		return null;
	}
	/*
	 * What the bar holds: the owner's own content alone, or the three regions
	 * with the free content after them, in the region bar's own default slot.
	 * A swap keeps both, so the content comes back as the same instance and
	 * the regions as the same root.
	 */
	barContent() {
		return this.ownContent() ?? this.htmlElement`
			<ui-region-bar #regions class="footer-bar-regions">
				<slot name="start" slot="start"></slot>
				<slot name="center" slot="center"></slot>
				<slot name="end" slot="end"></slot>
				<div #free class="footer-bar-free" hidden>
					<slot #free_slot @slotchange=${this.syncFreeSlot}></slot>
				</div>
			</ui-region-bar>
		`;
	}
	render() {
		this.html`<div class="footer-bar">${this.barContent}</div>`;
	}
}
customElements.define('ui-window-footer-bar', UIWindowFooterBar);
