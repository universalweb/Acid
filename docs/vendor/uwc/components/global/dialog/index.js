/**
 * <i0-component name="dialog" tag="ui-dialog" version="1.8.4">
 *
 * NAME: dialog
 * TAG: ui-dialog
 * VERSION: 1.8.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The one dialog surface the overlay presets build on: a native dialog
 * with a window bar, a scrolling body and a footer bar. It opens as a
 * modal, which locks the page behind a backdrop, or as a window the
 * page stays usable around. The user can move it by its bar and resize
 * it from its edges and corners, maximize it, fold it to its bar, or
 * take it to the whole screen. The bar's three regions take the
 * header-start, header-center and header-end slots, and the footer bar
 * takes the footer-start, footer-center and footer-end slots or a
 * component of the caller's own. It sits in the middle, hangs from the
 * top, runs along an edge, or sits over or beside an element with an
 * arrow, and can grow out of it. ui-modal is its modal preset,
 * ui-popover and ui-floating-panel are floating cards at their own
 * trigger, and ui-morph grows a window out of its own button.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-button @button:click=${this.handleOpen}>Rename</ui-button>
 * <ui-dialog
 *   .state.open=${this.state.open}
 *   .state.heading=${'Rename file'}
 *   .state.showClose=${true}
 *   @dialog:close=${this.handleClose}>
 *   <p>Pick a new name for the file.</p>
 * </ui-dialog>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // dialog:close detail.data is { returnValue, open }.
 * static state = {
 *   open: false,
 * };
 * handleOpen() {
 *   this.state.open = true;
 * }
 * handleClose() {
 *   this.state.open = false;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * dialog:open { open }
 * dialog:cancel
 * dialog:close { open, returnValue:string }
 * dialog:maximize { maximized }
 * dialog:minimize { minimized }
 * dialog:fullscreen { fullscreen }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-modal
 * ui-popover
 * ui-floating-panel
 * ui-morph
 * ui-alert-dialog
 * ui-maximize-button
 * ui-icon-button
 * ui-close-button
 * ui-window-title-bar
 * ui-window-footer-bar
 * ui-backdrop
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/backdrop/index.js';
import 'uwc/close-button/index.js';
import 'uwc/history-buttons/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/surface-edge/index.js';
import 'uwc/window-footer-bar/index.js';
import 'uwc/window-title-bar/index.js';
import {
	classList,
	composeAria,
	isSlotFilled,
	OverlayController,
	pointerHovers,
	separatorKey,
	syncSlotPresence,
	WebComponent,
} from 'uwc';
import { originIsInteractive } from 'uwc/core/behaviors/grabPan.js';
import { anchorArrow, computeAnchor, computeInPlace } from 'uwc/core/dom/anchor.js';
import { AnchorBox } from 'uwc/core/dom/anchorBox.js';
import { inlineIsRtl, logicalSide } from 'uwc/core/dom/direction.js';
import {
	deepestActiveElement,
	FOCUS_IN_PLACE,
	focusIfConnected,
	hasFocusWithin,
	priorFocus,
} from 'uwc/core/dom/focus.js';
import {
	isFullscreen,
	listenFullscreen,
	releaseFullscreen,
	toggleFullscreen,
} from 'uwc/core/dom/fullscreen.js';
import { HideOnScroll } from 'uwc/core/dom/hideOnScroll.js';
import { LazyContent } from 'uwc/core/dom/lazyContent.js';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { SurfaceController } from 'uwc/core/dom/surfaceController.js';
import { frameMoveKey, MOVE_HINT, WindowFrame } from 'uwc/core/gestures/windowFrame.js';
import { inCustomElementReaction } from 'uwc/core/lifecycle/reactionDepth.js';
import { layerOutlet } from 'uwc/core/partials/layerOutlet.js';
import { windowGrips } from 'uwc/core/partials/windowGrips.js';
import {
	clamp,
	dropUnsub,
	isBoolean,
	isFiniteNumber,
	isFunction,
	isMountable,
	isString,
	isTrue,
	isWebComponentClass,
	queueAsyncError,
} from 'uwc/core/utilities.js';
import { withinPaddedRect } from 'uwc/menu/geometry.js';
import {
	closedPose,
	DRAG_REFUSED,
	edgeAxis,
	edgeSide,
	growSign,
	innerEdgeOf,
	innerGrip,
	openingWay,
	pxLength,
	shiftPose,
	sizeBounds,
	sizeLength,
} from './edge.js';
import {
	canonicalAlign,
	canonicalCorner,
	canonicalEntrance,
	canonicalGrab,
	canonicalPlacement,
	clampedAngle,
	CORNER_ENTRANCES,
	INLINE_SIDES,
	nearestClosed,
	PAGE_ENTRANCES,
	PATH_ENTRANCES,
	radialTravel,
	rotateRadians,
	samplePath,
	transformShift,
} from './page.js';
import {
	boxOf,
	CENTRED,
	geometryFrom,
	geometryOf,
	HUNG,
	isPlaced,
	PINNED,
	pixels,
	restOf,
} from './place.js';
/*
 * A dialog's events stay with the dialog that fired them, as a native dialog's
 * close and cancel do: they do not bubble, so a dialog opened inside another
 * never reaches a listener on the one around it. They are composed, so a
 * component that draws the dialog in its own shadow still hears them on its host.
 */
const OWN_EVENT = {
	bubbles: false,
};
const OWN_CANCELABLE_EVENT = {
	bubbles: false,
	cancelable: true,
};
// The focus events of a change of way's round trip, which the host holds from the content (holdSwapFocus).
const SWAP_FOCUS_EVENTS = [
	'focus',
	'blur',
	'focusin',
	'focusout',
];
const SWAP_HOLD = {
	capture: true,
};
// The arrow's fade in once a box morph has landed: the card's own fade, --duration-fast.
/*
 * The room around the body's content, as the scroll area's padding: the sheet
 * sets the three lengths on the body for each way the card is drawn (a bar, a
 * footer bar, neither), and they resolve inside the scroll area.
 */
const BODY_PADDING = 'var(--dialog-body-padding-block-start) var(--dialog-body-padding-inline) var(--dialog-body-padding-block-end)';
/**
 * The scroll fade once the bars lie over the body: the glass of a bar is that
 * edge, so the edge it covers keeps no fade.
 * @param {*} fade - The fade asked for: both, start, end or none.
 * @param {boolean} startCovered - A bar lies over the start edge.
 * @param {boolean} endCovered - A bar lies over the end edge.
 * @returns {string} The fade left: both, start, end or none.
 */
