/**
 * <i0-component name="dock" tag="ui-dock" version="2.0.5">
 *
 * NAME: dock
 * TAG: ui-dock
 * CATEGORY: base>shell>bars
 * TAGS: dock, rail, navigation, indicator, frosted
 * VERSION: 2.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Icon rail. Content-sized and centred on its edge by default; stretch
 * spans the layout track with the items still together in the centre,
 * and fill shares the stretched rail among them. A mark tracks the
 * active item: dot (the default), a short bar, or none. It floats over
 * the rail's edge and takes no room. stretch moves the mark's two edges
 * apart; slide moves it as one box. surface frosted (the default) is a
 * see-through fill with a blur, and solid paints an opaque bar. An item
 * with hidden set is left out of the rail.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-dock
 *   .state.items=${this.state.items}
 *   .state.activeIndex=${this.state.active}
 *   @dock:select=${this.handleDockSelect}></ui-dock>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // dock:select detail.data is id.
 * static state = {
 *   active: 'wallet',
 *   items: [
 *     {
 *       id: 'wallet',
 *       icon: 'wallet',
 *       tooltip: 'Wallet',
 *     },
 *     {
 *       id: 'explore',
 *       icon: 'compass',
 *       tooltip: 'Explore',
 *     },
 *   ],
 * };
 * handleDockSelect(domEvent) {
 *   this.state.active = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * dock:select { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-dock-icon-button
 * ui-app-layout
 * ui-region-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/region-bar/index.js';
import { MovingIndicator, ResizeWatch, WebComponent } from 'uwc';
import { widthBelow } from 'uwc/core/environment/breakpoints.js';
import { isTrue, queueAsyncError } from 'uwc/core/utilities.js';
import { DockIconButton } from 'uwc/dock-icon-button/index.js';
const DOCK_INDICATOR = {
	prefix: 'dock-item',
};
/*
 * The mark reads the painted flag. A closure over activeIndex would go
 * stale when the list reuses a row.
 */
