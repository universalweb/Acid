<i0-component-readme name="modal" tag="ui-modal" version="2.9.3">

# modal — `ui-modal`

| Field | Value |
| --- | --- |
| **Tag** | `ui-modal` |
| **Class** | `UIModal` |
| **Version** | 2.9.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

Native-dialog modal with optional window controls. Opens and closes with a scale-and-fade, animates maximize / minimize, and either motion can be switched off. The title bar draws those controls at its start or end, and its three regions take the header-start, header-center and header-end slots. Maximize turns between maximize and restore. Fullscreen takes the window to the whole screen and gives it back; where the platform has none, the page's own screen covers it. The user can move it by its title bar and resize it from its edges and corners, like a desktop window. A long heading can wrap, and the body stays clear of the grown bar. A frosted footer bar at its foot takes the footer-start, footer-center and footer-end slots, or a component of the caller's own.

## Installation / Usage

### Basic

```html
<ui-modal #ask @modal:cancel=${this.handleCancel}>
  <p>Leave this page?</p>
</ui-modal>
```

```js
// Open with ask.state.open = true.
// preventDefault on modal:cancel keeps the dialog open.
handleCancel(domEvent) {
  domEvent.preventDefault();
}
```

## Examples

### Movable and resizable

```html
<ui-modal #notes
  .state.movable=${true}
  .state.resizable=${true}
  .state.showClose=${true}
  .state.showMaximize=${true}
  .state.heading=${'Notes'}>
  <p>Drag the bar to move it, an edge or a corner to resize it.</p>
</ui-modal>
```

### Header slots

```html
<ui-modal
  .state.heading=${'Quarterly report'}
  .state.headAlign=${'start'}
  .state.showClose=${true}>
  <ui-badge slot="header-start" .state.label=${'Draft'} .state.tone=${'warning'}></ui-badge>
  <ui-text slot="header-center" .state.variant=${'caption'} .state.tone=${'muted'}>Saved just now</ui-text>
  <ui-icon-button slot="header-end" .state.icon=${'share-2'} .state.tooltip=${'Share'}></ui-icon-button>
  <p>Revenue rose four percent on the quarter.</p>
</ui-modal>
```

### Footer bar

```html
<ui-modal
  .state.heading=${'New project'}
  .state.showClose=${true}>
  <p>Name the project.</p>
  <ui-button slot="footer-start" .state.text=${'Back'} .state.variant=${'ghost'}></ui-button>
  <ui-text slot="footer-center" .state.variant=${'caption'} .state.text=${'Step 1 of 3'}></ui-text>
  <ui-button slot="footer-end" .state.text=${'Next'} .state.tone=${'primary'}></ui-button>
</ui-modal>
```

### Your own footer

```html
<ui-modal .state.footerComponent=${UploadFooter}>…</ui-modal>
```

```js
// app owns UploadFooter
// UploadFooter is a registered WebComponent class. The modal mounts one and keeps it; null brings the footer slots back.
```

### A wrapping heading

