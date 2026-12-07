/*
	Universal Web Components — public surface.
	Re-exports the curated public API. Deep imports continue to work for advanced use.
*/
/*
 * Device detection is part of the core surface — the import's one-shot module
 * body runs while this graph evaluates, so `environment.device` is populated
 * in globalState before any component boots. Consts are re-exported below.
 */
import './environment/device.js';
import { WebComponent } from './base.js';
/*
 * Make WebComponent reachable without an import — `class X extends WebComponent`
 * works once the `webcomponent` package has been loaded anywhere in the app.
 */
globalThis.WebComponent ??= WebComponent;
export * as ai from './ai/api.js';
export { WebComponent } from './base.js';
export {
	behaviorAttrNames,
	getBehavior,
	isBehaviorAttr,
	registerBehavior,
} from './behaviors/index.js';
export {
	componentLogger,
	defaultLogger,
	IS_PRODUCTION,
} from './debug/logger.js';
export { getRenderWatchRecords } from './debug/renderWatch.js';
export {
	anchorArrow, applyAnchor, computeAnchor, computeInPlace, hideOverlay, positionOverlay, positionOverlayWhenReady, roomOn, triggerBoxReady,
} from './dom/anchor.js';
export { flipMorph } from './dom/animation.js';
export { ariaKey, composeAria } from './dom/aria.js';
export {
	allChildren, allConnectedComponents, liveChildren, registerChild, trackComponent, unregisterChild, untrackComponent,
} from './dom/children.js';
export { DelegateEntry, emitDelegate } from './dom/delegate.js';
export { inlineIsRtl } from './dom/direction.js';
export { setDocumentTitle, syncDocumentTitle } from './dom/documentTitle.js';
export {
	appendTo,
	findChild,
	findChildren,
	getChild,
	getChildren,
	getComponentRoot,
	ifAssign,
	prependTo,
} from './dom/dom.js';
export {
	DragReorder, indexFromSlotMids, pointInBox, restMidsFromSizes, restoreListOrder, slotPastNeighbours,
} from './dom/dragReorder.js';
export { EdgeScroll, edgeVelocity } from './dom/edgeScroll.js';
export {
	captureRects, FLIP_EASE, FLIP_MS, holdLanding, playFlip, playLanding,
} from './dom/flip.js';
export {
	deepestActiveElement,
	focusControl,
	focusIfConnected,
	handFocus,
	priorFocus,
} from './dom/focus.js';
export { FocusTrap } from './dom/focusTrap.js';
export { setInert } from './dom/inert.js';
export { InsertMark, restRect } from './dom/insertMark.js';
export { IntersectionWatch } from './dom/intersectionWatch.js';
export { layoutBox, layoutInner, layoutSize } from './dom/layoutBox.js';
export { armLazy, onLazyVisible, syncLazy } from './dom/lazyVisible.js';
export {
	ensureManualPopover,
	hideSurfacePopover,
	markManualPopover,
	repromoteManualPopover,
	showSurfacePopover,
} from './dom/manualPopover.js';
export { MutationWatch } from './dom/mutationWatch.js';
export { ObserverWatch } from './dom/observerWatch.js';
export { applyOpenFlag, writeOpenFlag } from './dom/openFlag.js';
export { clipsInline } from './dom/overflow.js';
export { OverlayController } from './dom/overlayController.js';
export {
	isPanelTransition,
	PANEL_TRANSITIONS,
	panelSwitchFrames,
	playPanelIn,
	playPanelOut,
	settlePanelOut,
} from './dom/panelSwitch.js';
export { Parallax, parallax } from './dom/parallax.js';
export { rafCoalesce, rafCoalesceCancel } from './dom/rafCoalesce.js';
export { getRef, makeRefsProxy, registerRef } from './dom/refs.js';
export { registry } from './dom/registry.js';
export { ResizeWatch } from './dom/resizeWatch.js';
export { focusPanel, nextStop, wrapEnabledIndex } from './dom/roving.js';
export { ScrollDirection } from './dom/scrollDirection.js';
export { ScrollDock } from './dom/scrollDock.js';
export { lockScroll, unlockScroll } from './dom/scrollLock.js';
export {
	findScrollableAncestor,
	fromContent,
	isViewportScroller,
	scrollBox,
	scrollEventTarget,
	scrollRootOf,
	toContent,
	VIEWPORT_SCROLLER,
} from './dom/scrollRoot.js';
export {
	findComponent,
	findComponentGlobal,
	findComponents,
	findComponentsGlobal,
} from './dom/search.js';
export {
	bindSlotChange,
	isSlotFilled,
	slotHolds,
	SlotText,
	syncSlotPresence,
} from './dom/slots.js';
export { ARROW_STEPS, nearestOnSide } from './dom/spatialStep.js';
export {
	blockSpan,
	childScrollDest,
	itemStripDest,
	pageStripEndDest,
	pageStripStartDest,
	SCROLL_EDGE_PX,
	visibleEdgeIndexes,
} from './dom/stripPage.js';
export { StripScroller } from './dom/stripScroller.js';
export {
	applyViewLazy,
	applyViewPaint,
	observeAll,
	observeInView,
	unobserveInView,
} from './dom/viewPort.js';
export {
	browser,
	browserFamily,
	browserVersion,
	browserVersionOf,
	cpuCores,
	deviceMemory,
	deviceType,
	engine,
	isAndroid,
	isApple,
	isDesktop,
	isIOS,
	isLinux,
	isMac,
	isMobile,
	isTablet,
	isTouch,
	isWindows,
	os,
	scrollTimelines,
	userAgent,
} from './environment/device.js';
export {
	isPrinting,
	unwatchPrint,
	watchPrint,
} from './environment/print.js';
export { codeTokens } from './format/codeTokens.js';
export { templateMarkupTokens } from './format/templateMarkup.js';
export { CheckableControl } from './forms/checkableControl.js';
export { FormControl } from './forms/formControl.js';
export { ValueControl } from './forms/valueControl.js';
export { claimPress, createPointerDrag, PointerDrag } from './gestures/createPointerDrag.js';
export {
	DragSnap, SNAP_CURVE, SNAP_MS, snapDuration, snapTransition,
} from './gestures/dragSnap.js';
export { DragTrack } from './gestures/dragTrack.js';
export {
	decayFling, FlingAxis, FlingCatch, FlingSamples,
} from './gestures/fling.js';
export { HOLD_DURATION, holdDuration, HoldPress } from './gestures/holdPress.js';
export { pointerHovers } from './gestures/pointerHover.js';
export { inlineShareAt } from './gestures/pointerShare.js';
export {
	cursorAllowed,
	followPoint,
	followStep,
	interactiveTarget,
	placeAt,
	topLayerIn,
	trackPointer,
} from './gestures/pointerTrack.js';
export { lockSelection, unlockSelection } from './gestures/selectionLock.js';
export {
	SEPARATOR_STEP,
	SEPARATOR_STEP_LARGE,
	SeparatorDrag,
	separatorKey,
} from './gestures/separatorDrag.js';
export { WHEEL_LINE_PX, wheelPixels } from './gestures/wheelDelta.js';
export { WheelTrack, wheelTrackOn } from './gestures/wheelTrack.js';
export { canonicalizeCombo, canonicalToken, registerHotkey } from './hotkeys/hotkeys.js';
export { GlidePill } from './indicator/glidePill.js';
export { MovingIndicator } from './indicator/movingIndicator.js';
export { atPhase } from './lifecycle/phase.js';
export { nextFrame, schedule } from './lifecycle/scheduler.js';
export {
	isProgressLoader,
	ProgressLoader,
} from './loader/progressLoader.js';
export {
	MARK_EMPTY,
	MARK_ICONS,
	MARK_NEGATIVE,
	MARK_PARTIAL,
	MARK_POSITIVE,
	markIcon,
	normalizeMark,
} from './marks/marks.js';
export { FRAME_TYPE } from './net/envelope.js';
export { UniversalWebSocket } from './net/universalWebSocket.js';
export {
	getRoots,
	registerRoot,
	registerTagAliases,
	resolveTag,
	resolveTagUrl,
	scanAndResolve,
} from './resolver.js';
export {
	RouteLayer, Router, ROUTER_CONFIG, ROUTER_EVENTS, routerStore,
} from './routing/router.js';
export { SOUND_CUES } from './sound/cues.js';
export {
	SOUND_EVENTS, soundStore, UISound, uiSound,
} from './sound/uiSound.js';
export { bind, CONTENT_KIND } from './state/binding.js';
export { CollectionEngine } from './state/collectionEngine.js';
export { isMultiValueFilter, matchSelection, selectionMatchMode } from './state/filterCriteria.js';
export { globalState, Store } from './state/globalState.js';
export { assignState } from './state/state.js';
export {
	METRO_HUES,
	METRO_PALETTE,
	metroHue,
	SERIES_HUES,
	SERIES_INK,
	SERIES_PALETTE,
	seriesColor,
	seriesHue,
} from './styles/palette.js';
export {
	ClassList,
	classList,
	comp,
	componentHTML,
	componentPartial,
	each,
	filter,
	ifThen,
	list,
	Partial,
	styles,
} from './template.js';
export {
	addIsoDays,
	daysBetween,
	daysInMonth,
	weekdayOffset,
} from './time/days.js';
export {
	clockInterval,
	formatIsoDate,
	formatTime,
	isIsoDay,
	pad2,
	parseIsoDate,
	parseTime,
	todayIso,
} from './time/format.js';
export {
	clampInterval,
	clampToDay,
	contains,
	durationOf,
	findConflicts,
	MINUTES_PER_DAY,
	overlaps,
	snapTo,
} from './time/interval.js';
export {
	expandAssignments,
	expandOccurrences,
	isRecurring,
	MAX_OCCURRENCES,
	MAX_WINDOW_DAYS,
} from './time/recurrence.js';
export {
	addInterval,
	clearIntervals,
	clearTimeouts,
	removeComponentTimeout,
	setComponentTimeout,
	stopInterval,
} from './timers.js';
export * from './utilities.js';