function isActiveDockButton(button) {
	return isTrue(button?.state?.active);
}
// `<ui-dock>` — a navigation rail. Composes a `<ui-region-bar>` and renders
// its `items` as `<ui-dock-icon-button>`s. A mark (dot, bar, or none) tracks
// the selected item through MovingIndicator. A click sets `activeIndex`
// itself: the dock listens on its own host for `dock:select`. A controlling
// consumer can still drive `activeIndex`. The dock never reads the router.
// Per-item `hidden` drops an item.
export class UIDock extends WebComponent {
	static url = import.meta.url;
	static styles = {
		dock: './index.css',
	};
	/*
	 * Per-theme RULE overrides (indicator thickness, rail hairlines) in
	 * `./themes/{id}.css` — adopted by theme, absent files are graceful.
	 */
	static themes = ['light', 'dark'];
	static state = {
		items: [],
		orientation: 'vertical',
		/*
		 * The mark on the active item. dot is a circle, bar is a short rule,
		 * none draws nothing.
		 */
		indicator: 'dot',
		/*
		 * How the mark moves. stretch runs its two edges on separate clocks.
		 * slide moves it as one box.
		 */
		indicatorMotion: 'stretch',
		activeIndex: '',
		stretch: false,
		/*
		 * How the items sit along a stretched rail: together in the centre, like the
		 * macOS dock (false), or sharing the rail's whole length evenly (true).
		 */
		fill: false,
		/* 'frosted', a see-through fill with a blur, or 'solid', an opaque bar. */
		surface: 'frosted',
	};
	indicator = null;
	railObserver = null;
	indicatorPrimed = false;
	/*
	 * The list merges this into each row and does not write the source item,
	 * so two docks can share one items array.
	 */
	rowOptions = {
		rowState: this.rowState,
	};
	onConnect() {
		/*
		 * Host decoration as a data-* attribute (CSS targets :host([data-orientation]))
		 * rather than imperative class toggles. Orientation is RESPONSIVE, not fixed:
		 * `state.orientation` is the large-viewport preference, but a mobile-width
		 * viewport collapses the rail to a horizontal bottom bar. resolveOrientation
		 * reads the current width bucket now — before first paint, off the viewport
		 * snapshot the service populates synchronously at import — so the first frame
		 * paints the correct axis. The viewport delegates re-resolve on change and
		 * snap only when that resolution changes the axis.
		 */
		this.resolveOrientation();
		this.observe([
			'stretch',
			'fill',
			'surface',
			'indicator',
			'indicatorMotion',
		], this.syncHost);
		this.syncHost();
		this.observeAsync('stretch', this.queueSnapIndicator);
		this.observeAsync('fill', this.queueSnapIndicator);
		/*
		 * The band padding changes with the mode, so the mark is measured
		 * again once that padding has laid the items out.
		 */
		this.observeAsync('indicator', this.queueSnapIndicator);
		this.observeAsync('activeIndex', this.handleActiveChange);
		this.observeAsync('items', this.queueSyncIndicator);
		/*
		 * A consumer re-driving the configured orientation (the large-viewport
		 * preference) re-resolves here. The viewport delegates do not see a
		 * same-viewport config change. Only a new axis queues a snap.
		 */
		this.observeAsync('orientation', this.handleOrientationChange);
		this.on('dock:select', this.handleItemSelect);
	}
	/* Host decoration the sheet reads. */
	syncHost() {
		this.toggleAttribute('data-stretch', isTrue(this.state.stretch));
		this.toggleAttribute('data-fill', isTrue(this.state.fill));
		this.dataset.surface = this.surfaceName();
		this.dataset.indicator = this.indicatorName();
		this.dataset.indicatorMotion = this.motionName();
	}
	surfaceName() {
		return this.state.surface === 'solid' ? 'solid' : 'frosted';
	}
	indicatorName() {
		const mode = this.state.indicator;
		if (mode === 'bar' || mode === 'none') {
			return mode;
		}
		return 'dot';
	}
	motionName() {
		if (this.state.indicatorMotion === 'slide') {
			return 'slide';
		}
		return 'stretch';
	}
	/*
	 * observeAsync does not catch the promise a callback returns. These
	 * waits are async, so a rejection is queued instead of floating.
	 */
	queueSnapIndicator() {
		this.snapIndicatorAfterLayout().catch(queueAsyncError);
	}
	queueSyncIndicator() {
		this.syncIndicatorAfterLayout().catch(queueAsyncError);
	}
	/*
	 * stretch, fill and a mode change move the icons under the mark; measure
	 * again once the frame has laid them out. Lands with no transition.
	 */
	async snapIndicatorAfterLayout() {
		await this.nextFrame();
		this.syncIndicator(true);
	}
	/*
	 * New rows have no box until the frame after the patch. The mark eases
	 * from wherever it already sits; this is not a snap.
	 */
	async syncIndicatorAfterLayout() {
		await this.nextFrame();
		this.syncActiveFlags();
		this.syncIndicator();
	}
	handleItemSelect(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		this.state.activeIndex = id;
	}
	/*
	 * The new value arrives first. It is an id, not a snap flag, so the
	 * mark eases. Rows already have boxes, so this does not wait a frame.
	 */
	handleActiveChange() {
		this.syncActiveFlags();
		this.syncIndicator();
	}
	/*
	 * The orientation observer and both viewport delegates share this. A size
	 * change is the rail watch's. Only a new axis queues a snap, and it waits
	 * a frame: the rail's data-direction is a patch that lands after this.
	 */
	handleOrientationChange() {
		if (this.resolveOrientation()) {
			this.queueSnapIndicator();
		}
	}
	onMount() {
		/*
		 * Disconnect destroys the indicator and the delegate sweep drops
		 * the viewport listeners. Until that happens the same mark is live,
		 * and a second pair would stack on it.
		 */
		if (!this.indicator) {
			this.indicator = MovingIndicator.create(this.refs.indicator, DOCK_INDICATOR);
			this.railObserver = new ResizeWatch(this, 'onRailResize');
			this.railObserver.observe(this.refs.rail);
			this.delegate('viewport:resize', this.handleOrientationChange);
			this.delegate('viewport:change', this.handleOrientationChange);
		}
		this.syncActiveFlags();
		this.snapIndicatorAfterLayout().catch(queueAsyncError);
	}
	/*
	 * The watch reports the rail as soon as it observes it, and that first
	 * report lands the mark with no transition. A later one eases, so a
	 * travel in flight retargets and an items change keeps its ease.
	 */
	onRailResize() {
		this.syncIndicator(this.indicatorPrimed !== true);
		this.indicatorPrimed = true;
	}
	onDisconnect() {
		this.railObserver?.disconnect();
		this.railObserver = null;
		this.indicatorPrimed = false;
		this.indicator?.destroy();
		this.indicator = null;
	}
	/*
	 * Effective orientation = the configured `state.orientation` (the large-viewport
	 * preference) UNLESS the viewport is mobile-width (xs/sm bucket, below the
	 * sm/768px edge), which collapses any rail to a horizontal bottom bar. The width
	 * bucket is read straight off the shared viewport snapshot — the same source
	 * `reflectViewport` uses for `data-viewport-width` — so the inner rail flips on the exact
	 * same px edge as `global-dock`'s outer container, with no em/px zoom desync.
	 * Writes the host data-* attribute only on a real change and returns
	 * whether it wrote. A viewport resize that kept the axis does not snap.
	 * Rail axis bindings read `state.orientation` plus the viewport width bucket.
	 */
	resolveOrientation() {
		const effective = this.effectiveOrientation();
		if (this.dataset.orientation !== effective) {
			this.dataset.orientation = effective;
			this.stateBus?.notify('orientation');
			return true;
		}
		return false;
	}
	/*
	 * Below the md bucket (768px) any rail becomes a horizontal bottom bar: the
	 * SAME edge `global-dock` flips its outer container on via
	 * `data-viewport-width`, so the inner rail and the outer chrome switch axis
	 * in lockstep, on the px breakpoint rather than an em media query that would
	 * drift under user font scaling.
	 */
	effectiveOrientation() {
		const bucket = this.global?.environment?.viewport?.w ?? 'lg';
		const configured = this.state.orientation === 'horizontal' ? 'horizontal' : 'vertical';
		return widthBelow(bucket, 'md') ? 'horizontal' : configured;
	}
	railDirection() {
		return this.effectiveOrientation() === 'horizontal' ? 'row' : 'column';
	}
	/* A content-sized rail has no room to spare, so this only shows once the dock is stretched. */
	railJustify() {
		return isTrue(this.state.fill) ? 'around' : 'center';
	}
	/*
	 * Paint for one row. The list merges it. The source item stays untouched.
	 */
	rowState(item) {
		return {
			active: item?.id === this.state.activeIndex,
		};
	}
	syncActiveFlags() {
		this.list('items')?.reapplyRowState();
	}
	/*
	 * `snap` is a real jump-or-ease flag. An observeAsync callback receives
	 * the new value first, so this is only called from the named handlers.
	 */
	syncIndicator(snap = false) {
		if (!this.indicator) {
			return;
		}
		if (this.indicatorName() === 'none') {
			this.indicator.hide();
			return;
		}
		const activeButton = this.findChild('ui-dock-icon-button', isActiveDockButton);
		this.indicator.moveTo(activeButton, snap);
	}
	render() {
		this.html`
			<ui-region-bar class="dock">
				<div slot="center" class="dock-rail" #rail
					data-direction=${this.railDirection}
					data-align=${'center'}
					data-gap=${'xs'}
					data-justify=${this.railJustify}>
					<div class="dock-indicator" #indicator></div>
					${this.filter('items', DockIconButton, 'hidden', this.rowOptions)}
				</div>
			</ui-region-bar>
		`;
	}
}
customElements.define('ui-dock', UIDock);