```html
<ui-modal
  .state.headingWrap=${true}
  .state.heading=${'Delete the wallet and every key it holds?'}
  .state.showClose=${true}>
  <p>This cannot be undone.</p>
</ui-modal>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | boolean | `false` | Opens and closes the native dialog. An open set before the first render opens the dialog once it exists. Every close path writes it back to false. |
| `mode` | string | `''` | How the modal shows. 'modal' opens with showModal(): the top layer, a ui-backdrop (see backdrop), the page behind locked, and a place on the layer stack. The page behind is inert while it is open, so the dialog holds the page-wide surfaces for what sits inside it (core/partials/layerOutlet.js): a rich tooltip card, a toast or a notification opens there and takes presses. 'floating' shows the native dialog as a manual popover: the top layer too, but the page around it stays usable; it has no backdrop unless one is asked for, and takes the layer only at its anchor or over a backdrop (see Close). '' reads modal. An open modal changes way at once, without a close (ui-dialog, Changing way).<br>Values: `'modal'`, `'floating'` |
| `modal` | boolean | `true` | The older word for mode, read while mode is empty: true is modal, false floating. Writing it on an open modal changes its way the same as mode. |
| `placement` | string | `'center'` | Where the card sits. center: the middle of the view. top: hung --modal-inset-block-start below the top, as a palette is, so a card whose content changes keeps its top edge still. edge: along one side of the view (side), --space-4 in from it and --dialog-size deep, as a drawer's panel sits; the side holds it, so it neither moves nor resizes. over: over anchor at its top-left corner, at least as wide as it. anchor: beside anchor on side, lined up by align, and on the other side or across when it would leave the view. over and anchor are kept 8px inside the view, and with no anchor they read center, as any other word does. Reflected on the host as data-placement. An open modal moves to a new place in one box morph and keeps its content; the move the user made is dropped and the size stays (see Placement).<br>Values: `'center'`, `'top'`, `'edge'`, `'over'`, `'anchor'` |
| `side` | string | `''` | The side for edge and anchor: start, end, block-start or block-end, with left, right, top and bottom as their aliases. Empty is the placement's own: end at the edge, block-end (below) beside an anchor. Reflected on the host as data-side.<br>Values: `'start'`, `'end'`, `'block-start'`, `'block-end'`, `'left'`, `'right'`, `'top'`, `'bottom'` |
| `align` | string | `'center'` | Where an anchor-placed card lines up along the anchor's side: start, center or end. Any other word is center.<br>Values: `'start'`, `'center'`, `'end'` |
| `anchor` | Element\|null | `null` | The element an over or anchor card sits at, held by reference. openFrom sets it. An anchor that has left the page keeps the last box it drew. |
| `showArrow` | boolean | `false` | An arrow on the card's edge that faces the anchor, pointing at the anchor's middle, while the card sits beside it (placement anchor). It hides while the window is maximized, minimized, moved or sized, and at any other placement (see Arrow). |
| `closeOnScroll` | boolean | `true` | A floating card at its anchor (placement over or anchor) closes when a scroller around the anchor scrolls. A scroll inside the card leaves it open. False keeps it open. |
| `entrance` | string | `''` | How the card comes in and goes. edge slides in from the side, grow grows out of the anchor, and a page also takes diagonal, swing, tilt, iris and rise. Empty plays the card's own enter and leave, and at the edge it slides. Any other word slides once the card is at the edge.<br>Values: `'edge'`, `'grow'`, `'diagonal'`, `'swing'`, `'tilt'`, `'iris'`, `'rise'` |
| `closeOnBackdrop` | boolean | `true` | A press on the backdrop closes the modal. False keeps it open. |
| `backdrop` | string | `''` | The layer behind the card. '' is the way's own: a modal dims the page, and a floating one has none. 'dim' dims the page. 'clear' draws nothing, so the page stays in view while a press outside still reaches the backdrop and closeOnBackdrop still closes the modal. A modal locks the page behind either way. A floating modal with a backdrop takes a press outside the card, and the layer, so Escape closes it.<br>Values: `'dim'`, `'clear'` |
| `autoFocus` | boolean \| function \| Element | `true` | Focus on open. true leaves the dialog's own choice: the dialog, or an [autofocus] inside it. false blurs the dialog. A function is called once per open and the element it returns is focused. An element is focused directly. |
| `heading` | string | `''` | The window bar's title. A heading shows the bar. |
| `headAlign` | string | `''` | Where the heading sits in the window bar: start, center or end. Empty puts it opposite the controls, unless headingPlace asks for center. Passed to the bar as align.<br>Values: `'start'`, `'center'`, `'end'` |
| `headingPlace` | string | `'opposite'` | The older word for headAlign, read while headAlign is empty: center centres the heading, and opposite puts it opposite the controls. |
| `headingWrap` | boolean | `false` | The window bar's heading wraps onto the lines it needs and the bar grows with it, for a title that must read whole. Off, a long heading is cut. Passed to the bar as wrap, except while the window is minimized, which cuts the heading either way. |
| `controlsSide` | string | `'end'` | end puts the bar's controls at the end, as a Windows window has them. start puts them at the start, as a macOS window does. The bar orders the buttons with close outermost. left and right are the older words for start and end, and anything else is end. Passed to the bar as side.<br>Values: `'end'`, `'start'`, `'left'`, `'right'` |
| `style` | string | `'solid'` | solid paints --popup-bg. glass takes the .glass utility, for a window the page should show through. It is a state key: write .state.style, never a bare .style=, which sets the inline style.<br>Values: `'solid'`, `'glass'` |
| `edge` | string | `''` | A tone for the edge along the card's top: accent, success, warning, danger, info or neutral. The card's border takes the same colour. Empty, with no edgeColor, draws no edge.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `edgeColor` | string | `''` | Any CSS colour for the edge and the border in place of a tone. It wins when both are set. |
| `bleed` | boolean | `false` | The body pads nothing, so media runs to the card's sides and its foot (see Bleed). The window bar and the footer bar keep their room. Reflects on the card as data-bleed. |
| `afterAction` | function \| null | `null` | Called once when the modal closes, on any path, with { returnValue, source }. It clears itself after the call. |
| `animateOpen` | boolean | `true` | Scale-and-fade the dialog and its backdrop in on open (a @starting-style gated on the reflected data-animate-open). False opens instantly. |
| `animateClose` | boolean | `true` | Play the leave before the dialog closes, on every close path the modal owns: close button, backdrop, Escape and state.open = false. False closes instantly. Reflects as data-animate-close. |
| `lazy` | boolean | `false` | True keeps the card's parts out of the DOM while the modal is closed (see Lazy content): the edge, the bar, the body, the footer and the grips are built as it opens, and let go once it has closed. |
| `contentBuilt` | boolean | `false` | True while a lazy modal's parts are built. The modal writes it as an open starts and clears it once the close has landed; a caller does not write it. |
| `showClose` | boolean | `false` | Passes showClose to the bar, which draws the close control. Only true shows it. |
| `showMaximize` | boolean | `false` | Passes showMaximize to the bar, which draws the maximize control. A press toggles windowState between normal and maximized. Only true shows it. |
| `showFullscreen` | boolean | `false` | Passes showFullscreen to the bar, which draws the fullscreen control. A press asks for the whole screen, or gives it back. Only true shows it. |
| `onScreen` | boolean | `false` | Heard, never set by hand: true while the window holds the whole screen, the platform's or the page's own. The change the modal hears writes it, and data-window reads maximized while it is true. |
| `showMinimize` | boolean | `false` | Passes showMinimize to the bar, which draws the minimize control. A press toggles windowState between normal and minimized; the tooltip reads Restore while minimized. Only true shows it. |
| `windowState` | string | `'normal'` | normal, maximized or minimized. The window controls write it and a caller may too. Reflects onto the host as data-window (anything else reads normal). Every close resets it to normal.<br>Values: `'normal'`, `'maximized'`, `'minimized'` |
| `movable` | boolean | `false` | The user drags the window by its title bar, and moves it with the arrow keys from the bar's Move window handle: 16px a press, 64px with Shift. Shows the bar. A maximized window does not move; a minimized one does. |
| `resizable` | boolean | `false` | The user drags any edge or corner to resize the window, and resizes it with the arrow keys from its bottom-right grip. Shows the bar, and lets a double-click on the bar maximize. Only the normal window state resizes. |
| `offsetX` | number | `0` | Where the window is across, in px from where its placement rests it. A move or a resize writes it and a caller may too. Every close resets it to 0, so a saved place is written after open(), and so does a change of place on an open window. Not applied while maximized or at the edge. |
| `offsetY` | number | `0` | Where the window is down, in px from where its placement rests it. Same rules as offsetX. |
| `width` | number \| null | `null` | The window's width in px. A resize writes width and height together. null is the content's width up to the default cap; a set width may reach the viewport. Every close resets it to null, so a saved size is written after open(). Applied in the normal window state only. |
| `height` | number \| null | `null` | The window's height in px. Same rules as width. A set height makes the body fill the window, and the body scrolls what does not fit. |
| `footerComponent` | Function \| Element \| null | `null` | The caller's own footer: a registered WebComponent class, which the modal mounts one of and keeps, or an element. It is the footer bar's contentComponent: while it is set the bar holds it alone and shows no footer slots, so content in those slots is not shown. null brings the slots back, and the same instance returns with its class. A class that was never defined is ignored. |
| `footerHeight` | number | `0` | Measured, never set by hand: the footer bar's height in px, published on the card as --modal-foot-height. The body keeps that much room under its content. |
| `headHeight` | number | `0` | Measured, never set by hand: the window bar's height in px. While the heading wraps, it is published on the card as --modal-head-height. The body's top clearance reads var(--modal-head-height, var(--modal-bar-height)). |
| `headerSlotted` | boolean | `false` | Heard, never set by hand: true while a header slot holds content. A header slot shows the bar, as a heading or a control does. |

## Slots

| Name | Description |
| --- | --- |
| `(default)` | The body. It scrolls, under the window bar and the footer bar. |
| `header-start` | The start of the window bar. It leads the bar, before a heading at the start and after the controls when they sit at the start. |
| `header-center` | The middle of the window bar, on the window's centre line. |
| `header-end` | The end of the window bar, just inside the controls when they sit at the end. For header actions, such as Share. |
| `footer-start` | The start of the footer bar. Start and end share the bar evenly. |
| `footer-center` | The middle of the footer bar, on the window's centre line. |
| `footer-end` | The end of the footer bar, for the actions that end the task. |

## Events

| Name | Data |
| --- | --- |
| `modal:open` |  |
| `modal:cancel` |  |
| `modal:close` | `returnValue: string` |
| `modal:maximize` | `maximized: boolean` |
| `modal:minimize` | `minimized: boolean` |
| `modal:fullscreen` | `fullscreen: boolean` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `open()` |  | Show the dialog the way mode asks and emit modal:open. A missing dialog, or one already showing, stays as it is. Both ways use the top layer. A floating open asked while a custom-element reaction runs waits for the next task; a close before that task shows nothing. |
| `close(returnValue?)` | `Promise` | Close the dialog after its panel leave and scrim fade. A dialog that is not open, already closing, or whose panel is exiting is left as it is. Setting open to false reaches this same close. A window on the whole screen gives it back before the dialog closes.<br>`returnValue?` — Passed to the native dialog once the leave has settled. |
| `openFrom(anchor)` | `boolean` | Open against an element, or move an open modal to it. The element becomes anchor, and with placement over or anchor the card sits at it. An open modal glides there in one box morph, even to the same element, which may have moved. True when this call opened the modal; false when it was open and only moved.<br>`anchor` Element — The element the card sits over or beside. |
| `setFullscreen(fullscreen)` |  | Ask for the whole screen, or give it back. A closed modal opens first. Only the change the modal hears writes onScreen, so a request the browser refuses changes nothing.<br>`fullscreen` boolean — True asks for the whole screen. False gives it back. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ui-modal-max-width` | `min(640px, calc(100vw - 32px))` | The widest a window grows to fit its content. A resized window is not held to it. |
| `--ui-modal-max-height` | `calc(100dvh - 32px)` | The tallest a window grows to fit its content. A resized window is not held to it. |
| `--modal-inset-block-start` | `auto` | The room above the card. At placement top it is how far below the top the card hangs, clamp(1rem, 15dvh, 8rem) when unset, and the card's height keeps that room and 1rem below (ui-command-palette). At center auto centres the card, and a length hangs it that far below the top instead. |
| `--dialog-size` | `24rem` | How far an edge card reaches into the view: its width at the start and end, its height at block-start and block-end. The view keeps --space-4 on both sides of it. |
| `--dialog-size-min` | `16rem` | The least an edge card reaches, unless the view is smaller. |
| `--dialog-arrow-size` | `0.625rem` | The side of the arrow's square, set on the host. |
| `--modal-grip-edge` | `0.3125rem` | How far in from the card's edge a press resizes, on the four edge grips. |
| `--modal-grip-corner` | `0.875rem` | The size of the four corner grips. |
| `--modal-foot-padding-block` | `var(--surface-header-padding-block)` | The footer bar's block padding. 0 lets a footer component pad itself. |
| `--modal-foot-padding-inline` | `var(--dialog-content-padding)` | The footer bar's inline padding, on the body's text edge. 0 lets a footer component run edge to edge. |
| `--modal-foot-shadow` | `0 -6px 18px -8px rgb(0 0 0 / 0.45)` | The shadow the footer bar casts up over the body. The light theme sets none. |
| `--dialog-content-padding` | `var(--space-5)` | The modal's one inset, set at the root. Set on one modal, it moves the body and the footer bar together. |
| `--modal-body-padding-inline` | `var(--dialog-content-padding)` | The body's inline padding, the content's text edge. 0 lets content run edge to edge. A ui-section in the modal pads nothing of its own, so pad what keeps the text edge yourself. |
| `--modal-body-padding-block-end` | `var(--dialog-content-padding)` | The room under the content. While the footer bar shows, the body adds the bar's height to it. --modal-body-pad-bottom replaces that sum. |
| `--modal-body-padding-block-start` | `var(--dialog-content-padding)` | The body's top padding in a modal with no window bar. |
| `--modal-body-pad-top` | `calc(var(--modal-head-height, var(--modal-bar-height)) + var(--space-5))` | The body's top padding under the window bar. The clearance is the bar's measured height while the heading wraps (--modal-head-height), and the bar's one-line height (--modal-bar-height) until that measure lands or while the heading does not wrap. A body that paints its own full-height background sets 0 and insets its own content. |
| `--modal-body-pad-bottom` | `calc(--modal-foot-height + the body's end padding)` | The body's room under its content while the footer bar shows. A body that paints its own full-height background sets 0 and insets its own content. |