function uncoveredFade(fade, startCovered, endCovered) {
	const start = (fade === 'both' || fade === 'start') && !startCovered;
	const end = (fade === 'both' || fade === 'end') && !endCovered;
	if (start && end) {
		return 'both';
	}
	if (start) {
		return 'start';
	}
	return end ? 'end' : 'none';
}
const ARROW_FADE_MS = 180;
const ARROW_FADE = [
	{
		opacity: 0,
	},
	{
		opacity: 1,
	},
];
// The core content rise, the one CSS animation a grow's gate waits out (liftRise).
function isContentRise(animation) {
	return animation.animationName === 'content-rise';
}
function animationDone(animation) {
	return animation.finished;
}
// A hover delay key in ms: its number, else the default for a key that holds none.
function hoverDelay(value, fallback) {
	const delay = Number(value);
	return Number.isFinite(delay) ? delay : fallback;
}
// The watch on the pointer's way while a hover may close the card only reads it, so it never holds a scroll back.
const HOVER_WATCH = {
	passive: true,
};
// Room in px past the gap between the anchor and the card that still counts as on one of them.
const HOVER_SLACK = 10;
// Where a dialog can sit. Any other word is center.
const PLACEMENTS = new Set([
	'center',
	'top',
	'edge',
	'over',
	'anchor',
]);
// Where the Back and Forward buttons (showNavigation) sit: the window bar's controls, the backdrop's top end corner, or a control area beside the card.
const NAVIGATION_PLACES = new Set([
	'header',
	'backdrop',
	'side',
]);
const SIDES = new Set([
	'start',
	'end',
	'block-start',
	'block-end',
]);
// The card's looks at the edge. Any other word is panel.
const VARIANTS = new Set([
	'panel',
	'floor',
	'page',
	'plain',
]);
// How far a floor plan's bar and content run: the page's measure, the width less the page gutter, or edge to edge. Any other word is measure.
const PLAN_WIDTHS = new Set([
	'measure',
	'fill',
	'full',
]);
function planWidth(word) {
	return PLAN_WIDTHS.has(word) ? word : 'measure';
}
// The side of the anchor computeAnchor names for each of the dialog's sides.
const ANCHOR_SIDES = new Map([
	[
		'start',
		'left',
	],
	[
		'end',
		'right',
	],
	[
		'block-start',
		'top',
	],
	[
		'block-end',
		'bottom',
	],
]);
// The stage padding that holds a card at the edge off its wall, per side: the room a docked rail takes beyond its own length.
const WALL_PADDING = {
	start: 'padding-inline-start',
	end: 'padding-inline-end',
	'block-start': 'padding-block-start',
	'block-end': 'padding-block-end',
};
// An opener the dialog tells a screen reader about: a native button.
function isNativeButton(element) {
	return element?.localName === 'button';
}
// A component opener that carries popup state as strings, such as ui-button.
function hasPopupState(element) {
	return isString(element?.state?.hasPopup);
}
export class UIDialog extends WebComponent {
	static url = import.meta.url;
	static styles = {
		contentRise: '../../core/dom/content-rise.css',
		windowGrips: '../../core/partials/window-grips.css',
		layerOutlet: '../../core/partials/layer-outlet.css',
		dialog: './index.css',
	};
	// The prefix of the shared drag's messages: <prefix>:dragstart, :drag and :dragend. Empty is the event prefix. A preset sets its own.
	static dragEvents = '';
	// The key a drag message carries the card's inner edge under. A preset sets its own.
	static dragEdgeKey = 'edge';
	/*
	 * The toggle message the dialog answers on the document bus, empty for
	 * <event prefix>:toggle, and whom a message names: required, only a target
	 * equal to the host's id; optional, every dialog when it names none; none,
	 * every dialog whatever it names. A preset sets its own.
	 */
	static toggleEvent = '';
	static toggleTarget = 'required';
	// The presses that keep their own gesture and never start the card's drag. A preset sets its own.
	static dragRefused = DRAG_REFUSED;
	static state = {
		/*
		 * How the dialog shows: modal, which locks the page behind a backdrop, or
		 * floating, a window the page stays usable around. An open dialog changes
		 * way at once, without a close. Empty reads modal, the older word.
		 */
		mode: '',
		// The older word for mode, read while mode is empty: false is floating.
		modal: true,
		/*
		 * A rail in the page, outside the top layer. Open, the dialog shows where
		 * the page does, with no scrim, no Escape, no press outside, no scroll
		 * lock and no focus move, and the page beside it stays live. At the edge
		 * it publishes the room it takes from its wall as data-docked-size (px),
		 * which a layout reads. It wins over mode, and an open dialog docks and
		 * leaves the page in place, without a close.
		 */
		docked: false,
		/*
		 * Where the card sits: center in the middle; top hung from the top, as a
		 * palette is; edge along one side of the view; over in place over the
		 * anchor; anchor beside it. over and anchor with no anchor read center,
		 * and so does any other word. An open dialog moves to its new place in
		 * one box morph.
		 */
		placement: 'center',
		/*
		 * The side for edge and anchor: start, end, block-start or block-end, and
		 * left, right, top and bottom as their aliases. Empty is the placement's
		 * own: end at the edge, block-end beside an anchor.
		 */
		side: '',
		// Where an anchor-placed card lines up along the anchor's side: start, center or end. Any other word is center.
		align: 'center',
		// The element an over or anchor card sits at, held by reference. openFrom sets it.
		anchor: null,
		// An arrow on the card's edge that faces the anchor, pointing at the anchor's middle, while the card sits beside it (placement anchor).
		showArrow: false,
		// The words of a preset's trigger (hasTrigger). A face in the trigger slot takes their place.
		text: 'Open',
		/*
		 * A preset's trigger shows the slotted face alone: an icon, a chip, a
		 * gauge. The button keeps focus, Enter and Space, and aria-expanded, and
		 * drops its padding, border, fill and hover scale.
		 */
		plainTrigger: false,
		// Host tabIndex never reaches a preset's trigger. Forward it so a consumer can make the trigger -1 or 0.
		tabIndex: 0,
		/*
		 * The trigger opens the card while the pointer rests on it, as well as on
		 * a press, and the card closes once neither the pointer nor focus is on
		 * the trigger or the card. A hover open moves no focus, and no backdrop
		 * lies over the page, so the way back to the trigger stays open. A touch
		 * never hovers: the press alone opens and closes the card.
		 */
		openOnHover: false,
		// Milliseconds the pointer rests on the trigger before the card opens.
		openDelay: 200,
		// Milliseconds after the pointer and focus have left before the card closes.
		closeDelay: 120,
		// An element whose press opens the dialog and closes it again, held by reference. A grow entrance grows out of it.
		opener: null,
		// A document key that opens the dialog and closes it again, as a combo ('\\', 'mod+k'). '' is none. A bare key stays with a field the reader types in.
		hotkey: '',
		open: false,
		closeOnBackdrop: true,
		/*
		 * The layer behind the card: dim, or clear, which draws nothing so the
		 * page stays in view while a press outside still reaches it. Empty is the
		 * way's own: a modal dims, and a floating dialog has none, so the page
		 * stays usable around it. A floating dialog with a backdrop takes a press
		 * outside the card, as a modal does, and closes on it (closeOnBackdrop).
		 */
		backdrop: '',
		/*
		 * A floating card at its anchor (placement over or anchor) closes when a
		 * scroller around the anchor scrolls, which carries the anchor away from
		 * it. A scroll inside the card leaves it open. false keeps it open. A modal
		 * dialog locks the page, and a card anywhere else sits at no element.
		 */
		closeOnScroll: true,
		/*
		 * A floating card closes on a press anywhere outside it, and the press
		 * still reaches the page; a press on its opener is the opener's own. It
		 * stands in front of the page as a passing card, so Escape closes it too.
		 * A modal dialog's backdrop takes that press instead, and a docked one
		 * stays open.
		 */
		closeOnOutside: false,
		// Initial-focus contract — explicit, no DOM queries. Accepts:
		//   true      → default: the dialog itself takes focus as it opens, in
		//               every engine and either way, never a control inside it.
		//   false     → no autofocus; what the show focused inside the dialog
		//               is blurred, so nothing ends up with a stray focus ring.
		//   function  → called once per open(); the returned element gets
		//               focused. Use this with a parent-scoped ref:
		//                 autoFocus: () => this.refs.confirmButton
		//   element   → focused directly on every open().
		// Anything else is treated like `true`.
		autoFocus: true,
		// Built-in window controls. Each flag is checked with strict equality
		// against `true`: anything else (false, undefined, null, '', 0, any
		// truthy non-boolean) leaves the matching button hidden, so a caller
		// has to opt in explicitly to surface a control. Toggling a flag at
		// runtime cleanly hides/reveals the button via the `?hidden`
		// attribute binding without DOM rebuilds. `showMaximize` reveals the
		// <ui-maximize-button> toggle; `showMinimize` reveals the separate
		// collapse button; `showClose` reveals the animated × via
		// <ui-close-button>; `showFullscreen` reveals a second
		// <ui-maximize-button>, kind fullscreen, that takes the window to the
		// whole screen and back.
		showClose: false,
		// The close's name for a screen reader and its icon (a lucide name): the bar's, the disc's and a page's tab.
		closeLabel: 'Close',
		closeIcon: 'x',
		showFullscreen: false,
		showMaximize: false,
		showMinimize: false,
		/*
		 * Back and Forward through the app's history, always drawn: a button
		 * with nowhere to go is disabled. The buttons ask the router with the
		 * reserved router:back and router:forward events, so the dialog
		 * imports no router. navigationPlace says where they sit: header (the
		 * window bar's controls, ahead of the others), backdrop (a group at
		 * the backdrop's top end corner) or side (a control area beside the
		 * card, at its end edge). navigationWords overrides their names by
		 * key (back, forward).
		 */
		showNavigation: false,
		navigationPlace: 'header',
		navigationWords: {},
		// 'normal' | 'maximized' | 'minimized'. The window controls write it and
		// a caller may too; it reflects onto the host as data-window. Close
		// resets it to 'normal'.
		windowState: 'normal',
		/*
		 * The window bar's side for the controls: end, as a Windows window has
		 * them, or start, as a macOS window does, with close outermost either
		 * way. left and right are the older words for start and end.
		 */
		controlsSide: 'end',
		// 'solid' (default) paints the opaque --popup-bg; 'glass' takes the house
		// `.glass` utility instead — the same glass ui-drawer's panel wears.
		// A palette or a transient overlay wants the page legible behind it; a
		// content or form dialog does not, so this stays off by default. A state
		// key, always written .state.style: a bare .style= is the inline style.
		style: 'solid',
		/*
		 * A tone for the edge along the card's top: accent, success, warning,
		 * danger, info or neutral. The card's border takes the same colour.
		 * edgeColor is any CSS colour in its place. Neither draws no edge.
		 */
		edge: '',
		edgeColor: '',
		/*
		 * The body pads nothing, so media runs to the card's sides and its foot.
		 * A bar keeps its room: the media starts under the window bar, never
		 * behind its frost, and ends over the footer bar.
		 */
		bleed: false,
		/*
		 * The body is a ui-scroll-area, and this object is its state: both edges
		 * fade, and only while there is more to scroll that way. An edge a bar
		 * lies over keeps no fade, since the bar's glass is that edge. Write a new
		 * object to change it.
		 */
		scrollFade: {
			fade: 'both',
			adaptiveFade: true,
		},
		// Optional window-bar title (native-OS-window style). Empty string = no
		// title shown; the bar still appears whenever any control flag is set.
		heading: '',
		/*
		 * How the window bar sits on the body. glass lays it over the body in
		 * frost, so the content scrolls up under it. clear sets it above the
		 * body on the card's own fill, with no frost, and nothing scrolls under it.
		 */
		headStyle: 'glass',
		/*
		 * Where the heading sits in the window bar: start, center or end. Empty
		 * reads headingPlace, so the heading sits opposite the controls unless
		 * that older word asks for center.
		 */
		headAlign: '',
		// The older word for headAlign, read while headAlign is empty: center, or opposite the controls.
		headingPlace: 'opposite',
		/*
		 * The heading wraps onto more lines and the bar grows with it, for a
		 * title that must read whole, such as a question. Off, a long title is
		 * cut. A minimized window's bar is a fixed chip, so it cuts either way.
		 */
		headingWrap: false,
		// The dialog's screen-reader attributes, one aria-<key> each. The heading names the dialog unless aria.label does.
		aria: {},
		// Optional continuation callback. Fires once when the dialog closes
		// (any path — button, Escape, backdrop, programmatic). Receives
		// `{ returnValue, source }`. Self-clears after firing so the same
		// dialog reopened with a different intent doesn't accidentally
		// re-invoke a stale handler.
		afterAction: null,
		// Enter / leave motion. Open scales and fades the dialog in from its
		// @starting-style; close plays the framework leave (`animateOut`) before
		// the native close. Either can be switched off per dialog. Resizing
		// (maximize / minimize) always animates; prefers-reduced-motion drops
		// the movement everywhere.
		animateOpen: true,
		animateClose: true,
		/*
		 * How the card comes in and goes. Empty is the placement's own: the
		 * dialog's own enter and leave, and at the edge edge, the card sliding in
		 * from its side and back out. grow grows the card out of its anchor's box
		 * as it opens, its head, body and foot rising in over the grow, and
		 * shrinks it back into the last box the anchor drew as it closes; with no
		 * anchor it plays the placement's own. A page at the edge also takes
		 * diagonal (a screen angle), swing (a corner hinge), tilt (the edge page
		 * cocked), iris (a circle from a corner) and rise (up from the bottom);
		 * another look given one of those slides in on its edge.
		 */
		entrance: '',
		// The corner a page's corner entrance leaves from: top-end, top-start, bottom-end or bottom-start.
		from: 'top-end',
		// The entrance's angle in degrees: a diagonal's travel, a swing's turn, a tilt's cock.
		angle: 45,
		/*
		 * The card's parts stay out of the DOM while the dialog is closed: the
		 * edge, the bar, the body, the footer and the grips are built as it opens,
		 * it shows once they have mounted, and it lets them go once it has closed.
		 * A lazy dialog announces its open as the open starts, so its owner can
		 * write the slotted content then, and it waits for that content to mount.
		 */
		lazy: false,
		// Written by the dialog, never by hand: true while a lazy dialog's parts are built.
		contentBuilt: false,
		// The user can drag the window by its title bar, and move it with the
		// arrow keys from the bar's Move window handle. Shows the bar.
		movable: false,
		// The user can drag any edge or corner to resize the window, and resize
		// it with the arrow keys from its bottom-right grip. Shows the bar. At the
		// edge only the inner edge resizes it, a separator the arrow keys step.
		resizable: false,
		// Where the window is, in px from where its placement rests it. A move or
		// a resize writes them; every close, and a change of place on an open
		// window, resets them to 0.
		offsetX: 0,
		offsetY: 0,
		// The window's size in px once resized; null is the content's size. A
		// resize writes both; every close resets them to null.
		width: null,
		height: null,
		/*
		 * How far the card reaches into the view at the edge: its width at a start
		 * or end side, its height at a block side. null is the placement's own
		 * (--dialog-size), a number is px, and a string is a CSS length, a percent
		 * being of the view. A resize from the inner edge writes px, and the size
		 * stays across a close.
		 */
		size: null,
		// Written by the dialog, never by hand: the inner edge's values in px while it takes a resize, the size it shows and its bounds.
		sizeRange: {
			now: 0,
			min: 0,
			max: 0,
		},
		/*
		 * The card's look at the edge. panel is the card held off its side, its
		 * fill the style's. floor paints no fill: the bar and what the body holds
		 * paint themselves. page is a document over the view that leaves a rail
		 * of the page behind on the far side; its close is a tab hung into the
		 * rail, and it draws no bar. plain sits flush along its whole side,
		 * square, with a rim on the edge that faces the page. Any other word is
		 * panel. Anywhere but the edge the card is the dialog's own.
		 */
		variant: 'panel',
		/*
		 * A grab bar on the card at the edge: inner, on the edge that faces the
		 * page, outer, on the edge against the screen's, or none. The card keeps
		 * its room on that edge.
		 */
		handle: 'none',
		/*
		 * Where a close with no bar sits at the edge: a page's tab, or the disc a
		 * card with no bar wears. outside hangs the tab into the rail, edge sets it
		 * across the page's edge, inside holds it in the page.
		 */
		closePlacement: 'outside',
		// Where along the page's leading edge the tab sits: start, center or end.
		closeAlign: 'start',
		/*
		 * Who may grab a page itself to drag it: touch, a touch or a pen anywhere
		 * on the page while a mouse selects its text; always, every pointer; never,
		 * the tab alone.
		 */
		grabPage: 'touch',
		// The body's content sits in the middle of the card while it fits, and starts at the top once it scrolls.
		centerContent: false,
		/*
		 * A page as an open floor plan: no fill, no rail and no tab. The bar is
		 * glass of its own, and the bar and the content float over the dimmed,
		 * blurred backdrop, where a press on the open floor closes the dialog. A
		 * page at the edge only.
		 */
		floorPlan: false,
		// How far a floor plan's bar runs: measure (the page's content width), fill (the width less the page gutter) or full (edge to edge).
		barWidth: 'measure',
		// How far a floor plan's content runs, in barWidth's words.
		contentWidth: 'measure',
		// A WebComponent class or an element the body mounts ahead of its slot. A class mounts one kept instance.
		contentComponent: null,
		/*
		 * A thin strip at the screen edge on the card's side, drawn while the
		 * dialog is closed at the edge: a drag on it brings the card in with the
		 * pointer. Let go past a third of the way, or with a flick, and it opens
		 * where the drag put it, with no grow; let go early, and it goes back out.
		 */
		swipeToOpen: false,
		/*
		 * The card's drag at the edge is published on the bus, as <prefix>:dragstart,
		 * :drag and :dragend (static dragEvents, else the event prefix), and a drag
		 * another element publishes there moves the card: its inner edge follows
		 * the edge the messages carry (static dragEdgeKey).
		 */
		sharedDrag: false,
		/*
		 * The card's own drag closes it at the edge: a press on its bar, its
		 * chrome or a page's tab takes the card out along its side, and a release
		 * past a third of the way, or a flick, closes it. A control keeps its
		 * press, and the content keeps its presses unless grabPage lets a page be
		 * grabbed. A maximized or minimized card holds still. false turns it off.
		 */
		dragToClose: true,
		/*
		 * The caller's own footer: a WebComponent class the footer bar mounts one
		 * of and keeps, or an element. While one is set the bar holds it alone
		 * and shows no footer slots. null fills the bar from the footer-start,
		 * footer-center and footer-end slots.
		 */
		footerComponent: null,
		// Measured, never set by hand: the footer bar's height in px, the room the body keeps under its content.
		footerHeight: 0,
		// Measured, never set by hand: the title bar's height in px, the room the body keeps over its content.
		headHeight: 0,
		// Heard, never set by hand: true while a header slot holds content, which shows the bar.
		headerSlotted: false,
		/*
		 * Heard, never set by hand: true while the window holds the whole screen,
		 * the platform's or, where it has none, the page's own. setFullscreen asks.
		 */
		onScreen: false,
	};
	// Every open and close takes the next turn, so a lazy open whose parts mount after a close or a newer open does nothing.
	openTurn = 0;
	// True while a lazy open waits for its parts to mount: announced, not shown yet.
	opening = false;
	// True from an open's show or announcement until its close finishes, so each open finishes one close.
	closeOwed = false;
	// Every close's leave and every reopen takes the next turn, so a leave a reopen or a newer close overtook stands down.
	leaveTurn = 0;
	// True once the open flag asks for a close: the flag asking for the open again during the leave takes the card back (syncOpen).
	flagClosed = false;
	// True while the native dialog is open in the page because it docked (showNative): the open attribute is all a docked and a modal dialog share, and the test DOM matches no :modal.
	shownDocked = false;
	// A lazy dialog's parts: built as it opens, released once it has closed.
	lazyContent = new LazyContent(this, {
		flag: 'contentBuilt',
		root: 'built',
		slot: 'content',
	});
	// The arrow's wait while a box morph plays, then its fade in (holdArrow).
	arrowHold = null;
	// The scroll close of a floating card at its anchor (syncScrollClose). Made on the first one.
	scrollHide = null;
	// The press-outside close of a floating card (syncOutsideClose): a SurfaceController that arms only the outside press. Made on the first one.
	outsideClose = null;
	// Every show takes the next turn, so a rise that settles after a newer show leaves that show's gate alone.
	riseTurn = 0;
	// The open and the close a hover arms (ComponentTimeout handles), made as the first is armed.
	hoverOpenTimer = null;
	hoverCloseTimer = null;
	// The document's pointer watch while a card a hover may close is open (watchHoverLeave).
	hoverWatch = null;
	// Whether the pointer is on the trigger or the card, as the trigger and the watch last saw it.
	pointerOver = false;
	// True while a hover opens the dialog: that open takes no focus, and focus goes back to the opener.
	openByHover = false;
	// The watch on the card's and the view's size while the inner edge takes a resize (syncSizeWatch).
	sizeWatch = null;
	// True while a drag on the inner edge runs, so its release commits the size once, and the bounds read as it began.
	resizingEdge = false;
	edgeBounds = null;
	// The swipe strip's drag (dragSnap), filed in gestureUnsubs.
	swipeDrag = null;
	// Whether the drag running now started open, the card's inner edge on screen as it started, and its travel's length.
	dragFromOpen = true;
	dragEdge = 0;
	panelExtent = 0;
	// A page's closed pose, read as a drag starts: { x, y, turn }. A path entrance's path: the grabbed point's { points, length }, or an iris's corner { x, y, reach }.
	pagePose = null;
	dragPath = null;
	// True while a drag from closed shows the dialog that no open has taken yet. Every reveal takes the next turn, so a spring-back a newer drag overtook hides nothing.
	revealed = false;
	revealTurn = 0;
	// Set while a drag's release opens or closes the dialog: the drag put the card where it lands, so nothing grows or shrinks.
	dragCommit = false;
	// Whether the card follows another element's shared drag, and its inner edge at its open pose.
	following = false;
	followRest = 0;
	// The opener the press listener is on, and the controller that lets it go (syncOpener).
	boundOpener = null;
	openerAbort = null;
	// Lets the hotkey go: what core's hotKey hands back.
	hotkeyRelease = null;
	// A lazy open still building never shows in a dialog that has left the page, and nothing a hover armed outlives it.
	onDisconnect() {
		this.openTurn += 1;
		this.opening = false;
		this.dropHover();
		this.pointerOver = false;
		this.releaseOpener();
		this.releaseHotkey();
		this.scrollHide?.detach();
		this.outsideClose?.detach();
		this.dropMorph(this.morphAnim);
		this.overlayCtl?.disconnect();
		this.barWatch?.disconnect();
		this.sizeWatch?.disconnect();
		releaseFullscreen(this.refs.stage);
		/*
		 * The gesture set tears a running drag down, and the platform hides a
		 * dialog a drag revealed as it leaves the page: the card lets go of the
		 * drag's pose, and of a spring-back's leave, which no longer hides it.
		 */
		if (this.revealed === true) {
			this.revealed = false;
			this.revealTurn += 1;
			this.refs.panel?.classList.remove('is-exiting');
		}
		this.following = false;
		this.releasePose(this.refs.panel);
	}
	onConnect() {
		super.onConnect();
		this.toggleAttribute('data-trigger', this.hasTrigger() === true);
		this.attachWindowFrame();
		this.watchBars();
		this.observe('footerComponent', this.syncFooter);
		this.observe('windowState', this.syncWindowState);
		this.syncWindowState();
		this.observe([
			'animateOpen',
			'animateClose',
		], this.syncMotion);
		this.syncMotion();
		this.observe('open', this.syncOpen);
		this.syncOpen();
		this.observe([
			'mode',
			'modal',
		], this.syncMode);
		this.observe('docked', this.syncDocked);
		this.syncDockedAttr();
		this.observe('closeOnOutside', this.syncFloatingLayer);
		for (const eventName of SWAP_FOCUS_EVENTS) {
			this.on(eventName, this.holdSwapFocus, SWAP_HOLD);
		}
		this.on('focusout', this.handleHoverFocusOut);
		this.observe([
			'placement',
			'side',
			'align',
			'anchor',
			'entrance',
			'from',
			'variant',
		], this.syncPlacement);
		this.syncPlacement();
		this.observe('resizable', this.syncEdgeResize);
		this.observe('swipeToOpen', this.installSwipe);
		this.observe([
			'dragToClose',
			'entrance',
			'variant',
		], this.installDragClose);
		this.observe('opener', this.syncOpener);
		this.syncOpener();
		this.observe('hotkey', this.syncHotkey);
		this.syncHotkey();
		this.delegate(this.constructor.toggleEvent || `${this.eventPrefix()}:toggle`, this.handleToggleMessage);
		const drags = this.dragPrefix();
		this.delegate(`${drags}:dragstart`, this.handleSharedDragStart);
		this.delegate(`${drags}:drag`, this.handleSharedDrag);
		this.delegate(`${drags}:dragend`, this.handleSharedDragEnd);
		this.delegate('viewport:resize', this.handleViewportResize);
		listenFullscreen(this, this.syncScreen);
	}
	/*
	 * A caller can set open before this window has rendered: its state lands
	 * with the parent's first bindings, the dialog with the first render. The
	 * open observer found no dialog then, so the flag is applied again here.
	 */
	onMount() {
		this.syncOpen();
	}
	/*
	 * A full render builds a new card and a new swipe strip, and a reconnect
	 * keeps the old ones after the gesture set tore their drags down, so both
	 * put the drags back on them: the frame's, the swipe's and the card's own.
	 * The two bars are watched again for the same reason, and a new card is
	 * placed at its anchor again: its place was written on the old one.
	 */
	onRendered() {
		this.attachWindowFrame();
		this.installSwipe();
		this.installDragClose();
		this.watchBars();
		this.syncHeader();
		this.syncFooter();
		this.syncBody();
		this.placeCard();
	}
	// The prefix of the dialog's own events: dialog. A preset names its own (modal on ui-modal), so its events keep their names.
	eventPrefix() {
		return 'dialog';
	}
	// Emit one of the dialog's own events under its prefix.
	emitOwn(action, data, init = OWN_EVENT) {
		return this.emit(`${this.eventPrefix()}:${action}`, data, init);
	}
	attachWindowFrame() {
		this.windowFrame ??= new WindowFrame(this);
		(this.gestureUnsubs ??= new Set()).add(this.windowFrame);
		this.windowFrame.attach(this.refs.panel);
	}
	// One watch on both bars: the body keeps room for each.
	watchBars() {
		const foot = this.refs.foot;
		const bar = this.refs.bar;
		if (!foot && !bar) {
			return;
		}
		this.barWatch ??= new ResizeWatch(this, 'measureBars');
		this.barWatch.disconnect();
		if (foot) {
			this.barWatch.observe(foot);
		}
		if (bar) {
			this.barWatch.observe(bar);
		}
	}
	// Each bar's layout height, which the open animation's scale never enters.
	measureBars() {
		const footerHeight = this.refs.foot?.offsetHeight ?? 0;
		const headHeight = this.refs.bar?.offsetHeight ?? 0;
		if (this.state.footerHeight !== footerHeight) {
			this.state.footerHeight = footerHeight;
		}
		if (this.state.headHeight !== headHeight) {
			this.state.headHeight = headHeight;
		}
	}
	// The caller's own footer, when a spot can mount it. Otherwise the footer slots stay.
	ownFooter() {
		const footer = this.state.footerComponent;
		if (isMountable(footer)) {
			return footer;
		}
		return null;
	}
	/*
	 * The footer bar shows while it holds something: the caller's component,
	 * or a footer slot with content. The slots stay in the dialog's tree while
	 * the bar swaps, so they always know what is slotted. data-footer on the
	 * host gives the body its room under the bar.
	 */
	syncFooter() {
		const shown = this.ownFooter() !== null ||
			isSlotFilled(this.refs.footer_start) ||
			isSlotFilled(this.refs.footer_center) ||
			isSlotFilled(this.refs.footer_end) ||
			isSlotFilled(this.refs.footer_slot);
		syncSlotPresence(this, null, this.refs.foot, 'data-footer', shown);
	}
	// The host says while the body holds something: the caller's own content, or what its slot holds. A body that fills pads only then.
	syncBody() {
		const content = this.refs.content;
		syncSlotPresence(this, content, null, 'data-has-body', this.ownContent() !== null || isSlotFilled(content));
	}
	// A header slot with content shows the window bar, as a heading or a control does.
	syncHeader() {
		const slotted = isSlotFilled(this.refs.header_start) ||
			isSlotFilled(this.refs.header_center) ||
			isSlotFilled(this.refs.header_end);
		if (this.state.headerSlotted !== slotted) {
			this.state.headerSlotted = slotted;
		}
	}
	// @engram i0://engram/atom/42fo4pzcjeyhtmmxuwuvvgvae7 — leftover showModal inert-locks the page if the host hides
	syncOpenAttr() {
		this.toggleAttribute('data-open', (this.state.open === true && this.opening !== true) || this.dialogShowing());
	}
	/*
	 * `state.open` drives the native dialog. Host CSS hides `:not([data-open])`;
	 * a leftover showModal() dialog still inert-locks the page. Keep data-open
	 * set while either the flag or the native dialog is showing so the host box
	 * cannot vanish under a live top-layer dialog. A lazy open still building
	 * shows nothing yet, so its host stays hidden and takes no press. Open and
	 * close each do nothing when the dialog already shows that way. The opener
	 * says whether the dialog is open on every change of the flag. A close
	 * leaves the flag true until it finishes, so a flag that reads true while
	 * a close the flag never asked for leaves is the open's own write, heard
	 * late; only a flag that asked for the close takes the card back.
	 */
	syncOpen() {
		this.syncOpenAttr();
		this.syncOpenerAria();
		if (!this.refs.dialog) {
			return;
		}
		if (this.state.open === true) {
			if (this.closing === true && this.flagClosed !== true) {
				return;
			}
			this.open();
			return;
		}
		this.flagClosed = true;
		this.close();
	}
	// The way the dialog shows: modal or floating. Anything else reads the older modal flag.
	dialogMode() {
		const mode = this.state.mode;
		if (mode === 'modal' || mode === 'floating') {
			return mode;
		}
		return this.state.modal === false ? 'floating' : 'modal';
	}
	// The way the dialog shows while open: in the page while it is docked, else the way mode asks.
	showWay() {
		return this.state.docked === true ? 'docked' : this.dialogMode();
	}
	/*
	 * The way the native dialog shows now, or '' while it is hidden: modal
	 * (showModal), docked (open in the page, which the open attribute alone
	 * cannot tell from a modal) or floating (a manual popover).
	 */
	shownWay() {
		const dialog = this.refs.dialog;
		if (!dialog) {
			return '';
		}
		if (dialog.open === true) {
			return this.shownDocked === true ? 'docked' : 'modal';
		}
		return dialog.matches(':popover-open') ? 'floating' : '';
	}
	/*
	 * Whether the native dialog shows, either way: open as a modal, or as a
	 * manual popover while it floats.
	 */
	dialogShowing() {
		const dialog = this.refs.dialog;
		if (!dialog) {
			return false;
		}
		return dialog.open === true || dialog.matches(':popover-open');
	}
	/*
	 * An open dialog follows its way at once, without a close: no close event,
	 * no reset, and its place, size, window state and content stay. The native
	 * dialog shows one way at a time, so it leaves the way it shows and shows
	 * the new one in the same task, and nothing paints between; every scroll
	 * stays. A modal show moves focus in, and so does a floating one unless it
	 * comes quietly; it comes quietly when focus is not in the dialog, so a
	 * docked rail that floats takes nothing from the page. The control that
	 * held focus takes it back, and the content never hears that round trip
	 * (holdSwapFocus). The host holds the card's transitions off until the new
	 * style is read, because a dialog that enters the top layer again would
	 * play its enter again. Leaving the modal or the docked way is the native
	 * close, never the dialog's own: its close event arrives a task later,
	 * while the dialog shows, and handleClose lets it pass. Only the modal way
	 * holds the layer; any other lets it go and keeps where focus goes back,
	 * and a floating one takes it again where it stands in front of the page
	 * (syncFloatingLayer). A dialog that is closing keeps its way, and so does
	 * one a drag has only revealed: the open that takes it shows it the way it
	 * asks.
	 */
	syncMode() {
		const dialog = this.refs.dialog;
		if (!dialog || this.closing === true || this.revealed === true || !this.dialogShowing()) {
			return;
		}
		const way = this.showWay();
		const shown = this.shownWay();
		if (shown === way) {
			return;
		}
		const control = hasFocusWithin(dialog) ? deepestActiveElement() : null;
		this.toggleAttribute('data-swap', true);
		this.swapping = true;
		if (shown === 'floating') {
			dialog.hidePopover();
		} else {
			dialog.close();
		}
		this.showNative(dialog, way, control === null);
		if (way === 'modal') {
			this.ensureOverlay().show();
		} else {
			this.overlayCtl?.hide(false);
		}
		this.syncFloatingLayer();
		// The control that held focus before the change of way takes it back where it stands, scrolling nothing.
		if (control && deepestActiveElement() !== control) {
			focusIfConnected(control, FOCUS_IN_PLACE);
		}
		this.swapping = false;
		this.releaseSwap(dialog);
	}
	// The swap's hold lets go once the card's new style is read, so no transition runs from the way it left.
	releaseSwap(dialog) {
		globalThis.getComputedStyle(this.refs.panel ?? dialog).getPropertyValue('opacity');
		this.removeAttribute('data-swap');
	}
	// The host says it docks, for its paint order beside the page.
	syncDockedAttr() {
		this.toggleAttribute('data-docked', this.state.docked === true);
	}
	// Docking moves an open dialog between the top layer and the page in place (syncMode), and a docked rail's size watch and published size follow.
	syncDocked() {
		this.syncDockedAttr();
		this.syncMode();
		this.syncEdgeResize();
	}
	/*
	 * A change of way moves focus out of the dialog and back in one task. That
	 * is not focus leaving, so its focus events stop at the host before the
	 * content hears them: an editor that saves on blur keeps its edit, and a
	 * list that closes on focusout stays open.
	 */
	holdSwapFocus(domEvent) {
		if (this.swapping === true) {
			domEvent.stopPropagation();
		}
	}
	/*
	 * Where the card sits, as the sheet reads it: center, top, edge, over or
	 * anchor. over and anchor sit at an anchor, so without one they read
	 * center, and so does any other word.
	 */
	dialogPlacement() {
		const placement = this.state.placement;
		if (!PLACEMENTS.has(placement)) {
			return 'center';
		}
		if ((placement === 'over' || placement === 'anchor') && this.anchorElement() === null) {
			return 'center';
		}
		return placement;
	}
	/*
	 * The side for edge and anchor: start, end, block-start or block-end, with
	 * left, right, top and bottom read as their aliases. Anything else is the
	 * placement's own: block-end beside an anchor, end anywhere else.
	 */
	dialogSide() {
		const side = logicalSide(this.state.side);
		if (SIDES.has(side)) {
			return side;
		}
		return this.dialogPlacement() === 'anchor' ? 'block-end' : 'end';
	}
	/*
	 * The side the sheet lays the card out from: the dialog's side, but at the
	 * edge the entrance is motion only and every one lands on a side's page. A
	 * corner entrance lands on its corner's inline side, top-end and bottom-end
	 * on end, the other two on start, and rise always comes up from the bottom.
	 * data-side, the inner edge's grip and a drag all read this one side. A
	 * preset that keeps its own word for the side still lays the card out here.
	 */
	sheetSide() {
		if (this.dialogPlacement() !== 'edge') {
			return this.dialogSide();
		}
		const entrance = this.entranceName();
		if (CORNER_ENTRANCES.has(entrance)) {
			return this.cornerName().endsWith('-end') ? 'end' : 'start';
		}
		if (entrance === 'rise') {
			return 'block-end';
		}
		return this.dialogSide();
	}
	// The look at the edge: panel, floor, page or plain, any other word panel. Anywhere else there is none.
	edgeVariant() {
		if (this.dialogPlacement() !== 'edge') {
			return null;
		}
		return VARIANTS.has(this.state.variant) ? this.state.variant : 'panel';
	}
	/*
	 * The entrance the sheet plays. grow is every placement's. Anywhere but the
	 * edge the rest are the dialog's own enter, ''. At the edge an empty or
	 * unknown word is edge, the slide, and only a page takes the page entrances.
	 */
	entranceName() {
		const entrance = this.state.entrance;
		if (entrance === 'grow') {
			return 'grow';
		}
		const variant = this.edgeVariant();
		if (variant === null) {
			return '';
		}
		const word = canonicalEntrance(entrance);
		if (variant !== 'page' && PAGE_ENTRANCES.has(word)) {
			return 'edge';
		}
		return word;
	}
	// The corner a corner entrance leaves from.
	cornerName() {
		return canonicalCorner(this.state.from);
	}
	// The page's own words reach the sheet only while the card is a page.
	pageWord(word) {
		return this.edgeVariant() === 'page' ? word : null;
	}
	pageCorner() {
		return this.pageWord(this.cornerName());
	}
	pageGrab() {
		return this.pageWord(canonicalGrab(this.state.grabPage));
	}
	// Where a close with no bar sits: a page's tab or a disc, so only the edge reads it.
	edgeClosePlacement() {
		return this.edgeVariant() === null ? null : canonicalPlacement(this.state.closePlacement);
	}
	edgeCloseAlign() {
		return this.edgeVariant() === null ? null : canonicalAlign(this.state.closeAlign);
	}
	// The page as an open floor plan. Another look ignores the flag.
	isFloorPlan() {
		return this.edgeVariant() === 'page' && this.state.floorPlan === true;
	}
	planBarWidth() {
		return this.isFloorPlan() ? planWidth(this.state.barWidth) : null;
	}
	planContentWidth() {
		return this.isFloorPlan() ? planWidth(this.state.contentWidth) : null;
	}
	// The grab bar's edge: inner or outer, at the edge only. Anything else draws none.
	handleEdge() {
		const handle = this.state.handle;
		if (this.edgeVariant() === null || (handle !== 'inner' && handle !== 'outer')) {
			return null;
		}
		return handle;
	}
	// The entrance's angle, held to what the entrance takes, as the sheet reads it.
	sheetStyle() {
		const entrance = this.entranceName();
		return {
			'--page-angle': PAGE_ENTRANCES.has(entrance) ? `${clampedAngle(entrance, this.state.angle)}deg` : null,
		};
	}
	// Where an anchor-placed card lines up along the anchor's side. Anything else is center.
	anchorAlign() {
		const align = this.state.align;
		return align === 'start' || align === 'end' ? align : 'center';
	}
	// The anchor, while it is an element that draws a box: the one openFrom set, else the preset's own trigger.
	anchorElement() {
		const anchor = this.state.anchor ?? this.refs.trigger;
		return isFunction(anchor?.getBoundingClientRect) ? anchor : null;
	}
	// Whether an element outside the dialog is what it sits at (openFrom). A preset hides its own trigger while it is.
	anchored() {
		return this.state.anchor != null;
	}
	/*
	 * The control focus goes back to when it came from the dialog's own host or
	 * from nowhere: the opener, else the anchor. A preset whose anchor takes no
	 * focus, such as a wrapper around a slotted control, answers the control
	 * that does.
	 */
	openerElement() {
		return this.boundOpener ?? this.anchorElement();
	}
	/*
	 * A preset that draws its own trigger (triggerPart) returns true. The host is
	 * then that trigger in the page (data-trigger), from the first paint on, so a
	 * closed dialog keeps its place in the row.
	 */
	hasTrigger() {
		return false;
	}
	/*
	 * A preset's trigger, drawn before the dialog while hasTrigger is true: the
	 * framed button (.dialog-trigger), #trigger, around the trigger slot and its
	 * words, or the slotted face alone with plainTrigger. It hides while the
	 * dialog opens from another element (anchored) or a button of the page is its
	 * opener, and it is the anchor while no other is set, so the card sits at it,
	 * grows out of it and hands focus back to it. The pointer resting on it
	 * opens a card in hover mode (openOnHover). A preset with a face of its own
	 * draws its own button here, on the same class. A dialog without a trigger
	 * draws none.
	 */
	triggerPart() {
		if (this.hasTrigger() !== true) {
			return '';
		}
		return this.htmlElement`
			<button
				class="dialog-trigger"
				data-direction="row"
				data-inline
				data-align="center"
				data-gap="xs"
				type="button"
				?data-plain=${this.state.plainTrigger}
				?hidden=${this.triggerHidden}
				#trigger
				tabindex=${this.state.tabIndex}
				aria-haspopup="dialog"
				aria-expanded=${this.triggerExpanded}
				@click=${this.handleTriggerClick}
				@pointerenter=${this.handleTriggerPointerEnter}
				@pointerleave=${this.handleTriggerPointerLeave}>
				<slot name="trigger">${this.state.text}</slot>
			</button>
		`;
	}
	// The trigger hides while the dialog opens from another element, or while a button of the page is its trigger (opener).
	triggerHidden() {
		return this.anchored() || this.state.opener != null;
	}
	// The trigger's aria-expanded, from the open flag.
	triggerExpanded() {
		return this.state.open === true ? 'true' : 'false';
	}
	// The room between the anchor and a card beside it, in px. The arrow stands in it, so a preset with a longer arrow keeps more.
	anchorGap() {
		return 8;
	}
	// The room the arrow keeps from each corner of its edge, in px: the card's round and half the arrow's diagonal. A preset with a smaller round or arrow keeps less.
	arrowInset() {
		return 20;
	}
	/*
	 * The side of its anchor a card at it takes, asked before the card is
	 * measured: top, bottom, left or right, as computeAnchor names them. It is
	 * the side the dialog asks for. A preset that sizes its card to the room on
	 * a side picks the side here.
	 */
	anchorSide(anchorBox, side) {
		return side;
	}
	/*
	 * Whether a card beside its anchor that fits no side of it opens over the
	 * anchor instead (computeInPlace), with no arrow. False keeps the side it
	 * asked for, shifted inside the view, which a preset that caps its card to
	 * the room on a side (anchorSide) relies on.
	 */
	overWhenCramped() {
		return false;
	}
	// A grow's and a shrink's ms, and their curve. undefined keeps the grow engine's own: 380 ms out, 260 ms back, on its spring.
	openDuration() {
		return undefined;
	}
	closeDuration() {
		return undefined;
	}
	springEasing() {
		return undefined;
	}
	/*
	 * The box a grow comes out of and a shrink goes back into: the anchor's, or
	 * the last one it drew once it has left the layout (AnchorBox), so a card
	 * opened from a row of a panel that has since closed shrinks back to where
	 * the row was. null when the card does not grow (growsOut) or there is no
	 * anchor, and for an open or a close a drag's release makes: the drag put
	 * the card where it lands.
	 */
	growBox() {
		const anchor = this.anchorElement();
		if (this.dragCommit === true || this.growsOut() !== true || anchor === null) {
			return null;
		}
		this.anchorBox ??= new AnchorBox();
		return this.anchorBox.read(anchor);
	}
	// Whether this open and its close grow out of the anchor and shrink back: under the grow entrance. A preset that grows one open out of any element answers here.
	growsOut() {
		return this.entranceName() === 'grow';
	}
	// The placed card grows out of the box on the core grow engine, and the arrow waits the grow out.
	growCard(from) {
		const panel = this.refs.panel;
		if (!panel) {
			return;
		}
		this.growFrom(panel, from, {
			duration: this.openDuration(),
			easing: this.springEasing(),
		});
		this.holdArrow();
		this.liftRise(this.riseTurn).catch(queueAsyncError);
	}
	/*
	 * The parts rise only while data-growing is on, and the gate lifts once every
	 * part has risen: a change of way leaves and enters the top layer again, and
	 * a minimize hides the body and the foot, and either would play a rise still
	 * declared from the start. A hidden document runs no timeline, so there the
	 * gate lifts at once.
	 */
	async liftRise(turn) {
		const panel = this.refs.panel;
		if (panel && panel.ownerDocument?.hidden !== true) {
			await Promise.allSettled(panel.getAnimations({
				subtree: true,
			}).filter(isContentRise).map(animationDone));
		}
		if (turn === this.riseTurn) {
			this.removeAttribute('data-growing');
		}
	}
	/**
	 * Open against an element, or move an open dialog to it. The element
	 * becomes the anchor, and with placement over or anchor the card sits at
	 * it. An open dialog glides there in one box morph, even to the same
	 * element, which may have moved.
	 * @param {Element} anchor - The element the card sits over or beside.
	 * @returns {boolean} True when this call opened the dialog; false when it was open and only moved.
	 */
	openFrom(anchor) {
		this.state.anchor = anchor;
		if (this.dialogShowing()) {
			this.placedAnchor = null;
			this.syncPlacement();
			return false;
		}
		this.open();
		return this.state.open === true;
	}
	// Whether where the dialog sits differs from the place the card last took.
	placementChanged() {
		return this.dataset.placement !== this.dialogPlacement() ||
			this.dataset.side !== this.sheetSide() ||
			this.placedAlign !== this.anchorAlign() ||
			this.placedAnchor !== this.anchorElement();
	}
	/*
	 * Where the dialog sits follows placement, side, align and anchor. An open
	 * window moves from the box it showed into the new one in one box morph,
	 * and its content never renders again. A closed, closing, maximized or
	 * minimized one takes the new place at once. Once per change: open and
	 * openFrom apply it at once, and the observer arrives a microtask later.
	 */
	syncPlacement() {
		if (!this.placementChanged()) {
			return;
		}
		const panel = this.refs.panel;
		if (!panel || !this.dialogShowing() || this.closing === true || this.windowMode() !== 'normal') {
			this.applyPlacement();
			return;
		}
		this.morphBetweenBoxes(panel, 'applyPlacement');
		this.holdArrow();
	}
	/*
	 * The look a placement gives: data-placement and data-side on the host,
	 * which the sheet lays out, and the card's place at its anchor. A showing
	 * window that changes place drops the move the user made, so the card lands
	 * on the new place itself; its size stays. The box morph calls this as its
	 * change, so every write lands at once and the morph measures the new box
	 * in the same task.
	 */
	applyPlacement() {
		if (this.dialogShowing()) {
			this.dropMove();
		}
		this.dataset.placement = this.dialogPlacement();
		this.dataset.side = this.sheetSide();
		this.placedAlign = this.anchorAlign();
		this.placedAnchor = this.anchorElement();
		this.placeCard();
		this.syncFloatingLayer();
		this.syncEdgeResize();
		this.installSwipe();
		this.installDragClose();
	}
	// The user's move, dropped at once: the card leaves its translate in the same task, so a box morph lands on the new place, and the state follows.
	dropMove() {
		const dialogState = this.state;
		if (dialogState.offsetX === 0 && dialogState.offsetY === 0) {
			return;
		}
		const cardStyle = this.refs.panel?.style;
		cardStyle?.removeProperty('--modal-offset-x');
		cardStyle?.removeProperty('--modal-offset-y');
		dialogState.offsetX = 0;
		dialogState.offsetY = 0;
	}
	/*
	 * The card's place at its anchor, for over and anchor. The card is measured
	 * at the stage's corner, so an earlier place near an edge never squeezes
	 * it, and over gives it the anchor's width as a floor first. computeInPlace
	 * or computeAnchor keep it inside the view, and the place rounds to whole
	 * pixels so text never sits between two. The writes go straight onto the
	 * card: the open and the box morph measure the placed card in the same
	 * task, before a render could land. A card beside its
	 * anchor also takes the point its arrow stands on (placeArrow), unless it
	 * fits no side and its preset opens it over the anchor (overWhenCramped).
	 * Center, top and edge are the sheet's alone, and only a card beside its
	 * anchor has an anchor side.
	 */
	placeCard() {
		const panel = this.refs.panel;
		const dialog = this.refs.dialog;
		const anchor = this.anchorElement();
		const placement = this.dialogPlacement();
		if (placement !== 'anchor') {
			this.removeAttribute('data-anchor-side');
		}
		if (!panel || !dialog || anchor === null || (placement !== 'over' && placement !== 'anchor') || !this.dialogShowing()) {
			return;
		}
		this.anchorBox ??= new AnchorBox();
		const anchorBox = this.anchorBox.read(anchor);
		const cardStyle = panel.style;
		cardStyle.setProperty('--dialog-anchor-left', '0px');
		cardStyle.setProperty('--dialog-anchor-top', '0px');
		if (placement === 'over') {
			cardStyle.setProperty('--dialog-anchor-width', `${anchorBox.width}px`);
		}
		const side = this.anchorSide(anchorBox, ANCHOR_SIDES.get(this.dialogSide()));
		const size = {
			width: panel.offsetWidth,
			height: panel.offsetHeight,
		};
		const options = {
			placement: `${side}-${this.anchorAlign()}`,
			offset: this.anchorGap(),
			fallbackAxis: true,
			viewportWidth: dialog.clientWidth,
			viewportHeight: dialog.clientHeight,
		};
		let placed = placement === 'over' ? computeInPlace(anchorBox, size, options) : computeAnchor(anchorBox, size, options);
		const beside = placement === 'anchor' && (placed.fits || this.overWhenCramped() !== true);
		if (placement === 'anchor' && !beside) {
			placed = computeInPlace(anchorBox, size, options);
		}
		const stageBox = dialog.getBoundingClientRect();
		const card = {
			left: Math.round(placed.left - stageBox.left),
			top: Math.round(placed.top - stageBox.top),
			width: size.width,
			height: size.height,
			placement: placed.placement,
		};
		if (beside) {
			this.placeArrow({
				left: anchorBox.left - stageBox.left,
				top: anchorBox.top - stageBox.top,
				width: anchorBox.width,
				height: anchorBox.height,
			}, card);
		} else {
			this.removeAttribute('data-anchor-side');
		}
		cardStyle.setProperty('--dialog-anchor-left', `${card.left}px`);
		cardStyle.setProperty('--dialog-anchor-top', `${card.top}px`);
	}
	/**
	 * The point a card beside its anchor grows out of and its arrow stands on:
	 * on the card's edge that faces the anchor, at the anchor's middle, clear of
	 * the corners (core anchorArrow), and on the inside of the card's rim, so
	 * the arrow's base covers the rim between its two sides. The side is the one
	 * computeAnchor took, after any flip or turn, and physical, as the viewport
	 * coordinates are. The card reads the point as its transform origin, and the
	 * arrow, which stands beside the card in the stage because the card clips,
	 * as its place. Its reads come before any write, so placing the arrow
	 * forces no second layout.
	 * @param {{left:number,top:number,width:number,height:number}} anchor - The anchor's box in the stage.
	 * @param {{left:number,top:number,width:number,height:number,placement:string}} card - The card's place in the stage, its size, and the placement computeAnchor took.
	 * @returns {void}
	 */
	placeArrow(anchor, card) {
		const panel = this.refs.panel;
		const side = card.placement.split('-')[0];
		const along = Math.round(anchorArrow(anchor, card, card, this.arrowInset()));
		// Along the facing edge from its start, and across the rim to its inside.
		let pointLeft = card.left + along;
		let pointTop = card.top + along;
		if (side === 'bottom') {
			pointTop = card.top + panel.clientTop;
		} else if (side === 'top') {
			pointTop = card.top + panel.clientTop + panel.clientHeight;
		} else if (side === 'right') {
			pointLeft = card.left + panel.clientLeft;
		} else {
			pointLeft = card.left + panel.clientLeft + panel.clientWidth;
		}
		this.dataset.anchorSide = side;
		panel.style.setProperty('--dialog-arrow', `${along}px`);
		const arrowStyle = this.refs.arrow?.style;
		arrowStyle?.setProperty('--dialog-arrow-left', `${pointLeft}px`);
		arrowStyle?.setProperty('--dialog-arrow-top', `${pointTop}px`);
	}
	/*
	 * The arrow stands beside the card, so it rides none of the card's box
	 * morph: it stays out of sight while the morph plays and fades in once the
	 * card has landed. The fade keeps nothing after it ends, so a morph a newer
	 * one replaces leaves no hold behind, and a close lets it go.
	 */
	holdArrow() {
		const arrow = this.refs.arrow;
		const timing = this.morphAnim?.effect?.getTiming();
		if (!arrow || !timing || this.state.showArrow !== true) {
			return;
		}
		this.arrowHold?.cancel();
		this.arrowHold = arrow.animate(ARROW_FADE, {
			duration: ARROW_FADE_MS,
			delay: timing.duration,
			easing: 'ease-out',
			fill: 'backwards',
		});
	}
	// A view that changes size moves what an anchored card sits at, so the card is placed again.
	handleViewportResize() {
		if (this.closing !== true) {
			this.placeCard();
		}
	}
	// How the layout moves the card's resting place as its size changes: hung from the top, pinned at its anchor, or centred.
	restAlign() {
		const placement = this.dialogPlacement();
		if (placement === 'top') {
			return HUNG;
		}
		if (placement === 'over' || placement === 'anchor') {
			return PINNED;
		}
		return CENTRED;
	}
	// The motion options ride host attributes, so the sheet gates the enter
	// starting-style and the native-close transition on them.
	syncMotion() {
		this.toggleAttribute('data-animate-open', this.state.animateOpen !== false);
		this.toggleAttribute('data-animate-close', this.state.animateClose !== false);
	}
	/*
	 * The dialog's layer and where focus goes back. A modal dialog's layer
	 * carries Escape and the modal flag that page-wide surfaces read. A floating
	 * one takes a layer without that flag while it stands in front of the page
	 * (floatingLayer); anywhere else it leaves Escape to the page. The native
	 * dialog keeps Tab inside, so the controller traps nothing. Focus goes back
	 * to the opener on every close while the dialog holds it: a manual popover
	 * hands nothing back itself, and a modal that changed way would hand it into
	 * itself.
	 */
	ensureOverlay() {
		this.overlayCtl ??= new OverlayController(this, {
			panel: this.overlayPanel,
			closeMethod: 'cancelModal',
			isOpen: 'dialogLayerOpen',
			escape: true,
			modal: this.dialogLayerModal,
			trap: false,
			returnWhenHeld: true,
			// A close can follow a press or a scroll anywhere, so focus going back to the opener never scrolls the page to it.
			focusOptions: FOCUS_IN_PLACE,
		});
		return this.overlayCtl;
	}
	overlayPanel() {
		return this.refs.dialog ?? null;
	}
	// Only showModal opens the native dialog as a modal, so only a modal dialog's layer is marked modal.
	dialogLayerModal() {
		return this.shownWay() === 'modal';
	}
	/*
	 * A floating dialog takes the layer, so Escape closes it, while it stands in
	 * front of the page as a passing card: at its anchor, over a backdrop, or
	 * closing on a press outside. Anywhere else it is a window the page works
	 * around, and Escape stays with the page.
	 */
	floatingLayer() {
		const placement = this.dialogPlacement();
		return placement === 'anchor' || placement === 'over' || this.floatingBackdrop() || this.state.closeOnOutside === true;
	}
	/*
	 * A floating dialog shows a backdrop only when one is asked for, and never
	 * while a hover may close it: the pointer leaving closes the card, so nothing
	 * lies over the page to catch a press outside or the pointer on its way back
	 * to the trigger.
	 */
	floatingBackdrop() {
		if (this.state.openOnHover === true) {
			return false;
		}
		return this.state.backdrop === 'clear' || this.state.backdrop === 'dim';
	}
	/*
	 * A floating dialog's layer, its scroll close and its press-outside close
	 * follow where it sits, so a show, a change of way and a change of place
	 * all land here. A modal dialog's layer is its own, its locked page does not
	 * scroll, and its backdrop takes a press outside. A docked one is part of
	 * the page, and takes none of them.
	 */
	syncFloatingLayer() {
		if (this.showWay() !== 'floating' || this.closing === true || !this.dialogShowing()) {
			this.scrollHide?.detach();
			this.outsideClose?.detach();
			return;
		}
		if (this.floatingLayer()) {
			this.ensureOverlay().show();
		} else {
			this.overlayCtl?.hide(false);
		}
		this.syncScrollClose();
		this.syncOutsideClose();
	}
	/*
	 * The press-outside close hears the document's presses, armed a task after
	 * the show so the press that opened the card is not one. A press in the
	 * host (the card, its trigger, the slotted content) or on the opener is
	 * inside. The layer and the scroll close stay the dialog's own.
	 */
	syncOutsideClose() {
		if (this.state.closeOnOutside !== true) {
			this.outsideClose?.detach();
			return;
		}
		this.outsideClose ??= new SurfaceController(this, {
			surfaceRef: 'dialog',
			closeMethod: 'closeFromOutside',
			insideMethod: 'pressOnOpener',
			esc: false,
			outside: true,
			scroll: false,
		});
		this.outsideClose.attach();
	}
	// The opener's own click toggles the dialog, so its press is no press outside.
	pressOnOpener(path) {
		const openedBy = this.openerElement();
		return openedBy !== null && path.includes(openedBy);
	}
	// The reader pressed outside the card: a close from the chrome, as the backdrop's is.
	closeFromOutside() {
		this.dismiss();
	}
	/*
	 * The scrollers heard are the anchor's, collected again on each call, so a
	 * card moved to another anchor hears the scrollers around that one.
	 */
	syncScrollClose() {
		this.scrollHide?.detach();
		const placement = this.dialogPlacement();
		if (this.state.closeOnScroll === false || (placement !== 'anchor' && placement !== 'over')) {
			return;
		}
		this.scrollHide ??= new HideOnScroll(this, 'closeFromScroll', {
			keepOpenRef: 'panel',
		});
		this.scrollHide.from = this.anchorElement();
		this.scrollHide.attach();
	}
	// The scroll hands its event to the handler, and an event is no return value.
	closeFromScroll() {
		this.close();
	}
	/*
	 * The scrim shows while the dialog is open as a modal, or floating over a
	 * backdrop, and goes as the leave starts. The binding hears only what this
	 * read, so the way and the flag are read before the leave is: a read that
	 * stopped at the leave would hear nothing again, and the next open would
	 * show no scrim. A preset that writes the flag false as its leave starts
	 * (ui-drawer) reads it there.
	 */
	modalBackdropOpen() {
		const way = this.showWay();
		const shows = this.state.open === true && (way === 'modal' || (way === 'floating' && this.floatingBackdrop()));
		return shows && this.closing !== true;
	}
	modalBackdropDismissable() {
		return this.state.closeOnBackdrop !== false;
	}
	modalBackdropLock() {
		return this.showWay() === 'modal';
	}
	// clear, or false, draws nothing; anything else dims.
	modalBackdropTone() {
		const tone = this.state.backdrop;
		return tone === 'clear' || tone === false ? 'clear' : 'dim';
	}
	handleBackdropDismiss() {
		this.dismiss();
	}
	/**
	 * The reader closed the dialog from its chrome: Escape (reason 'escape'),
	 * the backdrop, a press outside, or a close control. A preset that settles its closes
	 * elsewhere, on a bus or behind a flag, answers here.
	 * @param {string} [reason] - Why it closes: 'escape', or nothing. The dialog closes either way; a preset reads it.
	 * @returns {void}
	 */
	dismiss(reason) {
		this.close();
	}
	/*
	 * Show the dialog the way it asks. Before the first render there is no
	 * dialog yet, so the open keeps the flag, and the mount opens it
	 * (onMount). An open while a close's leave plays takes the card back
	 * (reopen). Chromium refuses a popover shown while a custom-element
	 * reaction runs (an open flag set before the dialog connected), so a
	 * floating open waits for the next task. Where focus goes back is read
	 * before the dialog moves it in. A lazy dialog whose parts are not built
	 * builds them first (openOnceBuilt). A dialog a drag has only revealed is
	 * not open yet, so the open takes it (showDialog).
	 */
	open() {
		const dialog = this.refs.dialog;
		if (!dialog) {
			this.state.open = true;
			return;
		}
		if (this.closing === true) {
			this.reopen();
			return;
		}
		if ((this.dialogShowing() && this.revealed !== true) || this.opening === true) {
			return;
		}
		if (this.state.lazy === true && this.state.contentBuilt !== true) {
			this.openOnceBuilt();
			return;
		}
		if (this.showWay() === 'floating' && inCustomElementReaction()) {
			(this.openTimer ??= this.createTimeout(UIDialog.onOpenTimer, 0)).run();
			return;
		}
		this.ensureOverlay().armReturn(this.focusReturn());
		this.showDialog(dialog, this.openByHover === true);
		this.emitOwn('open', {
			open: true,
		});
	}
	static onOpenTimer(dialog) {
		dialog.open();
	}
	/*
	 * An open while the leave plays takes the card back. The leave pose lets
	 * go, so the card's own transition carries it back to where it rests, and
	 * a grown card's shrink lets go at once. The scrim comes back, and the
	 * layer, where focus goes back, the hover watch and a floating card's
	 * closes are armed again. The close's wait finds a newer turn and stands
	 * down. The close announced nothing yet, so the open announces nothing.
	 */
	reopen() {
		this.closing = false;
		this.flagClosed = false;
		this.leaveTurn += 1;
		this.dropMorph(this.morphAnim);
		this.removeAttribute('data-shrinking');
		this.refs.panel?.classList.remove('is-exiting');
		/*
		 * A close with no leave to wait for hid the native dialog at once, and its close event is a
		 * later task. The dialog shows again the way it asks, so that event finds it showing and
		 * lets it pass (handleClose), and the close never finishes over the open.
		 */
		const dialog = this.refs.dialog;
		if (dialog && !this.dialogShowing()) {
			this.showNative(dialog, this.showWay(), false);
		}
		const scrim = this.refs.backdrop;
		if (scrim && this.modalBackdropOpen()) {
			scrim.state.open = true;
		}
		if (this.shownWay() === 'modal') {
			this.ensureOverlay().show();
		} else {
			this.ensureOverlay().armReturn(this.focusReturn());
		}
		this.syncFloatingLayer();
		this.watchHoverLeave();
	}
	/*
	 * Where focus goes back as the dialog closes while it holds focus: where it
	 * was as the dialog opened, else the opener. Only focus in the dialog is no
	 * place to go back to: focus elsewhere in the host, on a preset's trigger or
	 * in what the host holds before the dialog (ui-network-popover's map), is.
	 * A hover open takes no focus, so focus that later went into its card goes
	 * back to the opener.
	 */
	focusReturn() {
		const control = this.openerElement();
		if (this.openByHover === true) {
			return control;
		}
		return priorFocus(this.refs.dialog, control);
	}
	/*
	 * The placement lands before the dialog shows, and the card is placed at
	 * its anchor once it has a box, in the same task, so the enter plays where
	 * the card sits. The last close's shrink and its pose let go first, while
	 * nothing paints the card. A grow marks the host before the show, so the
	 * sheet's own enter stays out of its way, and grows the placed card. A
	 * hover open takes no focus, nor does a docked one, which is part of the
	 * page, and a card a hover may close starts its watch. A dialog a drag
	 * revealed shows as a quiet popover: the open's own show takes its place
	 * in the same task, the way it asks, with every
	 * transition held off until the new style is read, as a change of way
	 * holds them (syncMode), so nothing plays an enter. The drag still holds
	 * the card's pose.
	 */
	showDialog(dialog, byHover) {
		this.flagClosed = false;
		if (this.placementChanged()) {
			this.applyPlacement();
		}
		this.dropMorph(this.morphAnim);
		/*
		 * data-growing and data-shrinking, never data-grow and data-shrink: those
		 * are the layout vocabulary's flex-grow and flex-shrink, and the host of a
		 * preset's trigger sits in the page's flex rows, where they would stretch
		 * it as the card is placed at the trigger.
		 */
		this.removeAttribute('data-shrinking');
		this.refs.panel?.classList.remove('is-exiting');
		const growBox = this.growBox();
		this.riseTurn += 1;
		this.toggleAttribute('data-growing', growBox !== null);
		this.toggleAttribute('data-open', true);
		const revealed = this.revealed === true;
		if (revealed) {
			this.revealed = false;
			this.toggleAttribute('data-swap', true);
			dialog.hidePopover();
		}
		/*
		 * The dialog focusing steps take the first control in the dialog's own
		 * tree, which on a resizable window is its corner grip (the bar's controls
		 * sit in nested shadow roots). autofocus on the dialog makes them take the
		 * dialog itself, in WebKit, Firefox and a floating show in Chromium; a
		 * Chromium modal show ignores it, and applyAutoFocus covers that. It is set
		 * only for the show: present when the dialog is inserted, it would make
		 * every closed dialog an autofocus candidate of the page.
		 */
		const way = this.showWay();
		const takesFocus = byHover !== true && way !== 'docked';
		dialog.toggleAttribute('autofocus', takesFocus);
		this.showNative(dialog, way, byHover === true);
		if (way === 'modal') {
			this.ensureOverlay().show();
		}
		dialog.removeAttribute('autofocus');
		if (revealed) {
			this.releaseSwap(dialog);
		}
		this.placeCard();
		this.syncFloatingLayer();
		if (growBox !== null) {
			this.growCard(growBox);
		}
		this.closeOwed = true;
		this.state.open = true;
		this.syncOpenAttr();
		this.windowFrame?.watch(dialog);
		this.syncEdgeResize();
		this.watchHoverLeave();
		if (takesFocus) {
			this.applyAutoFocus(dialog);
		}
	}
	/*
	 * The native show for a way. Only showModal makes the dialog a modal. A
	 * docked dialog opens in the page through its open attribute: show() would
	 * run the dialog focusing steps and close every open menu, and the
	 * attribute does neither. A floating one is a manual popover, quiet when
	 * asked.
	 */
	showNative(dialog, way, quiet) {
		this.shownDocked = way === 'docked';
		if (way === 'modal') {
			dialog.showModal();
			return;
		}
		if (way === 'docked') {
			dialog.open = true;
			return;
		}
		this.showFloating(dialog, quiet);
	}
	/*
	 * Every showPopover on a dialog runs the dialog focusing steps, which move
	 * focus into the card. A quiet show takes none: the dialog is inert while it
	 * shows, so the steps find nothing to focus, and focus stays where it stands
	 * with no focus event anywhere.
	 */
	showFloating(dialog, quiet) {
		if (quiet !== true) {
			dialog.showPopover();
			return;
		}
		dialog.inert = true;
		dialog.showPopover();
		dialog.inert = false;
	}
	/*
	 * A lazy open. The open is announced in its own task, so an owner can write
	 * the slotted content as it hears it; where focus goes back is read now,
	 * before anything can move it. The dialog shows once the parts and that
	 * content have mounted, so the placement and the enter measure the whole
	 * card, never an empty one.
	 */
	openOnceBuilt() {
		this.openTurn += 1;
		this.opening = true;
		this.ensureOverlay().armReturn(this.focusReturn());
		this.closeOwed = true;
		this.state.open = true;
		this.syncOpenAttr();
		this.emitOwn('open', {
			open: true,
		});
		this.showOnceBuilt(this.openTurn, this.openByHover === true).catch(queueAsyncError);
	}
	async showOnceBuilt(turn, byHover) {
		const built = await this.lazyContent.build();
		// A close, a newer open or a disconnect took over while the parts were mounting.
		if (turn !== this.openTurn) {
			return;
		}
		this.opening = false;
		const dialog = this.refs.dialog;
		// The template rendered no parts, so there is nothing to show and the open does not stand.
		if (!built || !dialog) {
			this.finishClose('');
			return;
		}
		// The bars and the slots are new, and a patch pass runs no onRendered.
		this.watchBars();
		this.syncHeader();
		this.syncFooter();
		this.showDialog(dialog, byHover);
	}
	applyAutoFocus(dialog) {
		const auto = this.state.autoFocus;
		if (auto === false) {
			// Caller opted out: take back the focus the show gave the window, so no stray ring is left inside it.
			if (hasFocusWithin(dialog)) {
				deepestActiveElement()?.blur();
			}
			return;
		}
		if (typeof auto === 'function') {
			const target = auto();
			if (target && typeof target.focus === 'function') {
				target.focus();
			}
			return;
		}
		if (auto && typeof auto.focus === 'function') {
			auto.focus();
			return;
		}
		// true, or anything else: the dialog itself holds focus. A Chromium modal show focused its first control instead.
		if (deepestActiveElement() !== dialog) {
			dialog.focus(FOCUS_IN_PLACE);
		}
	}
	/**
	 * False from the start of the leave. A key pressed while the dialog
	 * is still open then reaches the layer beneath this one. A modal dialog
	 * holds the layer; a floating one is a popover, and it holds the layer
	 * only while it stands in front of the page (floatingLayer); a docked one
	 * is part of the page and holds none.
	 * @returns {boolean} Whether this dialog is the open layer.
	 */
	dialogLayerOpen() {
		if (this.closing === true) {
			return false;
		}
		const way = this.shownWay();
		if (way === 'modal') {
			return true;
		}
		return way === 'floating' && this.floatingLayer();
	}
	/**
	 * The layer stack and a native cancel both land here. The stack passes
	 * the reason 'escape', which must not become the dialog return value.
	 * An uncancelable cancel still belongs to the platform. On the whole
	 * screen a cancel gives the screen back and the window stays, so one
	 * Escape never does both, whatever the browser does with the key.
	 * @param {Event|string} [reason] - Native cancel event, or the stack reason.
	 * @returns {void}
	 */
	cancelModal(reason) {
		const native = reason instanceof Event;
		if (isFullscreen(this.refs.stage) && (!native || reason.cancelable === true)) {
			if (native) {
				reason.preventDefault();
			}
			releaseFullscreen(this.refs.stage);
			return;
		}
		const proceed = this.emitOwn('cancel', {}, OWN_CANCELABLE_EVENT);
		if (reason instanceof Event) {
			if (reason.cancelable === true) {
				reason.preventDefault();
			} else {
				return;
			}
		}
		if (proceed !== false) {
			this.dismiss('escape');
		}
	}
	/*
	 * Every close path the component owns (close button, backdrop, Escape,
	 * `state.open = false`) funnels through here. The panel leave and the
	 * scrim fade run together while the dialog is still open in the top
	 * layer; dialog.close() waits until both have settled. `is-exiting`
	 * lands outside the template's class binding, which diffs only its own
	 * tokens, so a patch pass cannot strip it mid-leave. A close already
	 * leaving is not restarted. A missing class after the wait means a
	 * native close overtook this leave: stand down. A window on the whole
	 * screen gives it back with the leave, before the dialog closes: a
	 * closed dialog would leave its stage holding the screen with nothing
	 * shown, and focus could not go back to the opener. A floating open still
	 * waiting for its task never shows. A lazy open still building never
	 * shows either: it closes at once, which pairs with the open it announced.
	 * A dialog a drag has only revealed is not open, so its drag settles it.
	 */
	async close(returnValue) {
		this.openTimer?.clear();
		if (this.revealed === true) {
			return;
		}
		if (this.opening === true) {
			this.dropHover();
			this.openTurn += 1;
			this.opening = false;
			this.finishClose(returnValue ?? '');
			return;
		}
		const dialog = this.refs.dialog;
		const panel = this.refs.panel;
		if (!dialog || !this.dialogShowing() || this.closing === true || panel?.classList.contains('is-exiting')) {
			return;
		}
		this.closing = true;
		this.leaveTurn += 1;
		const turn = this.leaveTurn;
		// What a hover armed goes first, so no pending open outlives the close.
		this.dropHover();
		// A box morph still in flight lets go, so the leave plays from the card's own box, and the arrow's wait for it goes too, so the arrow leaves with the card.
		this.dropMorph(this.morphAnim);
		this.arrowHold?.cancel();
		this.scrollHide?.detach();
		this.outsideClose?.detach();
		/*
		 * A floating or docked dialog hands focus back and lets its layer go as
		 * the leave starts: the hide would drop a focus still inside to the page
		 * body, which an editor around the opener reads as focus leaving it. A
		 * modal dialog keeps both until it has closed, since the page outside it
		 * is inert. So is the page outside the whole screen, so any other dialog
		 * on it hands focus back once the screen is back (leaveScreen).
		 */
		const leaves = [];
		const stage = this.refs.stage;
		const onScreen = isFullscreen(stage);
		const modal = this.shownWay() === 'modal';
		if (!modal && !onScreen) {
			this.overlayCtl?.hide();
		}
		/*
		 * A grown card shrinks back into its anchor's last box, and its rise's
		 * gate lifts at once: the parts leave with the card. The shrink holds its
		 * faded end frame, and data-shrinking fades the arrow, until the next show
		 * lets both go, so nothing undoes the leave while the dialog still paints.
		 */
		const shrinkBox = this.growBox();
		this.removeAttribute('data-growing');
		const animates = this.state.animateClose !== false && Boolean(panel);
		const shrinks = animates && shrinkBox !== null;
		if (onScreen) {
			leaves.push(modal ? releaseFullscreen(stage) : this.leaveScreen(stage));
		}
		const scrim = this.refs.backdrop;
		if (scrim && isTrue(scrim.state?.open)) {
			leaves.push(scrim.settleClose());
		}
		if (shrinks) {
			this.toggleAttribute('data-shrinking', true);
			leaves.push(this.shrinkInto(panel, shrinkBox, {
				duration: this.closeDuration(),
				easing: this.springEasing(),
			}));
		} else if (animates) {
			leaves.push(this.animateOut({
				target: panel,
			}));
		}
		if (leaves.length > 0) {
			await Promise.all(leaves);
		}
		// A native close that overtook the leave has finished the close, and strips the leave class on its way; a reopen or a newer close took the next turn.
		const overtaken = this.closing !== true || turn !== this.leaveTurn || (animates && !shrinks && !panel.classList.contains('is-exiting'));
		if (!this.dialogShowing() || overtaken) {
			// A newer close owns closing now, and a stale leave leaves it alone.
			if (turn === this.leaveTurn) {
				this.closing = false;
			}
			return;
		}
		/*
		 * The card keeps its leave pose through the close and after it. The
		 * dialog's own display and overlay exit keep it painted a moment after
		 * close(), the close event that hides the host is a later task, and a
		 * page can keep the host showing, so a card stripped of is-exiting came
		 * back at full size, empty, and then shrank to the normal window before
		 * it went. The next open lets the pose go (showDialog). A modal or docked dialog closes
		 * natively and finishes on its close event. A popover's hide fires no
		 * close event, so a floating dialog finishes its close here, with the
		 * return value the others keep.
		 */
		if (dialog.open === true) {
			dialog.close(returnValue);
			return;
		}
		if (returnValue !== undefined) {
			dialog.returnValue = returnValue;
		}
		dialog.hidePopover();
		this.finishClose(dialog.returnValue);
	}
	// A floating close gives the screen back, then hands focus back and lets its layer go.
	async leaveScreen(stage) {
		await releaseFullscreen(stage);
		this.overlayCtl?.hide();
	}
	/*
	 * The native close event. A change of way closes the modal dialog to show
	 * it again, and that close is not the dialog's. Browsers fire its event a
	 * task later, while the dialog shows the other way; a DOM that fires it
	 * at once fires it while the swap runs.
	 */
	handleClose(domEvent) {
		if (this.swapping === true || this.dialogShowing()) {
			return;
		}
		this.finishClose(domEvent.target?.returnValue ?? '');
	}
	/*
	 * Once per open, whichever way it closed: a late native close after a
	 * floating close that already finished does nothing.
	 */
	finishClose(returnValue) {
		if (this.closeOwed !== true) {
			return;
		}
		this.closeOwed = false;
		// A native close can overtake a running leave. The card keeps its leave
		// pose while the dialog can still paint; the next open lets it go.
		this.closing = false;
		this.scrollHide?.detach();
		this.outsideClose?.detach();
		this.overlayCtl?.hide();
		// A native close the dialog did not route can leave the stage on the screen.
		releaseFullscreen(this.refs.stage);
		this.state.open = false;
		this.syncOpenAttr();
		this.releaseParts();
		// Reset window-state, place and size on close so the next open() starts
		// centred at the default size, not wherever the user left it. The size at
		// the edge stays.
		this.windowFrame?.unwatch();
		this.sizeWatch?.disconnect();
		this.shownDocked = false;
		this.syncDockedSize();
		this.state.windowState = 'normal';
		this.syncWindowState();
		this.state.offsetX = 0;
		this.state.offsetY = 0;
		this.state.width = null;
		this.state.height = null;
		this.emitOwn('close', {
			returnValue,
			open: false,
		});
		// Fire the continuation callback last so listeners on the close event
		// see the state change before the next-step logic runs.
		const callback = this.state.afterAction;
		if (typeof callback === 'function') {
			this.state.afterAction = null;
			callback({
				returnValue,
				source: this,
			});
		}
	}
	// A lazy dialog lets its parts go once it has hidden: the host hid in this task, so nothing paints them.
	releaseParts() {
		if (this.state.lazy === true) {
			this.barWatch?.disconnect();
			this.lazyContent.release();
		}
	}
	// The press is the dialog's to answer, so the close control's own event goes no further: the bar's close, a page's tab and the disc.
	handleCloseClick(domEvent) {
		domEvent.stopPropagation();
		this.dismiss();
	}
	/**
	 * Open the dialog, or close it while it is open. A lazy open still building
	 * closes, and a close already leaving goes on as it is.
	 * @returns {void}
	 */
	toggle() {
		if (this.state.open === true) {
			this.close();
			return;
		}
		this.open();
	}
	/*
	 * The trigger opens the dialog out of itself, and a second press closes it.
	 * Over a backdrop the scrim covers the trigger, so it takes that press
	 * instead, and one press is still one close.
	 */
	handleTriggerClick() {
		this.toggle();
	}
	/*
	 * The dialog listens to its opener only while it is on the page, and lets a
	 * replaced opener go, so the old element neither opens it nor says it does.
	 */
	syncOpener() {
		this.releaseOpener();
		const launcher = this.state.opener;
		if (!this.isConnected || !isFunction(launcher?.addEventListener)) {
			return;
		}
		this.boundOpener = launcher;
		this.openerAbort = new AbortController();
		launcher.addEventListener('click', this, {
			signal: this.openerAbort.signal,
		});
		this.syncOpenerAria();
	}
	releaseOpener() {
		this.openerAbort?.abort();
		this.openerAbort = null;
		const launcher = this.boundOpener;
		this.boundOpener = null;
		if (isNativeButton(launcher)) {
			launcher.removeAttribute('aria-haspopup');
			launcher.removeAttribute('aria-expanded');
		}
		if (hasPopupState(launcher)) {
			launcher.state.hasPopup = '';
			launcher.state.expanded = '';
		}
	}
	// A native button opener tells a screen reader that it opens a dialog, and whether that dialog is open. A ui-button or ui-icon-button takes the same on hasPopup and expanded.
	syncOpenerAria() {
		const launcher = this.boundOpener;
		const expanded = this.state.open === true ? 'true' : 'false';
		if (isNativeButton(launcher)) {
			launcher.setAttribute('aria-haspopup', 'dialog');
			launcher.setAttribute('aria-expanded', expanded);
			return;
		}
		if (hasPopupState(launcher)) {
			launcher.state.hasPopup = 'dialog';
			launcher.state.expanded = expanded;
		}
	}
	// The opener's press reaches the dialog as its listener object (syncOpener).
	handleEvent(domEvent) {
		if (domEvent.type === 'click') {
			this.handleOpenerPress();
		}
	}
	// A press on the opener opens the dialog, grown out of the opener under the grow entrance, and a press while it is open closes it.
	handleOpenerPress() {
		if (this.state.open !== true && this.entranceName() === 'grow') {
			this.openFrom(this.boundOpener);
			return;
		}
		this.toggle();
	}
	// Core's hotkeys leave a bare key to a focused field, so the reader typing in a field never opens or closes the dialog.
	syncHotkey() {
		this.releaseHotkey();
		if (isString(this.state.hotkey)) {
			this.hotkeyRelease = this.hotKey(this.state.hotkey, this.toggle);
		}
	}
	releaseHotkey() {
		this.hotkeyRelease?.();
		this.hotkeyRelease = null;
	}
	/*
	 * The toggle message: { target, open }. A message for this dialog sets it
	 * open or closed when open is a boolean, and toggles it otherwise. It also
	 * ends a shared drag the card follows: the card settles where it says.
	 */
	handleToggleMessage(domEvent) {
		const data = domEvent.detail?.data;
		if (!this.messageNamesThis(data?.target)) {
			return;
		}
		const wanted = isBoolean(data?.open) ? data.open : this.state.open !== true;
		if (this.following === true) {
			this.endFollow(wanted);
			return;
		}
		if (wanted) {
			this.open();
			return;
		}
		this.close();
	}
	// Whether a toggle message with this target is for this dialog, by the class's toggleTarget.
	messageNamesThis(target) {
		const rule = this.constructor.toggleTarget;
		if (rule === 'none') {
			return true;
		}
		if (!isString(target) || target === '') {
			return rule === 'optional';
		}
		return target === this.id;
	}
	/*
	 * Hover (openOnHover). The pointer resting on the trigger opens the card
	 * after openDelay, and that open takes no focus. Once the card shows, a
	 * watch on the pointer's way across the page decides: the trigger and the
	 * card, each widened past the gap between them, keep it, and the step out
	 * of both arms the close. Focus leaving arms it too while the pointer is off
	 * both. The close waits closeDelay and asks again, so a pointer or a focus
	 * that came back keeps the card, and focus inside it keeps its controls in
	 * reach. A press on the trigger still opens and closes the card, one a
	 * hover opened too.
	 *
	 * A finger enters where it lands and leaves as it lifts, before the click,
	 * so neither is a hover: on a touch the press alone opens and closes it.
	 */
	handleTriggerPointerEnter(domEvent) {
		if (!pointerHovers(domEvent)) {
			return;
		}
		this.pointerOver = true;
		this.armHoverOpen();
	}
	// Leaving before the card shows drops its open. While the watch runs it owns the pointer, so the way across the gap to the card never closes it.
	handleTriggerPointerLeave(domEvent) {
		if (!pointerHovers(domEvent)) {
			return;
		}
		this.hoverOpenTimer?.clear();
		if (this.hoverWatch === null) {
			this.pointerOver = false;
		}
	}
	// Focus that leaves the trigger or the card while the pointer is off both may have left the two.
	handleHoverFocusOut() {
		if (this.pointerOver === true) {
			return;
		}
		// A card that is closed or closing has nothing to close: the focus a close hands back to the opener only drops an open still waiting.
		if (this.closing === true || !this.dialogShowing()) {
			this.hoverOpenTimer?.clear();
			return;
		}
		this.armHoverClose();
	}
	armHoverOpen() {
		if (this.state.openOnHover !== true) {
			return;
		}
		this.hoverCloseTimer?.clear();
		(this.hoverOpenTimer ??= this.createTimeout(UIDialog.onHoverOpen, 0)).run(null, hoverDelay(this.state.openDelay, 200));
	}
	armHoverClose() {
		if (this.state.openOnHover !== true) {
			return;
		}
		this.hoverOpenTimer?.clear();
		(this.hoverCloseTimer ??= this.createTimeout(UIDialog.onHoverClose, 0)).run(null, hoverDelay(this.state.closeDelay, 120));
	}
	// Whatever armed it, a pointer or a focus, the hover's open takes no focus.
	static onHoverOpen(dialog) {
		dialog.openByHover = true;
		dialog.open();
		dialog.openByHover = false;
	}
	// The pointer or focus may have come back while the close waited.
	static onHoverClose(dialog) {
		if (dialog.hoverHeld()) {
			return;
		}
		dialog.close();
	}
	// Whether the pointer or focus is on the trigger or the card. A card with nothing to focus holds focus on the dialog itself, so the dialog is the card's bound.
	hoverHeld() {
		return this.pointerOver === true || hasFocusWithin(this.anchorElement()) || hasFocusWithin(this.refs.dialog);
	}
	watchHoverLeave() {
		if (this.state.openOnHover !== true || this.hoverWatch !== null) {
			return;
		}
		this.hoverWatch = this.addEvent('pointermove', this.handleHoverWatch, globalThis.document, HOVER_WATCH);
	}
	unwatchHoverLeave() {
		this.hoverWatch?.unsubscribe();
		this.hoverWatch = null;
	}
	// Only the step out of both arms the close, so a pointer that moves on outside never puts it off.
	handleHoverWatch(domEvent) {
		const pad = this.anchorGap() + HOVER_SLACK;
		const pointerX = domEvent.clientX;
		const pointerY = domEvent.clientY;
		const anchor = this.anchorElement();
		const panel = this.refs.panel;
		const overAnchor = anchor !== null && withinPaddedRect(anchor.getBoundingClientRect(), pointerX, pointerY, pad);
		const over = overAnchor || (Boolean(panel) && withinPaddedRect(panel.getBoundingClientRect(), pointerX, pointerY, pad));
		const wasOver = this.pointerOver;
		this.pointerOver = over;
		if (over) {
			this.hoverCloseTimer?.clear();
			return;
		}
		if (wasOver === true) {
			this.armHoverClose();
		}
	}
	// What a hover armed: its open, its close and its watch.
	dropHover() {
		this.hoverOpenTimer?.clear();
		this.hoverCloseTimer?.clear();
		this.unwatchHoverLeave();
	}
	/* Window-state is a single enumerated dimension — 'normal' | 'maximized' |
	   'minimized' — reflected onto the HOST as `data-window`, the single source of
	   truth. The size styling lives on the inner `<dialog>` (a different shadow
	   tree) but is driven from the host: the dialog's own CSS reads
	   `:host([data-window='maximized']) .modal…`, and slotted consumers
	   (settings-modal) read `.sm-modal[data-window='maximized']` across the shadow
	   boundary. The enum makes "maximized AND minimized" structurally impossible —
	   no class-Set token discipline needed — mirroring the dock's data-orientation.
	   state.windowState is the value; data-window is the look it gives, which
	   reads maximized while the window holds the whole screen. While the dialog
	   is open the card moves between its boxes with the core box morph. A window
	   that minimizes folds into its bar by the sheet's own size ease instead:
	   only the bar is left, so there is no content to scale. */
	syncWindowState() {
		const windowMode = this.windowMode();
		// Once per change: the handlers reflect at once, and the observer arrives a microtask later.
		if (this.dataset.window === windowMode) {
			return;
		}
		const panel = this.refs.panel;
		if (!this.dialogShowing() || !panel || this.closing === true || windowMode === 'minimized') {
			this.dropMorph(this.morphAnim);
			this.applyWindowMode();
			return;
		}
		this.morphBetweenBoxes(panel, 'applyWindowMode');
		this.holdArrow();
	}
	// The look the window state gives the card: the box morph's change. A maximized card's inner edge takes no resize.
	applyWindowMode() {
		this.dataset.window = this.windowMode();
		this.syncEdgeResize();
	}
	/*
	 * windowState as the sheet reads it: anything unknown is normal. On the
	 * whole screen the window looks maximized whatever its state, so the frame
	 * takes no drag there, and giving the screen back returns it to its state.
	 */
	windowMode() {
		if (this.state.onScreen === true) {
			return 'maximized';
		}
		const windowState = this.state.windowState;
		return windowState === 'maximized' || windowState === 'minimized' ? windowState : 'normal';
	}
	/**
	 * Ask for the whole screen, or give it back. Only the change the dialog
	 * hears writes onScreen and emits the fullscreen event, so a request the
	 * browser refuses (no press behind it) changes nothing. A closed dialog
	 * opens first, so one press opens it on the whole screen; a closing one
	 * takes none.
	 * @param {boolean} fullscreen - True for the whole screen, false to give it back.
	 * @returns {void}
	 */
	setFullscreen(fullscreen) {
		const stage = this.refs.stage;
		if (fullscreen !== true) {
			releaseFullscreen(stage);
			return;
		}
		if (!stage || this.closing === true || isFullscreen(stage)) {
			return;
		}
		this.open();
		toggleFullscreen(stage);
	}
	/*
	 * Every change of the whole screen lands here, this window's or another
	 * element's. The look turns before the event, so a fullscreen listener
	 * reads the new data-window.
	 */
	syncScreen() {
		const onScreen = isFullscreen(this.refs.stage);
		if (this.state.onScreen === onScreen) {
			return;
		}
		this.state.onScreen = onScreen;
		this.syncWindowState();
		this.emitOwn('fullscreen', {
			fullscreen: onScreen,
		});
	}
	// The control only asks: the change the dialog hears turns its glyph.
	handleToggleFullscreen(domEvent) {
		domEvent.stopPropagation();
		this.setFullscreen(domEvent.detail?.data?.fullscreen === true);
	}
	// Minimize and maximize have nothing to do on the whole screen, so they step out while the window holds it.
	minimizeShown() {
		return this.state.showMinimize === true && this.state.onScreen !== true;
	}
	maximizeShown() {
		return this.state.showMaximize === true && this.state.onScreen !== true;
	}
	/*
	 * The handlers reflect before they emit: the observer runs on a microtask, and
	 * a maximize listener reads data-window. Both stop the bar's event, so only
	 * the dialog's event leaves the dialog.
	 */
	handleToggleMaximize(domEvent) {
		domEvent.stopPropagation();
		this.setMaximized(domEvent.detail?.data?.maximized === true);
	}
	handleToggleMinimize(domEvent) {
		domEvent.stopPropagation();
		this.setMinimized(domEvent.detail?.data?.minimized === true);
	}
	setMaximized(maximized) {
		this.state.windowState = maximized ? 'maximized' : 'normal';
		this.syncWindowState();
		this.emitOwn('maximize', {
			maximized,
		});
	}
	setMinimized(minimized) {
		this.state.windowState = minimized ? 'minimized' : 'normal';
		this.syncWindowState();
		this.emitOwn('minimize', {
			minimized,
		});
	}
	/*
	 * A double-click on the bar maximizes the window and restores it, as an
	 * OS window's does, when the window offers either: a maximize control or
	 * a resizable frame. A minimized window is restored. A double-click on one
	 * of the bar's controls is the control's, and one on the whole screen does
	 * nothing.
	 */
	handleBarDoubleClick(domEvent) {
		const dialogState = this.state;
		if ((dialogState.showMaximize !== true && dialogState.resizable !== true) || dialogState.onScreen === true || originIsInteractive(domEvent)) {
			return;
		}
		const windowMode = this.windowMode();
		if (windowMode === 'minimized') {
			this.setMinimized(false);
			return;
		}
		this.setMaximized(windowMode !== 'maximized');
	}
	// The window frame's hooks. The frame drags a box; the dialog keeps the policy and its centred place.
	frameBar() {
		return this.refs.bar ?? null;
	}
	/**
	 * Whether a press may move the window or resize it from a grip now. A
	 * maximized window does neither, and a minimized one moves and does not
	 * resize. At the edge its side holds the card: nothing moves it, and only
	 * the grip on its inner edge resizes it.
	 * @param {string} kind - 'move' or a grip name.
	 * @returns {boolean} Whether the press is the frame's.
	 */
	frameAllows(kind) {
		const windowState = this.dataset.window;
		if (windowState === 'maximized') {
			return false;
		}
		if (this.dialogPlacement() === 'edge') {
			return kind === this.resizeGrip() && this.edgeResizes();
		}
		if (kind === 'move') {
			return this.state.movable === true;
		}
		return this.state.resizable === true && windowState === 'normal';
	}
	/*
	 * The card's box is where its placement rests it plus the offset. Its
	 * layout box is its place in the dialog, which is the viewport, without the
	 * translate (offsetLeft and offsetTop), and its size without the open's
	 * scale. The geometry is what Escape puts back. At the edge the side holds
	 * the card, so its box is its layout box, the least it may reach along its
	 * axis is the frame's minimum, and its size is what Escape puts back. A box
	 * morph still in flight is cut to its end first: it changes the card's own
	 * size, so a drag, a key or the viewport reads the box the card lands in.
	 */
	frameMeasure() {
		const panel = this.refs.panel;
		const dialog = this.refs.dialog;
		if (!panel || !dialog) {
			return null;
		}
		this.dropMorph(this.morphAnim);
		const viewportSize = {
			width: dialog.clientWidth,
			height: dialog.clientHeight,
		};
		const layout = {
			left: panel.offsetLeft,
			top: panel.offsetTop,
			width: panel.offsetWidth,
			height: panel.offsetHeight,
		};
		if (this.dialogPlacement() === 'edge') {
			this.edgeBounds = this.resizeBounds();
			const measured = {
				box: layout,
				viewport: viewportSize,
				saved: {
					size: this.state.size,
				},
			};
			measured[this.sideAxis() === 'y' ? 'minHeight' : 'minWidth'] = this.edgeBounds.min;
			return measured;
		}
		const saved = geometryFrom(this.state);
		const rest = restOf(layout, viewportSize, this.restAlign());
		return {
			box: boxOf(saved, rest),
			viewport: viewportSize,
			saved,
		};
	}
	// At the edge the inner edge's travel is the card's new reach along its axis, held in the bounds read as the drag began.
	frameWrite(box, kind, start) {
		if (this.dialogPlacement() === 'edge') {
			const bounds = this.edgeBounds ?? this.resizeBounds();
			const reach = this.sideAxis() === 'y' ? box.height : box.width;
			this.state.size = Math.round(clamp(reach, bounds.min, bounds.max));
			return;
		}
		this.writeGeometry(geometryOf(box, kind, start, this.restAlign()));
	}
	// At the edge Escape puts the size back, and the drag's end commits nothing.
	frameRestore(saved) {
		if (this.dialogPlacement() === 'edge') {
			this.resizingEdge = false;
			this.state.size = saved.size;
			return;
		}
		this.writeGeometry(saved);
	}
	// An open window the user moved or sized follows the viewport; one the sheet places, and one at the edge, need nothing.
	framePlaced() {
		return this.dialogShowing() && this.dialogPlacement() !== 'edge' && isPlaced(geometryFrom(this.state));
	}
	/*
	 * A running drag rides the host as data-dragging, 'move' or the grip's
	 * name: the sheet holds the cursor on it and stops the card's transitions
	 * so the window follows the pointer. The measure before it already cut a
	 * box morph in flight to its end. A drag on the inner edge commits its
	 * size once, as it lets go.
	 */
	frameDragging(kind) {
		if (kind) {
			this.dataset.dragging = kind;
			this.resizingEdge = this.dialogPlacement() === 'edge';
			return;
		}
		this.removeAttribute('data-dragging');
		this.edgeBounds = null;
		if (this.resizingEdge === true) {
			this.resizingEdge = false;
			this.commitSize(this.state.size);
		}
	}
	writeGeometry(geometry) {
		const dialogState = this.state;
		dialogState.offsetX = geometry.offsetX;
		dialogState.offsetY = geometry.offsetY;
		dialogState.width = geometry.width;
		dialogState.height = geometry.height;
	}
	/*
	 * The window's place and size, as custom properties the sheet reads only
	 * in the normal window state. An unset value drops its property, so a
	 * window nobody moved carries no inline style.
	 */
	frameStyle() {
		const dialogState = this.state;
		return {
			'--modal-offset-x': pixels(dialogState.offsetX),
			'--modal-offset-y': pixels(dialogState.offsetY),
			'--modal-width': pixels(dialogState.width),
			'--modal-height': pixels(dialogState.height),
			// A one-line bar is its own token's height, so only a wrapping heading publishes its measure.
			'--modal-head-height': this.headingWraps() ? pixels(dialogState.headHeight) : null,
			'--modal-foot-height': pixels(dialogState.footerHeight),
			// How far the card reaches into the view at the edge; unset, the sheet's own.
			'--dialog-size': sizeLength(this.edgeSize()),
			// A colour edge tints the border itself; a tone reaches it through the card's data-tone.
			'--dialog-edge-color': this.edgeColor(),
		};
	}
	// How far the card reaches at the edge: the size key. A preset whose policy sizes the card returns its own.
	edgeSize() {
		return this.state.size;
	}
	// The colour edge, any CSS colour, or null for none.
	edgeColor() {
		return this.state.edgeColor || null;
	}
	hasEdge() {
		return Boolean(this.state.edge || this.state.edgeColor);
	}
	/*
	 * The arrow shows while the card sits beside its anchor where its placement
	 * put it: placement anchor, a normal window, neither moved nor sized by the
	 * user. A move or a size takes the card away from the point the arrow names.
	 */
	arrowHidden() {
		return this.state.showArrow !== true ||
			this.dialogPlacement() !== 'anchor' ||
			this.windowMode() !== 'normal' ||
			isPlaced(geometryFrom(this.state));
	}
	// The arrow wears the card's rim, so a colour edge tints it as it tints the card's border.
	arrowStyle() {
		return {
			'--dialog-edge-color': this.edgeColor(),
		};
	}
	edgeHidden() {
		return !this.hasEdge();
	}
	isSized() {
		return pixels(this.state.width) !== null || pixels(this.state.height) !== null;
	}
	navigationPlace() {
		return NAVIGATION_PLACES.has(this.state.navigationPlace) ? this.state.navigationPlace : 'header';
	}
	// Whether the Back and Forward buttons are on and sit in this place.
	navigationIn(place) {
		return this.state.showNavigation === true && this.navigationPlace() === place;
	}
	// The bar holds them only where it is drawn: a page draws none.
	headerNavigation() {
		return this.navigationIn('header') && !this.hideHead();
	}
	/*
	 * The buttons outside the card, on the scrim. Each place has a literal of
	 * its own, because htmlElement caches one element per call site. They are
	 * round and frosted so they read over any page, and take presses where the
	 * stage takes none.
	 */
	backdropNavigation() {
		if (!this.cardBuilt() || !this.navigationIn('backdrop')) {
			return '';
		}
		return this.htmlElement`<ui-history-buttons class="modal-navigation" data-place="backdrop"
			.state.size=${'md'}
			.state.variant=${'solid'}
			.state.circle=${true}
			.state.blur=${true}
			.state.words=${this.state.navigationWords}></ui-history-buttons>`;
	}
	sideNavigation() {
		if (!this.cardBuilt() || !this.navigationIn('side')) {
			return '';
		}
		return this.htmlElement`<ui-history-buttons class="modal-navigation" data-place="side"
			.state.size=${'md'}
			.state.variant=${'solid'}
			.state.circle=${true}
			.state.blur=${true}
			.state.words=${this.state.navigationWords}></ui-history-buttons>`;
	}
	// The bar's side for the controls. left and right read as start and end; anything else is the end.
	barSide() {
		return logicalSide(this.state.controlsSide) === 'start' ? 'start' : 'end';
	}
	// The bar is the window's move handle while the window can move: a maximized one stays put, and so does one at the edge.
	barMoves() {
		return this.state.movable === true && this.windowMode() !== 'maximized' && this.dialogPlacement() !== 'edge';
	}
	gripsHidden() {
		return this.state.resizable !== true || this.windowMode() !== 'normal' || this.dialogPlacement() === 'edge';
	}
	// The eight grips on the card (core/partials/windowGrips.js); the bottom-right one takes the arrow keys.
	frameGrips() {
		return windowGrips(this);
	}
	/*
	 * The inner edge. At the edge a resizable card resizes from the edge that
	 * faces the page alone: a separator along it is the window frame's grip of
	 * that side, so the frame's drag moves it, and a key steps it by a share of
	 * the view (core separatorKey). The size it shows and its bounds are its
	 * values, in px. A maximized or minimized card takes no resize.
	 */
	edgeResizes() {
		return this.state.resizable === true && this.dialogPlacement() === 'edge' && this.windowMode() === 'normal';
	}
	resizeHidden() {
		return !this.edgeResizes();
	}
	// The axis the card's side runs across: x at start and end, y at a block side.
	sideAxis() {
		return edgeAxis(this.sheetSide());
	}
	// The frame's grip on the inner edge: physical, so a right-to-left page turns an inline side's.
	resizeGrip() {
		return innerGrip(this.sheetSide(), inlineIsRtl(this));
	}
	// The inner edge names its grip only at the edge, so nothing anywhere else reads it as one of the window's grips.
	resizeGripName() {
		return this.dialogPlacement() === 'edge' ? this.resizeGrip() : null;
	}
	// What a key step is a share of: the view along the card's axis.
	resizeTrack() {
		const dialog = this.refs.dialog;
		const vertical = this.sideAxis() === 'y';
		const extent = vertical ? dialog?.clientHeight : dialog?.clientWidth;
		if (extent > 0) {
			return extent;
		}
		return vertical ? globalThis.innerHeight : globalThis.innerWidth;
	}
	// The least and the most the card may reach along its axis, in px, as the sheet holds it.
	resizeBounds() {
		return sizeBounds(this.refs.panel, this.sideAxis(), this.resizeTrack());
	}
	// The size the card shows: a px size held in its bounds, or its layout size along its axis, which an open's scale never enters.
	currentSize(bounds) {
		const size = this.state.size;
		if (isFiniteNumber(size)) {
			return clamp(size, bounds.min, bounds.max);
		}
		const panel = this.refs.panel;
		if (!panel) {
			return 0;
		}
		return this.sideAxis() === 'y' ? panel.offsetHeight : panel.offsetWidth;
	}
	// The separator's values, a docked rail's published size and the watch on both follow whether the card takes a resize or docks now.
	syncEdgeResize() {
		this.syncSizeWatch();
		this.syncPanelSize();
	}
	// What the card's size feeds: the separator's values and a docked rail's published size.
	syncPanelSize() {
		this.syncSizeRange();
		this.syncDockedSize();
	}
	// The size it shows and its bounds, in whole px. A closed card is not laid out.
	syncSizeRange() {
		if (!this.edgeResizes() || !this.dialogShowing()) {
			return;
		}
		const bounds = this.resizeBounds();
		const now = Math.round(this.currentSize(bounds));
		const min = Math.round(bounds.min);
		const max = Math.round(bounds.max);
		const range = this.state.sizeRange;
		if (range?.now === now && range.min === min && range.max === max) {
			return;
		}
		this.state.sizeRange = {
			now,
			min,
			max,
		};
	}
	// The card's size and the view's, watched while the inner edge takes a resize or the card is a docked rail, keep the values and the published size true.
	syncSizeWatch() {
		const panel = this.refs.panel;
		const dialog = this.refs.dialog;
		if (!panel || !dialog || !this.dialogShowing() || (!this.edgeResizes() && !this.dockedRail())) {
			this.sizeWatch?.disconnect();
			return;
		}
		this.sizeWatch ??= new ResizeWatch(this, 'syncPanelSize');
		this.sizeWatch.disconnect();
		this.sizeWatch.observe(panel);
		this.sizeWatch.observe(dialog);
	}
	// A docked card at the edge is a rail: it takes room from its wall, which it publishes.
	dockedRail() {
		return this.shownWay() === 'docked' && this.dialogPlacement() === 'edge';
	}
	// The room a docked rail takes from its wall, in whole px: the card along its axis and the stage padding that holds it off the wall.
	dockedSize() {
		const reach = this.measurePanel();
		const stage = this.refs.stage;
		if (reach <= 0 || !stage) {
			return 0;
		}
		const wall = WALL_PADDING[edgeSide(this.sheetSide())];
		return Math.round(reach + pxLength(globalThis.getComputedStyle(stage).getPropertyValue(wall), 0));
	}
	// A docked rail tells the page the room it takes. Any other card, or a rail not laid out yet, publishes none.
	syncDockedSize() {
		const size = this.dockedRail() ? this.dockedSize() : 0;
		if (size > 0) {
			this.setAttribute('data-docked-size', String(size));
			return;
		}
		this.removeAttribute('data-docked-size');
	}
	/**
	 * The separator's name, its axis and its values in px. Nothing while the
	 * inner edge takes no resize.
	 * @returns {object} Normalized aria suffix map.
	 */
	resizeAria() {
		if (!this.edgeResizes()) {
			return {};
		}
		const range = this.state.sizeRange;
		return {
			label: 'Resize',
			orientation: this.sideAxis() === 'y' ? 'horizontal' : 'vertical',
			valuenow: range.now,
			valuemin: range.min,
			valuemax: range.max,
		};
	}
	// An arrow steps the inner edge by a share of the view, Shift by more, and Home and End take the card to its bounds.
	handleResizeKey(domEvent) {
		if (!this.edgeResizes()) {
			return;
		}
		const intent = separatorKey(domEvent, this.sideAxis());
		if (intent === null) {
			return;
		}
		domEvent.preventDefault();
		const bounds = this.resizeBounds();
		if (intent.to === 'min') {
			this.commitSize(bounds.min);
			return;
		}
		if (intent.to === 'max') {
			this.commitSize(bounds.max);
			return;
		}
		this.commitSize(this.currentSize(bounds) + (growSign(this.sheetSide()) * intent.delta * this.resizeTrack()));
	}
	/**
	 * Keep a size at the edge: held in the bounds, in whole px, and heard as
	 * the resize event. A drag commits once as it lets go, and a key once per
	 * step.
	 * @param {number} px - The size in px.
	 * @returns {void}
	 */
	commitSize(px) {
		const bounds = this.resizeBounds();
		const size = Math.round(clamp(px, bounds.min, bounds.max));
		this.state.size = size;
		this.syncSizeRange();
		this.emitOwn('resize', {
			size,
		});
	}
	/*
	 * The edge's drag. The card at the edge moves along its axis with the
	 * pointer: its own drag takes an open one out, the swipe in from the screen
	 * edge brings a closed one in, and a shared drag moves it with another
	 * element's. All three run on one set of callbacks of the drag engine (core
	 * dragSnap), under the drawer's names.
	 */
	// Which way a drag opens the card, as the drag engine names it: toward the page.
	dragOpensToward() {
		return openingWay(this.sheetSide(), inlineIsRtl(this));
	}
	/*
	 * The swipe strip's drag binds while swipeToOpen is on at the edge, and
	 * again whenever the side moves the strip. A closed host keeps a box of no
	 * size meanwhile (data-swipe), so the strip can draw.
	 */
	installSwipe() {
		dropUnsub(this.gestureUnsubs, this.swipeDrag);
		this.swipeDrag = null;
		const swipe = this.refs.swipe;
		const bound = Boolean(swipe) && this.state.swipeToOpen === true && this.dialogPlacement() === 'edge';
		this.toggleAttribute('data-swipe', bound);
		if (bound) {
			this.swipeDrag = this.dragSnap(swipe, this.swipeSpec());
		}
	}
	// The swipe in from the screen edge: the card's drag, started from closed.
	swipeSpec() {
		return {
			axis: this.sideAxis(),
			opensToward: this.dragOpensToward(),
			enabled: this.swipeEnabled,
			isOpen: this.dragIsOpen,
			extent: this.dragExtent,
			onStart: this.beginPanelDrag,
			onMove: this.trackPanelDrag,
			onSettle: this.settlePanelDrag,
		};
	}
	// The strip is drawn while swipeToOpen is on at the edge and the dialog is not open.
	swipeHidden() {
		return this.state.swipeToOpen !== true || this.state.open === true || this.dialogPlacement() !== 'edge';
	}
	/*
	 * The strip takes a press while it is drawn, but not while a close is still
	 * leaving: a floating dialog whose flag closed it shows until its leave
	 * lands, and a swipe then would take the card from its close. Only a dialog
	 * a drag revealed is swiped again while it shows.
	 */
	swipeEnabled() {
		return !this.swipeHidden() && this.mayReveal();
	}
	// Whether a drag may show the dialog now: it is closed, or a drag already revealed it.
	mayReveal() {
		if (this.state.open === true || this.closing === true) {
			return false;
		}
		return this.revealed === true || !this.dialogShowing();
	}
	// The card's own drag closes it: dragToClose, at the edge.
	dragCloses() {
		return this.state.dragToClose !== false && this.dialogPlacement() === 'edge';
	}
	/*
	 * The card's drag to close binds while the dialog is at the edge, and again
	 * whenever the side, the look or the entrance changes what the drag reads.
	 * A closed card takes no press, so the swipe strip is what drags a closed
	 * dialog open.
	 */
	installDragClose() {
		if (!this.refs.panel || !this.dragCloses()) {
			this.overlayCtl?.unbindDrag();
			return;
		}
		this.ensureOverlay().bindDrag(this.dragSpec());
	}
	/*
	 * The drag to close along the card's side. A page entrance turns or travels
	 * at an angle, so its drag follows the grabbed point along the page's own
	 * path, and an iris, which does not move, opens out from its corner. A
	 * gesture the browser takes back (a scroll that began as a drag) settles
	 * where it started, so a fast flick never closes the card.
	 */
	dragSpec() {
		const spec = {
			cancelReverts: true,
			target: this.refs.panel,
			axis: this.sideAxis(),
			opensToward: this.dragOpensToward(),
			enabled: this.dragEnabled,
			isOpen: this.dragIsOpen,
			extent: this.dragExtent,
			onStart: this.beginPanelDrag,
			onMove: this.trackPanelDrag,
			onSettle: this.settlePanelDrag,
		};
		if (PATH_ENTRANCES.has(this.entranceName())) {
			spec.travel = this.pathTravel;
		}
		return spec;
	}
	// A press drags the card closed while it is open and not leaving, as a normal window, on a surface the drag owns.
	dragEnabled(domEvent) {
		return this.state.open === true && this.closing !== true && this.dragCloses() && this.windowMode() === 'normal' && this.isDragSurface(domEvent);
	}
	/*
	 * The drag owns the card's own chrome and a page's tab, which a tap still
	 * closes. A press on a control stays with it: the composed path reaches the
	 * native control inside a component, so a switch or a slider in the card
	 * keeps its press, and a scroll area's rail claims its own press. A press
	 * that came in through a slot, or on the caller's own content, landed on
	 * the content, and drags only where dragsFromContent says so.
	 */
	isDragSurface(domEvent) {
		const panel = this.refs.panel;
		const path = domEvent.composedPath?.() ?? [];
		const end = panel ? path.indexOf(panel) : -1;
		if (end < 0) {
			return false;
		}
		const tab = this.refs.page_tab;
		if (tab && path.includes(tab)) {
			return true;
		}
		let fromContent = false;
		for (let index = 0; index < end; index++) {
			const node = path[index];
			if (node.matches?.(this.constructor.dragRefused) === true) {
				return false;
			}
			if ((node.localName === 'slot' && node.getRootNode() === this.shadowRoot) || this.isOwnContent(node)) {
				fromContent = true;
			}
		}
		if (fromContent) {
			return this.dragsFromContent(domEvent);
		}
		return true;
	}
	// The caller's own content (contentComponent): the element, or the one instance of the class.
	isOwnContent(node) {
		const content = this.ownContent();
		return content !== null && (node === content || (isWebComponentClass(content) && node.constructor === content));
	}
	/*
	 * Whether a press on the content may become a drag. A card's content keeps
	 * its presses, and a page's follows grabPage. A touch or a pen grabs the
	 * page on an inline side only: a block side scrolls along its drag axis, so
	 * a touch there scrolls the page.
	 */
	dragsFromContent(domEvent) {
		const grab = this.pageGrab();
		if (grab === null || grab === 'never') {
			return false;
		}
		const touch = domEvent.pointerType === 'touch' || domEvent.pointerType === 'pen';
		if (touch && !INLINE_SIDES.has(this.sheetSide())) {
			return false;
		}
		return touch || grab === 'always';
	}
	// The drag engine's travel on a path entrance: px toward open along the page's path. A closing drag reads negative.
	pathTravel(session) {
		const path = this.dragPath;
		if (!path) {
			return 0;
		}
		if (this.entranceName() === 'iris') {
			return radialTravel(session.clientX, session.clientY, path);
		}
		return -nearestClosed(path.points, session.clientX, session.clientY) * path.length;
	}
	dragIsOpen() {
		return this.state.open === true;
	}
	dragExtent() {
		return this.panelExtent;
	}
	/*
	 * The card's length along its axis. The layout box comes first: a page on
	 * its way in is scaled, and a transformed box would read that scale as its
	 * size. An engine with no layout falls back to the drawn box.
	 */
	measurePanel() {
		const panel = this.refs.panel;
		if (!panel) {
			return 0;
		}
		const vertical = this.sideAxis() === 'y';
		const layout = vertical ? panel.offsetHeight : panel.offsetWidth;
		if (layout > 0) {
			return layout;
		}
		const box = panel.getBoundingClientRect();
		return (vertical ? box.height : box.width) || 0;
	}
	// The card's edge that faces the page, in viewport px.
	innerEdge(box) {
		return innerEdgeOf(box, this.sheetSide(), inlineIsRtl(this));
	}
	// The pose the edge's leave ends on: past the card's side by its own size and the gap. A shift brings it that many px in.
	closedTransform(shift = 0) {
		return closedPose(this.sheetSide(), inlineIsRtl(this), shift, 'var(--dialog-closed-gap)');
	}
	/*
	 * The card held where its leave ends, with no transition: a page by
	 * --page-closed, which every closed value in its rules reads, and any other
	 * look by the closed transform.
	 */
	holdClosedPose(panel) {
		panel.classList.add('is-dragging');
		if (this.edgeVariant() === 'page') {
			panel.style.removeProperty('transform');
			panel.style.setProperty('--page-closed', '1');
			return;
		}
		panel.style.transform = this.closedTransform();
	}
	// The drag lets go of the card, and the sheet's transitions carry it on from where the drag left it.
	releasePose(panel) {
		if (!panel) {
			return;
		}
		panel.classList.remove('is-dragging');
		panel.style.removeProperty('transform');
		panel.style.removeProperty('--page-closed');
	}
	/**
	 * A drag from closed shows the dialog, so the card can come in. The card is
	 * held in its closed pose before the show, so no enter plays, and the show
	 * is a quiet floating one, which takes no focus and no layer whatever the
	 * mode: the drag has decided nothing yet. A release that opens has the open
	 * take the dialog (showDialog), and one that springs back hides it again
	 * (springBack). A lazy dialog builds its parts as the card comes in. A newer
	 * drag takes over a spring-back still running, from the closed pose. An
	 * open dialog, and one whose close has not finished, are no drag's to show.
	 * @returns {boolean} Whether a drag revealed the dialog.
	 */
	revealPanel() {
		const dialog = this.refs.dialog;
		const panel = this.refs.panel;
		if (!dialog || !panel || !this.mayReveal()) {
			return false;
		}
		this.revealTurn += 1;
		panel.classList.remove('is-exiting');
		this.holdClosedPose(panel);
		if (this.revealed === true) {
			return true;
		}
		if (this.placementChanged()) {
			this.applyPlacement();
		}
		this.dropMorph(this.morphAnim);
		this.removeAttribute('data-shrinking');
		this.removeAttribute('data-growing');
		if (this.state.lazy === true) {
			this.lazyContent.build().catch(queueAsyncError);
		}
		this.revealed = true;
		this.showFloating(dialog, true);
		this.syncOpenAttr();
		return true;
	}
	/*
	 * A drag starts. From closed, the swipe's, it reveals the dialog first. The
	 * drag holds the card's pose from press to release, so a box morph still in
	 * flight lets go of it. A page reads its closed pose, and a path entrance
	 * the path the grabbed point takes; any other look travels its own length
	 * along its axis.
	 */
	beginPanelDrag(startedOpen, session) {
		const panel = this.refs.panel;
		if (!panel) {
			return;
		}
		this.dragFromOpen = startedOpen !== false;
		if (!this.dragFromOpen) {
			this.revealPanel();
		}
		panel.classList.add('is-dragging');
		this.dropMorph(this.morphAnim);
		this.dragEdge = this.innerEdge(panel.getBoundingClientRect());
		this.publishDrag('dragstart', {
			open: this.dragFromOpen,
		});
		if (this.edgeVariant() === 'page') {
			this.pagePose = this.readClosedPose();
			this.panelExtent = Math.hypot(this.pagePose.x, this.pagePose.y);
			if (!this.dragFromOpen) {
				panel.style.setProperty('--page-closed', '1');
			}
			this.beginPathDrag(session);
			return;
		}
		this.panelExtent = this.measurePanel();
	}
	/*
	 * A path entrance also needs the point the page turns or opens about, its
	 * transform-origin. The grabbed point's path is sampled from the closed
	 * pose, and its length is the run. An iris's run is the way from the grab
	 * to its corner.
	 */
	beginPathDrag(session) {
		const entrance = this.entranceName();
		if (!PATH_ENTRANCES.has(entrance)) {
			return;
		}
		const pivot = this.pagePivot();
		const grab = {
			x: session.originX,
			y: session.originY,
		};
		if (entrance === 'iris') {
			const reach = Math.hypot(grab.x - pivot.x, grab.y - pivot.y);
			this.dragPath = {
				x: pivot.x,
				y: pivot.y,
				reach,
			};
			this.panelExtent = reach;
			return;
		}
		const path = samplePath(grab, pivot, this.pagePose);
		this.dragPath = path;
		this.panelExtent = path.length;
	}
	// The card's transform-origin in viewport px.
	pagePivot() {
		const panel = this.refs.panel;
		const box = panel.getBoundingClientRect();
		const pivot = globalThis.getComputedStyle(panel).transformOrigin.split(' ');
		return {
			x: box.left + (Number.parseFloat(pivot[0]) || 0),
			y: box.top + (Number.parseFloat(pivot[1]) || 0),
		};
	}
	/*
	 * Where the page's own rules put it closed: the shift of its transform and
	 * the turn of its rotate. The card is set closed for one style read and set
	 * back open, so the sheet stays the only place the path is written.
	 */
	readClosedPose() {
		const panel = this.refs.panel;
		panel.style.setProperty('--page-closed', '1');
		const style = globalThis.getComputedStyle(panel);
		const pose = transformShift(style.transform);
		pose.turn = rotateRadians(style.rotate);
		panel.style.setProperty('--page-closed', '0');
		return pose;
	}
	/*
	 * Each move: progress is the travel toward the other state. A page rides
	 * its own path, every closed value in its rules reading --page-closed, so
	 * the travel is its whole pose. Any other look follows the px travel, from
	 * the open pose or, swiped in, from the closed one. A shared drag publishes
	 * how open the card is and where its inner edge is.
	 */
	trackPanelDrag(progress, delta) {
		const panel = this.refs.panel;
		if (!panel) {
			return;
		}
		const closedness = this.dragFromOpen ? progress : 1 - progress;
		this.publishDrag('drag', {
			progress: 1 - closedness,
			[this.constructor.dragEdgeKey]: this.dragEdge + delta,
			delta,
		});
		if (this.edgeVariant() === 'page') {
			panel.style.setProperty('--page-closed', String(closedness));
			return;
		}
		panel.style.transform = this.dragFromOpen ? shiftPose(this.sideAxis(), delta) : this.closedTransform(delta);
	}
	// The prefix of the shared drag's messages: the class's own, else the event prefix.
	dragPrefix() {
		return this.constructor.dragEvents || this.eventPrefix();
	}
	// A shared drag tells the bus where the card is, so another element can move with it.
	publishDrag(phase, data) {
		if (this.state.sharedDrag === true) {
			this.emit(`${this.dragPrefix()}:${phase}`, data);
		}
	}
	// The release of the card's drag. A shared drag tells the bus how it settled.
	settlePanelDrag(shouldOpen) {
		this.snapPanel(shouldOpen);
		this.publishDrag('dragend', {
			open: shouldOpen,
		});
	}
	/*
	 * The card goes where the release settled, from where the drag left it, on
	 * the sheet's own transitions. A revealed dialog let go early goes back
	 * out (springBack). An open takes the dialog while the drag still holds the
	 * card, so its show moves nothing, and then the pose lets go. A close lets
	 * the pose go first, so its leave starts where the drag left the card.
	 * Neither grows nor shrinks: the drag put the card where it lands.
	 */
	snapPanel(shouldOpen) {
		const panel = this.refs.panel;
		if (!panel) {
			return;
		}
		if (!shouldOpen && this.revealed === true) {
			this.springBack(panel).catch(queueAsyncError);
			return;
		}
		this.dragCommit = true;
		if (shouldOpen) {
			this.open();
		}
		this.releasePose(panel);
		if (!shouldOpen) {
			this.close();
		}
		this.dragCommit = false;
	}
	/*
	 * A dialog a drag revealed, let go before it opened: the card goes back out
	 * on its leave, from where the drag left it, and then the dialog hides.
	 * Nothing opened, so nothing closes. A newer drag that reveals it again, or
	 * an open that takes it, leaves it showing.
	 */
	async springBack(panel) {
		const turn = this.revealTurn;
		panel.classList.add('is-exiting');
		this.releasePose(panel);
		await this.settleAnimations(panel);
		if (turn !== this.revealTurn || this.revealed !== true) {
			return;
		}
		this.revealed = false;
		this.refs.dialog?.hidePopover();
		this.syncOpenAttr();
		this.releaseParts();
	}
	// Another element's shared drag, while this dialog shares its drag at the edge. Its own messages come back to it on the bus.
	followsDrag(domEvent) {
		return this.state.sharedDrag === true && this.dialogPlacement() === 'edge' && domEvent.detail?.source !== this;
	}
	handleSharedDragStart(domEvent) {
		if (this.followsDrag(domEvent)) {
			this.beginFollow();
		}
	}
	handleSharedDrag(domEvent) {
		const edge = domEvent.detail?.data?.[this.constructor.dragEdgeKey];
		if (this.following !== true || !this.followsDrag(domEvent) || !isFiniteNumber(edge)) {
			return;
		}
		this.refs.panel.style.transform = shiftPose(this.sideAxis(), edge - this.followRest);
	}
	handleSharedDragEnd(domEvent) {
		if (this.following !== true || !this.followsDrag(domEvent)) {
			return;
		}
		const settled = domEvent.detail?.data?.open;
		this.endFollow(isBoolean(settled) ? settled : this.state.open === true);
	}
	/*
	 * Follow a drag another element drives: the card's inner edge sits on the
	 * edge it publishes. A closed dialog is revealed first. The edge at the open
	 * pose is read with the card set open for that one read, which the drag's
	 * hold lets it take with no transition, and the card goes back to its pose.
	 * A dialog that is closing finishes its close.
	 */
	beginFollow() {
		const panel = this.refs.panel;
		if (!panel || this.closing === true) {
			return;
		}
		const fromClosed = this.state.open !== true;
		if (fromClosed && !this.revealPanel()) {
			return;
		}
		panel.classList.add('is-dragging');
		this.dropMorph(this.morphAnim);
		panel.style.transform = 'none';
		this.followRest = this.innerEdge(panel.getBoundingClientRect());
		if (fromClosed) {
			this.holdClosedPose(panel);
		} else {
			panel.style.removeProperty('transform');
		}
		this.following = true;
	}
	// The source let go: the card settles where it said, from where the follow left it.
	endFollow(shouldOpen) {
		this.following = false;
		this.snapPanel(shouldOpen);
	}
	/*
	 * While the dialog is open as a modal, everything outside it is inert, so
	 * it holds the page-wide surfaces for what sits inside it
	 * (core/partials/layerOutlet.js): a tooltip on an element in the window
	 * opens here, where its card can be pressed.
	 */
	dialogOutlet() {
		return this.state.open === true && this.showWay() === 'modal' ? layerOutlet(this) : '';
	}
	// A minimized window's bar is a fixed chip, so its heading stays on one line.
	headingWraps() {
		return this.state.headingWrap === true && this.windowMode() !== 'minimized';
	}
	/*
	 * The house `.glass` utility rather than a private fill, so every glass
	 * surface in the app moves together when --popup-glass-alpha changes. It
	 * lives in uwc.util, the LAST cascade layer, which is why the sheet declares
	 * its own background under `:not(.glass)` — an unconditional declaration
	 * there could only ever lose to the utility anyway.
	 */
	styleClass() {
		const variant = this.edgeVariant();
		return this.state.style === 'glass' && variant !== 'floor' && variant !== 'page' ? 'glass' : '';
	}
	// Window bar (reserved space + frosted background + body top-padding) only
	// exists when there's something to put in it — a control, a title or a
	// header slot's content — or something to grab: a movable or resizable
	// window always has one. A dialog with none of them stays a plain content box
	// with no phantom bar.
	hasBar() {
		if (this.hideHead() === true) {
			return false;
		}
		const dialogState = this.state;
		const hasTitle = typeof dialogState.heading === 'string' && dialogState.heading.length > 0;
		const hasControl = this.headerNavigation() ||
			dialogState.showClose === true ||
			dialogState.showFullscreen === true ||
			dialogState.showMaximize === true ||
			dialogState.showMinimize === true;
		const framed = dialogState.movable === true || dialogState.resizable === true;
		return hasControl || hasTitle || dialogState.headerSlotted === true || framed;
	}
	barClass() {
		return this.hasBar() ? 'has-bar' : '';
	}
	/*
	 * The bar. A page draws none and its tab is the close, but a floor plan
	 * wears the bar. A preset with no bar of its own says so here, and its
	 * close is then a disc on the card.
	 */
	hideHead() {
		return this.edgeVariant() === 'page' && !this.isFloorPlan();
	}
	// The floor's bar and a floor plan's float among pieces that paint themselves: glass of their own, in the card's column.
	barFloats() {
		return this.edgeVariant() === 'floor' || this.isFloorPlan();
	}
	barStyle() {
		if (this.barFloats()) {
			return 'glass';
		}
		return this.state.headStyle === 'clear' ? 'clear' : 'glass';
	}
	// How the bar sits on the card, as the sheet reads it: over the body in glass, above it on the card's fill, or floating in the column.
	cardHead() {
		if (this.barFloats()) {
			return 'float';
		}
		return this.state.headStyle === 'clear' ? 'clear' : 'glass';
	}
	/*
	 * A bar that floats is round all round. A floor plan's full bar is flush
	 * with the top of the screen, so square. Anywhere else the bar keeps its
	 * own corners.
	 */
	barCap() {
		if (!this.barFloats()) {
			return '';
		}
		return this.planBarWidth() === 'full' ? 'none' : 'both';
	}
	/*
	 * Under a body that fills, the foot sits in the card's flow on its fill, and
	 * nothing scrolls under it; on a floor it is no bar, since what it holds
	 * paints itself. Over a scroll area the foot is the window's glass.
	 */
	footStyle() {
		return this.bodyFills() ? 'clear' : 'glass';
	}
	// The caller's own content, when a spot can mount it.
	ownContent() {
		const content = this.state.contentComponent;
		if (isMountable(content)) {
			return content;
		}
		return null;
	}
	/*
	 * A page's close: a tab hung off its leading edge into the rail, the accent
	 * a solid the mark reads the ground on. A floor plan's close sits in its bar.
	 * Built the first time it shows.
	 */
	pageTab() {
		if (this.edgeVariant() !== 'page' || this.state.showClose !== true || this.isFloorPlan()) {
			return '';
		}
		return this.htmlElement`<ui-close-button
			class="modal-page-tab"
			#page_tab
			exportparts="close"
			.state.aria=${this.closeAria}
			.state.icon=${this.state.closeIcon}
			.state.hoverVariant=${'iris'}
			.state.stroke=${3}
			.state.linecap=${'square'}
			@close-button:click=${this.handleCloseClick}></ui-close-button>`;
	}
	/*
	 * A card with no bar that is no page wears its close as a disc in its top
	 * corner, outside the body that scrolls. Built the first time it shows.
	 */
	closeDisc() {
		if (this.edgeVariant() === 'page' || this.hideHead() !== true || this.state.showClose !== true) {
			return '';
		}
		return this.htmlElement`<ui-close-button
			class="modal-close"
			#close
			exportparts="close"
			.state.aria=${this.closeAria}
			.state.icon=${this.state.closeIcon}
			@close-button:click=${this.handleCloseClick}></ui-close-button>`;
	}
	// The name of the disc and a page's tab, each the card's only close outside a bar.
	closeAria() {
		return {
			label: this.state.closeLabel || 'Close',
		};
	}
	// The grab bar on the edge handle names. The card's drag takes a press on it.
	handlePart() {
		if (this.handleEdge() === null) {
			return '';
		}
		return this.htmlElement`<div class="modal-handle" #handle aria-hidden="true" data-direction="row" data-align="center" data-justify="center"></div>`;
	}
	/*
	 * The body's scroll area: scrollFade, no height of its own (the card caps
	 * it), and the room the sheet sets, padded inside the scrolling box, so the
	 * room scrolls with the content and a focused field lands clear of it. The
	 * window bar and the footer bar lie over the body, so each drops the fade at
	 * its edge. bleed pads nothing here: the body's own box keeps the bars'
	 * room, so media sized to the body fills what they leave.
	 */
	bodyScroll() {
		const dialogState = this.state;
		const scrollFade = dialogState.scrollFade ?? {};
		const bleed = dialogState.bleed === true;
		return {
			...scrollFade,
			fade: uncoveredFade(scrollFade.fade ?? 'both', !bleed && this.hasBar() && dialogState.headStyle !== 'clear', !bleed && dialogState.footerHeight > 0),
			maxHeight: '',
			padding: bleed ? '' : BODY_PADDING,
		};
	}
	// The dialog's name and the rest of its screen-reader attributes: the heading names it, and the author's aria overrides.
	dialogAria() {
		return composeAria({
			label: this.state.heading || undefined,
		}, this.state.aria, null);
	}
	// The native dialog's own role, dialog, so it writes none; a docked one is a rail beside the page, complementary. A preset whose dialog takes another role (alertdialog) returns it.
	dialogRoleName() {
		return this.state.docked === true ? 'complementary' : null;
	}
	// The window bar's heading: the dialog's. A preset whose bar shows something else in its place returns ''.
	headHeading() {
		return this.state.heading;
	}
	/*
	 * A preset's own parts in the window bar, after the forwarded header slots:
	 * one at the bar's start edge (slot cell), and its own at the start and the
	 * end (slot start, slot end). Each keeps a template of its own. The dialog
	 * adds none.
	 */
	headCell() {
		return '';
	}
	headStart() {
		return '';
	}
	headEnd() {
		return '';
	}
	// A preset's own content in the body, before the content slot. The dialog adds none.
	bodyContent() {
		return '';
	}
	/*
	 * Whether the body fills the card as a column instead of scrolling what it
	 * holds. A floor's pieces paint their own shadows, which a scroller would
	 * clip. A preset whose content fills the card and scrolls itself (a nav
	 * rail, a list with a scroller of its own) returns true.
	 */
	bodyFills() {
		return this.edgeVariant() === 'floor';
	}
	/*
	 * The body around the content slot: a ui-scroll-area that scrolls what it
	 * holds (bodyScroll), or a column the card's size (bodyFills). What a column
	 * holds fills it and scrolls itself, and only what runs past it scrolls the
	 * column. A change between the two builds the other body; what the slot
	 * holds stays.
	 */
	bodyFrame() {
		if (this.bodyFills()) {
			return this.htmlElement`<div class="modal-body" data-rise="body" data-body="fill" data-direction="column">${this.bodyContent}${this.ownContent}<slot #content @slotchange=${this.syncBody}></slot></div>`;
		}
		return this.htmlElement`<ui-scroll-area class="modal-body" data-rise="body" .state=${this.bodyScroll}>${this.bodyContent}${this.ownContent}<slot #content @slotchange=${this.syncBody}></slot></ui-scroll-area>`;
	}
	// The foot's region the footer slot fills: the end. A preset whose footer is the foot's free line, a whole line under the regions, returns null.
	footerRegion() {
		return 'end';
	}
	// Whether the card's parts are in the DOM: always, but a closed lazy dialog that has not built them holds none.
	cardBuilt() {
		return this.state.lazy !== true || this.state.contentBuilt === true || this.state.open === true;
	}
	/*
	 * The card's parts as one root that draws no box (.modal-built), so each
	 * part is still the card's own. A lazy dialog builds it as it opens and lets
	 * it go once it has closed; an open dialog keeps it even when lazy is set
	 * while it shows. The bar draws the controls and the move handle. The dialog
	 * hands it the showX flags and what its window is doing, forwards its header
	 * slots into the bar's start, center and end regions, and answers the bar's
	 * window-title-bar:* presses and move keys. The flags default to false so a
	 * caller that doesn't opt in gets no controls at all.
	 */
	cardParts() {
		if (!this.cardBuilt()) {
			return '';
		}
		return this.htmlElement`
			<div class="modal-built" #built>
				<ui-surface-edge class="modal-edge" .state.tone=${this.state.edge} .state.color=${this.state.edgeColor} .state.side=${'top'} ?hidden=${this.edgeHidden}></ui-surface-edge>
				<ui-window-title-bar
					#bar
					data-rise="head"
					@dblclick=${this.handleBarDoubleClick}
					@window-title-bar:fullscreen=${this.handleToggleFullscreen}
					@window-title-bar:minimize=${this.handleToggleMinimize}
					@window-title-bar:maximize=${this.handleToggleMaximize}
					@window-title-bar:close=${this.handleCloseClick}
					@window-title-bar:move-key=${frameMoveKey}
					.state.heading=${this.headHeading}
					.state.style=${this.barStyle}
					.state.cap=${this.barCap}
					.state.wrap=${this.headingWraps}
					.state.side=${this.barSide}
					.state.align=${this.state.headAlign}
					.state.place=${this.state.headingPlace}
					.state.showFullscreen=${this.state.showFullscreen === true}
					.state.showMinimize=${this.minimizeShown}
					.state.showMaximize=${this.maximizeShown}
					.state.showNavigation=${this.headerNavigation}
					.state.navigationWords=${this.state.navigationWords}
					.state.showClose=${this.state.showClose === true}
					.state.closeLabel=${this.state.closeLabel}
					.state.closeIcon=${this.state.closeIcon}
					.state.fullscreen=${this.state.onScreen === true}
					.state.minimized=${this.state.windowState === 'minimized'}
					.state.maximized=${this.state.windowState === 'maximized'}
					.state.movable=${this.barMoves}
					.state.moveHint=${MOVE_HINT}>
					<slot name="header-start" slot="start" #header_start @slotchange=${this.syncHeader}></slot>
					<slot name="header-center" slot="center" #header_center @slotchange=${this.syncHeader}></slot>
					<slot name="header-end" slot="end" #header_end @slotchange=${this.syncHeader}></slot>
					${this.headCell}${this.headStart}${this.headEnd}
				</ui-window-title-bar>
				${this.bodyFrame}
				<ui-window-footer-bar #foot class="modal-foot" data-rise="foot" hidden .state.style=${this.footStyle} .state.contentComponent=${this.state.footerComponent}>
					<slot name="footer-start" slot="start" #footer_start @slotchange=${this.syncFooter}></slot>
					<slot name="footer-center" slot="center" #footer_center @slotchange=${this.syncFooter}></slot>
					<slot name="footer-end" slot="end" #footer_end @slotchange=${this.syncFooter}></slot>
					<slot name="footer" slot=${this.footerRegion} #footer_slot @slotchange=${this.syncFooter}></slot>
				</ui-window-footer-bar>
				${this.frameGrips}
				<div class="modal-resize" #resize data-grip=${this.resizeGripName} role="separator" tabindex="0" ?hidden=${this.resizeHidden} aria=${this.resizeAria} @keydown=${this.handleResizeKey}></div>
				${this.handlePart}${this.pageTab}${this.closeDisc}
			</div>
		`;
	}
	render() {
		/*
		 * The stage is the box the window takes the whole screen in: a dialog can
		 * never be the fullscreen element, and the stage already fills the
		 * dialog, so the switch moves nothing and the card grows into the
		 * screen as it maximizes. The dialog is a manual popover for the floating
		 * way, so the page stays live around it and nothing on the page paints
		 * over it; showModal still opens it as a modal. The card clips, so the
		 * arrow of a card beside its anchor stands after it in the stage, where it
		 * paints over the card's rim. A preset's trigger comes first, in the page,
		 * then the swipe strip, outside the top layer: the closed dialog's swipe
		 * surface at the screen edge.
		 */
		this.html`
			${this.triggerPart}
			<div class="dialog-swipe" #swipe data-side=${this.sheetSide} ?hidden=${this.swipeHidden}></div>
			<dialog #dialog class="modal-layer" tabindex="-1" popover="manual"
				aria=${this.dialogAria}
				role=${this.dialogRoleName}
				data-variant=${this.edgeVariant}
				data-entrance=${this.entranceName}
				data-from=${this.pageCorner}
				data-handle=${this.handleEdge}
				data-close-placement=${this.edgeClosePlacement}
				data-close-align=${this.edgeCloseAlign}
				data-grab-page=${this.pageGrab}
				?data-drag-close=${this.dragCloses}
				?data-center-content=${this.state.centerContent === true}
				?data-floor-plan=${this.isFloorPlan}
				data-bar-width=${this.planBarWidth}
				data-content-width=${this.planContentWidth}
				style=${this.sheetStyle}
				@cancel=${this.cancelModal}
				@close=${this.handleClose}>
				<div #stage class="modal-stage">
				<ui-backdrop
					#backdrop
					.state.open=${this.modalBackdropOpen}
					.state.tone=${this.modalBackdropTone}
					.state.contained=${true}
					.state.dismissable=${this.modalBackdropDismissable}
					.state.lockScroll=${this.modalBackdropLock}
					@backdrop:dismiss=${this.handleBackdropDismiss}></ui-backdrop>
				<div #panel class=${classList('modal', this.barClass, this.styleClass)}
					data-head=${this.cardHead}
					data-tone=${this.state.edge}
					?data-edge=${this.hasEdge}
					?data-bleed=${this.state.bleed === true}
					?data-movable=${this.state.movable === true}
					?data-sized=${this.isSized}
					style=${this.frameStyle}>
				${this.cardParts}
				</div>
				<span #arrow class=${classList('modal-arrow', this.styleClass)} data-tone=${this.state.edge} ?data-edge=${this.hasEdge} style=${this.arrowStyle} ?hidden=${this.arrowHidden} aria-hidden="true"></span>
				${this.backdropNavigation}${this.sideNavigation}
				</div>
				${this.dialogOutlet}
			</dialog>
		`;
	}
}
customElements.define('ui-dialog', UIDialog);