## On ui-dialog

ui-modal is ui-dialog's modal preset: the same element and engine (dialog/index.js), with its events named modal:*. Every key, slot, method, sheet and token below is the dialog's, so a feature the dialog gains reaches the modal with it.

## Motion

Open and close use the framework enter/leave pattern: open rides @starting-style, and close runs animateOut (the is-exiting class) on the still-open dialog before the native close, so the host box stays up for the whole leave. Maximize, its restore, leaving the minimized bar and the whole screen move the card between its boxes with the core box morph (morphBetweenBoxes): the box changes at once, so the frame and the resize keys read the real size, and the card morphs from the box it showed into the new one by its own size, opaque, its corner following: its content keeps its scale and reflows on the way, as under a grip resize. It grows in 280 ms and shrinks in 220 ms, and a toggle mid-morph turns it around where it is. Minimize eases the card into its bar by width and height (interpolate-size: allow-keywords): only the bar is left, so there is nothing to scale. A drag, a move or resize key, a close or a disconnect lets a morph in flight go. prefers-reduced-motion drops the movement everywhere and keeps a short fade.

## Close

`state.open` drives the native `<dialog>`. An `open` that is already true when the modal first renders, as when a parent binds it from data that arrived early, opens the dialog once it exists. `animateOpen` / `animateClose` (default `true`) reflect `data-animate-open` / `data-animate-close`, which gate the sheet's enter and leave. Every close path runs `close()`, which plays `animateOut({ target: dialog })` before the native close. A modal dialog registers on the layer stack with `modal: true` when it opens, through its OverlayController (core/dom/overlayController.js, the one layer and focus controller ui-drawer and the morph surfaces use too), and every close lets go, a native one included, so an anchored confirm opened while it is up opens the alert dialog and a reopen is the open layer again. A floating modal takes the layer only while it stands in front of the page, at its anchor or over a backdrop: Escape cancels it there, and that layer is not marked modal. A centred floating window with no backdrop leaves Escape and scroll to the page. The native dialog keeps Tab inside, so the controller traps nothing. The controller holds the element that had focus when the modal opened, and every close hands focus back to it while focus is still inside the dialog, as removing an open modal from the page does. A floating close hands focus back as its leave starts, or once the screen is back on the whole screen, and the anchor takes it when nothing outside the modal held focus. Escape runs one cancel policy: it emits a cancelable `modal:cancel`, and `preventDefault()` on that event vetoes the close and spends the key. `closing` is true from the start of `close()`, so a key pressed during the leave reaches the layer beneath. A native cancel that is not that key uses the same policy. The modal's events do not bubble, as a native dialog's close does not: they stay with the modal that fired them, so a modal opened inside another never reaches a listener on the one around it, and modals stack. They are composed, so a component that draws the modal in its own shadow hears them on its host. Listen on the modal, or on that host, never on an ancestor or the document.

## Placement

placement says where the card sits, and the modal's sheet lays it out from data-placement and data-side on the host. center and top are the stage's own layout, the middle or hung from the top. edge sets the card along one side, --space-4 in from the view, --dialog-size deep and no less than --dialog-size-min, the way ui-drawer's panel sits; the side holds it, so it neither moves nor resizes, from a pointer or a key, and its bar is no move handle. over and anchor place the card at anchor: the modal measures the card at the stage's corner, so a place near an edge never squeezes it, places it with computeInPlace or computeAnchor (core/dom/anchor.js) 8px inside the view, rounds the place to whole pixels, and writes it on the card as --dialog-anchor-top and --dialog-anchor-left. The card is placed again when the view changes size. A floating card at its anchor closes when a scroller around the anchor scrolls, unless closeOnScroll is false; a scroll inside the card leaves it open.

Writing placement, side, align or anchor on an open modal moves the card from the box it showed into the new one with the core box morph (morphBetweenBoxes), the way maximize does: the content never renders again, the move the user made is dropped so the card lands on the new place itself, and its size stays. A closed, closing, maximized or minimized modal takes the new place at once. A maximized window fills the view at any placement, and a minimized one keeps its chip where the placement puts the card.

## Arrow

showArrow points the card at its anchor while it sits beside it (placement anchor): an arrow on the edge that faces the anchor, at the anchor's middle, kept clear of the card's round corners. The card clips, so the arrow stands beside it in the stage and paints only its outer half over the rim, in the card's rim, fill, glass, tone and edgeColor. The host carries data-anchor-side (top, bottom, left or right: the side of the anchor the card took after a flip, physical as viewport coordinates are) while the card sits beside its anchor, and the card carries --dialog-arrow, how far along the facing edge the point is. The anchored card scales in and out from that point. The arrow fades with the enter and the leave, waits out a box morph and fades in once the card lands, and hides while the window is maximized, minimized, moved or sized. The gap it stands in is anchorGap() (8px), and the room it keeps from each corner is arrowInset() (20px); a preset may return its own.

## Entrance

entrance 'grow' grows the card out of its anchor's box as it opens, on the core grow, and the head, the body and the foot rise in over it (core content rise). A close shrinks the card back into the last box the anchor drew, so it still lands where the anchor was once the anchor has left the page. The grow takes 380 ms and the shrink 260 ms on a spring; a preset changes them with openDuration(), closeDuration() and springEasing(), and undefined keeps the engine's. With no anchor the modal's own enter and leave play. A change of way or a minimize never plays the rise again.

## Lazy content

lazy keeps the card's parts out of the DOM while the modal is closed, so a closed lazy modal holds its dialog, its stage, its backdrop and an empty card. The parts (the edge, the bar, the body with its slot, the footer and the grips) are one root that draws no box, so the card lays them out as its own, and core LazyContent (core/dom/lazyContent.js) builds and releases it. An open writes state.open and announces itself (modal:open) at once, in its own task, so an owner can write its slotted content as it hears it. The modal then builds the parts, waits for them and for that content to mount, and only then shows, so the placement and the enter measure the whole card. A close before the modal shows ends the open at once: it never shows, and its close pairs with the open. Once a close has landed the parts are let go, and the next open builds new ones. A change of way or of place keeps them.

## Bleed

bleed is for media: the body drops its inset on every side, so a picture or a clip runs to the card's sides and to its foot. A bar keeps its room, its measured height, so the media starts under the window bar, never behind its frost, and ends over the footer bar. The body still scrolls, and content that wants an inset of its own (a caption) pads itself. The card carries data-bleed.

## Fullscreen

The stage is the div inside the dialog that takes the whole screen: a dialog can never be the fullscreen element, and the stage already fills the dialog, so the card grows into the screen the way a maximized window does. Escape gives the screen back first and the window stays open. Every close gives the screen back before the dialog closes. A change of way keeps the screen, and the control that held focus keeps it. The page outside the whole screen takes no focus, so a floating close gives the screen back first and then hands focus back. Where the platform has no fullscreen, the page's own screen covers the stage.

## Window controls

ui-window-title-bar draws fullscreen, minimize, maximize and close when their flags are on, and orders them with close outermost. controlsSide end puts that group at the end; start puts it at the start. state.windowState is the window size and data-window on the host is its reflection, read by the modal's own sheet and by slotted consumers (ui-media-lightbox: .media-lightbox[data-window='maximized'] .media-lightbox-window). A press writes windowState, reflects it, then emits modal:maximize or modal:minimize, so a listener already sees the new data-window. The bar stops the control's own event, and the modal stops the bar's, so only the modal's event leaves. The control sizes live on the bar. Below 48em this sheet only raises --modal-bar-height to 3.25rem, so those targets fit. The bar lies over the card and adds no width to it, so a modal with a bar is at least 15rem wide, the width a minimized window keeps. A heading too long for the bar is cut with an ellipsis and the controls keep their place. headingWrap lets that heading wrap instead: the words balance, a long word breaks, and the bar grows from its one-line height. The bar's wrap is on only while headingWrap is true and the window is not minimized (headingWraps). One ResizeWatch, watchBars, measures the foot and the bar through measureBars, which writes footerHeight and headHeight. While the heading wraps and headHeight is above 0, the card publishes --modal-head-height. The body's top clearance under a bar reads var(--modal-head-height, var(--modal-bar-height)), so the content stays clear of a bar that has grown, and the bar's one-line height stands in until the measure lands or while the heading does not wrap.

## Header

The modal forwards header-start, header-center and header-end into the window bar's start, center and end regions. A header slot with content shows the bar, as a heading or a control does: each slot's slotchange writes headerSlotted, which the bar's presence reads. Start content leads the bar, before a heading at the start. header-center sits on the window's centre line whatever the two sides hold. End content sits just inside the controls. A region that holds controls keeps their width, and the heading is what a narrow bar cuts. headAlign puts the heading at the start, the center or the end; empty puts it opposite the controls, and headingPlace, the older word, is read while headAlign is empty. The tab order follows the drawn order. A minimized window's bar is its chip: the header slots step out, and the heading and the controls stay.

## Edge

edge is a tone and edgeColor any CSS colour. Either draws a ui-surface-edge along the card's top, above the bar, on the card's inner corner, and tints the card's border with the same colour (--dialog-edge-color) at 45%. The card carries the tone as data-tone, and its content is given none, so a toned window never tones what it holds. A colour wins over a tone. The edge shows whether or not the window has a bar.

## Moving and resizing

movable and resizable make the modal a window the user arranges, and either one shows the bar. One pointer drag on the card serves both: a press on the bar moves the window, a press on one of the eight grips (four edges, four corners) resizes it, and a press on a bar control stays the control's. The place is offsetX and offsetY, px from where the placement rests the card, applied with the translate property so the open and close motion keep transform. A resize keeps the opposite edges whatever the placement: a card hung from the top or placed at an anchor keeps its top edge through a resize from the bottom. The size is width and height. The dialog's own box clips (overflow: clip), so a window moved partly out of the view never makes it scroll.

A move keeps the whole bar inside the viewport top to bottom and at least 48px of it across, so the window can always be grabbed again; when the viewport shrinks, a moved window is brought back the same way. A resize moves only the edges its grip names, so the opposite edges stay put. The window keeps at least 18rem by 10rem, or its own size when it started smaller, and a dragged edge stops 16px inside the viewport.

A drag or a move or resize key first cuts a box morph in flight to its end, so it reads the box the card lands in. While a drag runs, the host carries data-dragging (move, or the grip's name), the card's transitions stop so it follows the pointer, and the drag's cursor holds. Escape during a drag puts the window back where the drag began and the modal stays open: the drag is a layer of its own.

From the keyboard, the title bar's Move window handle and the bottom-right grip take the arrow keys: 16px a press, 64px with Shift. The handle is visually hidden and follows the window controls in the tab order, so a window that opens on its first control never lands on it, and a movable window with no control opens on the handle. While it has focus the bar is outlined.

A double-click on the bar maximizes and restores, on a window with the maximize control or a resizable one, and restores a minimized window. Maximize ignores the place and size; restore returns to them. Every close resets them, as it resets windowState.

## Footer bar

The window's foot is a ui-window-footer-bar, the twin of the title bar, in the same glass: --window-bar-bg and --window-bar-rule, declared once in styles/variables.css, under --popup-glass-blur. It shows while it holds something and leaves no band when it does not. The card hands it the body's inset and its own inner corner through the bar's tokens: --modal-foot-padding-block and --modal-foot-padding-inline become --window-footer-bar-padding-block and --window-footer-bar-padding-inline, and --modal-inner-radius becomes --window-footer-bar-radius, so a maximized card squares the bar off with it.

The bar stays in the card's flex column, so the card is as wide as its controls, and rises its own measured height over the body. One ResizeWatch, watchBars, measures the foot and the window bar together through measureBars. The modal publishes the foot as footerHeight and --modal-foot-height on the card; the body keeps that much room plus its own end padding under its content, with the same scroll padding, so the content scrolls under the glass, its last line clears the bar, and a field the keys bring into view stops above it. Before the measure lands the bar sits under the body, and the card's height is the same either way, so the measure never moves the card.

The footer slots are forwarded into the bar's start, center and end regions: start and end share the bar evenly, so footer-center sits on the window's centre line, and a region that holds controls keeps their width. On a window too narrow for the three side by side the regions wrap onto another line instead of overlapping, and the bar grows with them. footerComponent is the bar's contentComponent: it swaps the regions out for the caller's component, alone in the bar with the bar's padding round it (zero --modal-foot-padding-* for a component that pads itself); null swaps them back. The footer slots stay in the modal's tree through a swap, so a cleared component shows the bar for whatever is slotted. Maximized, the bar keeps the bottom edge and its corners square off with the card's. Minimized, it folds away with the body. Tab reaches its controls after the body's.

## Content

The modal is the frame. Its card paints the fill and the glass, and its body pads the content once. Put the content in a ui-section, or lay it out with data-direction and data-gap. The card pins --section-inside: 1, so a section anywhere in it is a column. It paints nothing, pads nothing, and fills the body, wherever the modal sits in the page. Never use a ui-surface. Its fill covers the glass, and its padding doubles the body's. Actions that end the task go in footer-end. For content that runs the full width, set --modal-body-padding-inline: 0 on the modal.

## Related

- `ui-dialog`
- `ui-maximize-button`
- `ui-icon-button`
- `ui-close-button`
- `ui-window-title-bar`
- `ui-window-footer-bar`
- `ui-backdrop`

</i0-component-readme>
