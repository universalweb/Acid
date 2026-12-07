/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `dialog`,
	tag: `ui-dialog`,
	className: `UIDialog`,
	dirName: `dialog`,
	version: `1.8.4`,
	description: `The one dialog surface the overlay presets build on: a native dialog with a window bar, a scrolling body and a footer bar. It opens as a modal, which locks the page behind a backdrop, or as a window the page stays usable around. The user can move it by its bar and resize it from its edges and corners, maximize it, fold it to its bar, or take it to the whole screen. The bar's three regions take the header-start, header-center and header-end slots, and the footer bar takes the footer-start, footer-center and footer-end slots or a component of the caller's own. It sits in the middle, hangs from the top, runs along an edge, or sits over or beside an element with an arrow, and can grow out of it. ui-modal is its modal preset, ui-popover and ui-floating-panel are floating cards at their own trigger, and ui-morph grows a window out of its own button.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-button @button:click=\${this.handleOpen}>Rename</ui-button>
<ui-dialog
  .state.open=\${this.state.open}
  .state.heading=\${'Rename file'}
  .state.showClose=\${true}
  @dialog:close=\${this.handleClose}>
  <p>Pick a new name for the file.</p>
</ui-dialog>`,
			js: `// dialog:close detail.data is { returnValue, open }.
static state = {
  open: false,
};
handleOpen() {
  this.state.open = true;
}
handleClose() {
  this.state.open = false;
}`,
		},
		{
			title: `A window`,
			html: `<ui-dialog
  .state.mode=\${'floating'}
  .state.movable=\${true}
  .state.resizable=\${true}
  .state.showClose=\${true}
  .state.showMaximize=\${true}
  .state.heading=\${'Notes'}>
  <p>Drag the bar to move it, an edge or a corner to resize it.</p>
</ui-dialog>`,
			js: ``,
		},
		{
			title: `Footer bar`,
			html: `<ui-dialog
  .state.heading=\${'New project'}
  .state.showClose=\${true}>
  <p>Name the project.</p>
  <ui-button slot="footer-start" .state.text=\${'Back'} .state.variant=\${'ghost'}></ui-button>
  <ui-text slot="footer-center" .state.variant=\${'caption'} .state.text=\${'Step 1 of 3'}></ui-text>
  <ui-button slot="footer-end" .state.text=\${'Next'} .state.tone=\${'primary'}></ui-button>
</ui-dialog>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Opens and closes the native dialog. An open set before the first render opens the dialog once it exists. Every close path writes it back to false.`,
			trigger: true,
		},
		{
			name: `mode`,
			type: `string`,
			default: `''`,
			values: [`modal`, `floating`],
			description: `How the dialog shows. 'modal' opens with showModal(): the top layer, a ui-backdrop (see backdrop), the page behind locked, and a place on the layer stack. The page behind is inert while it is open, so the dialog holds the page-wide surfaces for what sits inside it (core/partials/layerOutlet.js): a rich tooltip card, a toast or a notification opens there and takes presses. 'floating' shows the native dialog as a manual popover: the top layer too, so nothing on the page paints over it, but the page around it stays usable; it has no backdrop unless one is asked for, and takes the layer only at its anchor or over a backdrop (see Close). '' reads modal. An open dialog changes way at once, without a close (see Changing way).`,
		},
		{
			name: `modal`,
			type: `boolean`,
			default: `true`,
			description: `The older word for mode, read while mode is empty: true is modal, false floating. Writing it on an open dialog changes its way the same as mode.`,
		},
		{
			name: `placement`,
			type: `string`,
			default: `'center'`,
			values: [
				`center`,
				`top`,
				`edge`,
				`over`,
				`anchor`,
			],
			description: `Where the card sits. center: the middle of the view. top: hung --modal-inset-block-start below the top, as a palette is, so a card whose content changes keeps its top edge still. edge: along one side of the view (side), --space-4 in from it and --dialog-size deep, as a drawer's panel sits; the side holds it, so it neither moves nor resizes. over: over anchor at its top-left corner, at least as wide as it. anchor: beside anchor on side, lined up by align, and on the other side or across when it would leave the view. over and anchor are kept 8px inside the view, and with no anchor they read center, as any other word does. Reflected on the host as data-placement. An open dialog moves to a new place in one box morph and keeps its content; the move the user made is dropped and the size stays (see Placement).`,
		},
		{
			name: `side`,
			type: `string`,
			default: `''`,
			values: [
				`start`,
				`end`,
				`block-start`,
				`block-end`,
				`left`,
				`right`,
				`top`,
				`bottom`,
			],
			description: `The side for edge and anchor: start, end, block-start or block-end, with left, right, top and bottom as their aliases. Empty is the placement's own: end at the edge, block-end (below) beside an anchor. Reflected on the host as data-side.`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'center'`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `Where an anchor-placed card lines up along the anchor's side: start, center or end. Any other word is center.`,
		},
		{
			name: `anchor`,
			type: `Element|null`,
			default: `null`,
			description: `The element an over or anchor card sits at, held by reference. openFrom sets it. An anchor that has left the page keeps the last box it drew. While none is set, a preset's own trigger is the anchor (see Trigger).`,
		},
		{
			name: `text`,
			type: `string`,
			default: `'Open'`,
			description: `The words of a preset's own trigger (see Trigger). A face in the trigger slot takes their place. A dialog without a trigger shows none.`,
		},
		{
			name: `plainTrigger`,
			type: `boolean`,
			default: `false`,
			description: `A preset's trigger shows the slotted face alone: an icon, a chip, a gauge. The button keeps focus, Enter and Space, and aria-expanded; it drops its padding, border, fill and hover scale, and fills the host's width.`,
		},
		{
			name: `tabIndex`,
			type: `number`,
			default: `0`,
			description: `Forwarded to a preset's trigger, which the host's own tabIndex never reaches. -1 takes it out of the Tab order and leaves it to the pointer.`,
		},
		{
			name: `showArrow`,
			type: `boolean`,
			default: `false`,
			description: `An arrow on the card's edge that faces the anchor, pointing at the anchor's middle, while the card sits beside it (placement anchor). It hides while the window is maximized, minimized, moved or sized, and at any other placement (see Arrow).`,
		},
		{
			name: `closeOnScroll`,
			type: `boolean`,
			default: `true`,
			description: `A floating card at its anchor (placement over or anchor) closes when a scroller around the anchor scrolls. A scroll inside the card leaves it open. False keeps it open.`,
		},
		{
			name: `entrance`,
			type: `string`,
			default: `''`,
			values: [
				`edge`,
				`grow`,
				`diagonal`,
				`swing`,
				`tilt`,
				`iris`,
				`rise`,
			],
			description: `How the card comes in and goes. edge slides in from the side, grow grows out of the anchor, and a page also takes diagonal, swing, tilt, iris and rise. Empty plays the card's own enter and leave, and at the edge it slides. Any other word slides once the card is at the edge.`,
		},
		{
			name: `closeOnBackdrop`,
			type: `boolean`,
			default: `true`,
			description: `A press on the backdrop closes the dialog. False keeps it open.`,
		},
		{
			name: `backdrop`,
			type: `string`,
			default: `''`,
			values: [`dim`, `clear`],
			description: `The layer behind the card. '' is the way's own: a modal dims the page, and a floating dialog has none. 'dim' dims the page. 'clear' draws nothing, so the page stays in view while a press outside still reaches the backdrop and closeOnBackdrop still closes the dialog. A modal locks the page behind either way. A floating dialog with a backdrop takes a press outside the card, and the layer, so Escape closes it.`,
		},
		{
			name: `autoFocus`,
			type: `boolean | function | Element`,
			default: `true`,
			description: `Focus on open. true leaves the dialog's own choice: the dialog, or an [autofocus] inside it. false blurs the dialog. A function is called once per open and the element it returns is focused. An element is focused directly.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The window bar's title. A heading shows the bar, and names the dialog unless aria.label does.`,
			sample: `Share the board`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `The dialog's screen-reader attributes, one aria-<key> each, on the native dialog. The heading names it unless aria.label does.`,
		},
		{
			name: `headAlign`,
			type: `string`,
			default: `''`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `Where the heading sits in the window bar: start, center or end. Empty puts it opposite the controls, unless headingPlace asks for center. Passed to the bar as align.`,
		},
		{
			name: `headingPlace`,
			type: `string`,
			default: `'opposite'`,
			values: [`center`, `opposite`],
			description: `The older word for headAlign, read while headAlign is empty: center centres the heading, and opposite puts it opposite the controls.`,
		},
		{
			name: `headingWrap`,
			type: `boolean`,
			default: `false`,
			description: `The window bar's heading wraps onto the lines it needs and the bar grows with it, for a title that must read whole. Off, a long heading is cut. Passed to the bar as wrap, except while the window is minimized, which cuts the heading either way.`,
		},
		{
			name: `controlsSide`,
			type: `string`,
			default: `'end'`,
			values: [
				`end`,
				`start`,
				`left`,
				`right`,
			],
			description: `end puts the bar's controls at the end, as a Windows window has them. start puts them at the start, as a macOS window does. The bar orders the buttons with close outermost. left and right are the older words for start and end, and anything else is end. Passed to the bar as side.`,
		},
		{
			name: `style`,
			type: `string`,
			default: `'solid'`,
			values: [`solid`, `glass`],
			description: `solid paints --popup-bg. glass takes the .glass utility, for a window the page should show through. It is a state key: write .state.style, never a bare .style=, which sets the inline style.`,
		},
		{
			name: `edge`,
			type: `string`,
			default: `''`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
			description: `A tone for the edge along the card's top: accent, success, warning, danger, info or neutral. The card's border takes the same colour. Empty, with no edgeColor, draws no edge.`,
		},
		{
			name: `edgeColor`,
			type: `string`,
			default: `''`,
			description: `Any CSS colour for the edge and the border in place of a tone. It wins when both are set.`,
		},
		{
			name: `bleed`,
			type: `boolean`,
			default: `false`,
			description: `The body pads nothing, so media runs to the card's sides and its foot (see Bleed). The window bar and the footer bar keep their room. Reflects on the card as data-bleed.`,
		},
		{
			name: `afterAction`,
			type: `function | null`,
			default: `null`,
			description: `Called once when the dialog closes, on any path, with { returnValue, source }. It clears itself after the call.`,
		},
		{
			name: `animateOpen`,
			type: `boolean`,
			default: `true`,
			description: `Scale-and-fade the dialog and its backdrop in on open (a @starting-style gated on the reflected data-animate-open). False opens instantly.`,
		},
		{
			name: `animateClose`,
			type: `boolean`,
			default: `true`,
			description: `Play the leave before the dialog closes, on every close path the dialog owns: close button, backdrop, Escape and state.open = false. False closes instantly. Reflects as data-animate-close.`,
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `false`,
			description: `True keeps the card's parts out of the DOM while the dialog is closed (see Lazy content): the edge, the bar, the body, the footer and the grips are built as it opens, and let go once it has closed.`,
		},
		{
			name: `contentBuilt`,
			type: `boolean`,
			default: `false`,
			description: `True while a lazy dialog's parts are built. The dialog writes it as an open starts and clears it once the close has landed; a caller does not write it.`,
		},
		{
			name: `showClose`,
			type: `boolean`,
			default: `false`,
			description: `Passes showClose to the bar, which draws the close control. Only true shows it.`,
			sample: true,
		},
		{
			name: `showMaximize`,
			type: `boolean`,
			default: `false`,
			description: `Passes showMaximize to the bar, which draws the maximize control. A press toggles windowState between normal and maximized. Only true shows it.`,
		},
		{
			name: `showFullscreen`,
			type: `boolean`,
			default: `false`,
			description: `Passes showFullscreen to the bar, which draws the fullscreen control. A press asks for the whole screen, or gives it back. Only true shows it.`,
		},
		{
			name: `onScreen`,
			type: `boolean`,
			default: `false`,
			description: `Heard, never set by hand: true while the window holds the whole screen, the platform's or the page's own. The change the dialog hears writes it, and data-window reads maximized while it is true.`,
		},
		{
			name: `showMinimize`,
			type: `boolean`,
			default: `false`,
			description: `Passes showMinimize to the bar, which draws the minimize control. A press toggles windowState between normal and minimized; the tooltip reads Restore while minimized. Only true shows it.`,
		},
		{
			name: `windowState`,
			type: `string`,
			default: `'normal'`,
			values: [
				`normal`,
				`maximized`,
				`minimized`,
			],
			description: `normal, maximized or minimized. The window controls write it and a caller may too. Reflects onto the host as data-window (anything else reads normal). Every close resets it to normal.`,
		},
		{
			name: `movable`,
			type: `boolean`,
			default: `false`,
			description: `The user drags the window by its title bar, and moves it with the arrow keys from the bar's Move window handle: 16px a press, 64px with Shift. Shows the bar. A maximized window does not move; a minimized one does.`,
		},
		{
			name: `resizable`,
			type: `boolean`,
			default: `false`,
			description: `The user drags any edge or corner to resize the window, and resizes it with the arrow keys from its bottom-right grip. Shows the bar, and lets a double-click on the bar maximize. Only the normal window state resizes.`,
		},
		{
			name: `offsetX`,
			type: `number`,
			default: `0`,
			description: `Where the window is across, in px from where its placement rests it. A move or a resize writes it and a caller may too. Every close resets it to 0, so a saved place is written after open(), and so does a change of place on an open window. Not applied while maximized or at the edge.`,
		},
		{
			name: `offsetY`,
			type: `number`,
			default: `0`,
			description: `Where the window is down, in px from where its placement rests it. Same rules as offsetX.`,
		},
		{
			name: `width`,
			type: `number | null`,
			default: `null`,
			description: `The window's width in px. A resize writes width and height together. null is the content's width up to the default cap; a set width may reach the viewport. Every close resets it to null, so a saved size is written after open(). Applied in the normal window state only.`,
		},
		{
			name: `height`,
			type: `number | null`,
			default: `null`,
			description: `The window's height in px. Same rules as width. A set height makes the body fill the window, and the body scrolls what does not fit.`,
		},
		{
			name: `footerComponent`,
			type: `Function | Element | null`,
			default: `null`,
			description: `The caller's own footer: a registered WebComponent class, which the dialog mounts one of and keeps, or an element. It is the footer bar's contentComponent: while it is set the bar holds it alone and shows no footer slots, so content in those slots is not shown. null brings the slots back, and the same instance returns with its class. A class that was never defined is ignored.`,
		},
		{
			name: `footerHeight`,
			type: `number`,
			default: `0`,
			description: `Measured, never set by hand: the footer bar's height in px, published on the card as --modal-foot-height. The body keeps that much room under its content.`,
		},
		{
			name: `headHeight`,
			type: `number`,
			default: `0`,
			description: `Measured, never set by hand: the window bar's height in px. While the heading wraps, it is published on the card as --modal-head-height. The body's top clearance reads var(--modal-head-height, var(--modal-bar-height)).`,
		},
		{
			name: `headerSlotted`,
			type: `boolean`,
			default: `false`,
			description: `Heard, never set by hand: true while a header slot holds content. A header slot shows the bar, as a heading or a control does.`,
		},
		{
			name: `showNavigation`,
			type: `boolean`,
			default: `false`,
			description: `Back and Forward through the app's history. Both stay drawn, and a button with no step that way is disabled. Only true shows them. See Navigation.`,
		},
		{
			name: `navigationPlace`,
			type: `string`,
			default: `'header'`,
			values: [
				`header`,
				`backdrop`,
				`side`,
			],
			description: `Where the Back and Forward buttons sit: header, in the window bar's controls; backdrop, at the backdrop's top end corner; or side, beside the card at its top end edge. Anything else is header.`,
		},
		{
			name: `navigationWords`,
			type: `object`,
			default: `{}`,
			description: `The names of the two navigation buttons, over their defaults.`,
			fields: [
				{
					name: `back`,
					type: `string`,
					optional: true,
					description: `The Back button. The default is Back.`,
				},
				{
					name: `forward`,
					type: `string`,
					optional: true,
					description: `The Forward button. The default is Forward.`,
				},
			],
		},
	],
	slots: [
		{
			name: `(default)`,
			description: `The body. It scrolls, under the window bar and the footer bar.`,
			sample: `<ui-text .state.text=\${'Anyone with the link can view the board. Editors can move cards and leave notes.'}></ui-text>`,
		},
		{
			name: `header-start`,
			description: `The start of the window bar. It leads the bar, before a heading at the start and after the controls when they sit at the start.`,
		},
		{
			name: `header-center`,
			description: `The middle of the window bar, on the window's centre line.`,
		},
		{
			name: `header-end`,
			description: `The end of the window bar, just inside the controls when they sit at the end. For header actions, such as Share.`,
		},
		{
			name: `footer-start`,
			description: `The start of the footer bar. Start and end share the bar evenly.`,
		},
		{
			name: `footer-center`,
			description: `The middle of the footer bar, on the window's centre line.`,
		},
		{
			name: `footer-end`,
			description: `The end of the footer bar, for the actions that end the task.`,
		},
		{
			name: `footer`,
			description: `The end of the footer bar as well, after footer-end: the name a drawer's foot takes.`,
		},
		{
			name: `trigger`,
			description: `A preset's trigger face, inside the framed button in place of text. Only a preset with a trigger draws it.`,
		},
	],
	cssVars: [
		{
			name: `--ui-modal-max-width`,
			default: `min(640px, calc(100vw - 32px))`,
			description: `The widest a window grows to fit its content. A resized window is not held to it.`,
		},
		{
			name: `--ui-modal-max-height`,
			default: `calc(100dvh - 32px)`,
			description: `The tallest a window grows to fit its content. A resized window is not held to it.`,
		},
		{
			name: `--modal-inset-block-start`,
			default: `auto`,
			description: `The room above the card. At placement top it is how far below the top the card hangs, clamp(1rem, 15dvh, 8rem) when unset, and the card's height keeps that room and 1rem below. At center auto centres the card, and a length hangs it that far below the top instead.`,
		},
		{
			name: `--dialog-size`,
			default: `24rem`,
			description: `How far an edge card reaches into the view: its width at the start and end, its height at block-start and block-end. The view keeps --space-4 on both sides of it.`,
		},
		{
			name: `--dialog-size-min`,
			default: `16rem`,
			description: `The least an edge card reaches, unless the view is smaller.`,
		},
		{
			name: `--dialog-arrow-size`,
			default: `0.625rem`,
			description: `The side of the arrow's square, set on the host.`,
		},
		{
			name: `--dialog-trigger-padding-inline`,
			default: `var(--space-4)`,
			description: `The inline padding of a preset's framed trigger. Its block padding is --space-2.`,
		},
		{
			name: `--modal-grip-edge`,
			default: `0.3125rem`,
			description: `How far in from the card's edge a press resizes, on the four edge grips.`,
		},
		{
			name: `--modal-grip-corner`,
			default: `0.875rem`,
			description: `The size of the four corner grips.`,
		},
		{
			name: `--modal-foot-padding-block`,
			default: `var(--surface-header-padding-block)`,
			description: `The footer bar's block padding. 0 lets a footer component pad itself.`,
		},
		{
			name: `--modal-foot-padding-inline`,
			default: `var(--dialog-content-padding)`,
			description: `The footer bar's inline padding, on the body's text edge. 0 lets a footer component run edge to edge.`,
		},
		{
			name: `--modal-foot-shadow`,
			default: `0 -6px 18px -8px rgb(0 0 0 / 0.45)`,
			description: `The shadow the footer bar casts up over the body. The light theme sets none.`,
		},
		{
			name: `--dialog-content-padding`,
			default: `var(--space-5)`,
			description: `The dialog's one inset, set at the root. Set on one dialog, it moves the body and the footer bar together.`,
		},
		{
			name: `--modal-body-padding-inline`,
			default: `var(--dialog-content-padding)`,
			description: `The body's inline padding, the content's text edge. 0 lets content run edge to edge. A ui-section in the dialog pads nothing of its own, so pad what keeps the text edge yourself.`,
		},
		{
			name: `--modal-body-padding-block-end`,
			default: `var(--dialog-content-padding)`,
			description: `The room under the content. While the footer bar shows, the body adds the bar's height to it. --modal-body-pad-bottom replaces that sum.`,
		},
		{
			name: `--modal-body-padding-block-start`,
			default: `var(--dialog-content-padding)`,
			description: `The body's top padding in a dialog with no window bar.`,
		},
		{
			name: `--modal-body-pad-top`,
			default: `calc(var(--modal-head-height, var(--modal-bar-height)) + var(--space-5))`,
			description: `The body's top padding under the window bar. The clearance is the bar's measured height while the heading wraps (--modal-head-height), and the bar's one-line height (--modal-bar-height) until that measure lands or while the heading does not wrap. A body that paints its own full-height background sets 0 and insets its own content.`,
		},
		{
			name: `--modal-body-pad-bottom`,
			default: `calc(--modal-foot-height + the body's end padding)`,
			description: `The body's room under its content while the footer bar shows. A body that paints its own full-height background sets 0 and insets its own content.`,
		},
	],
	events: [
		{
			name: `dialog:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `dialog:cancel`,
		},
		{
			name: `dialog:close`,
			data: {
				open: `boolean`,
				returnValue: `string`,
			},
		},
		{
			name: `dialog:maximize`,
			data: {
				maximized: `boolean`,
			},
		},
		{
			name: `dialog:minimize`,
			data: {
				minimized: `boolean`,
			},
		},
		{
			name: `dialog:fullscreen`,
			data: {
				fullscreen: `boolean`,
			},
		},
	],
	methods: [
		{
			name: `open`,
			description: `Show the dialog the way mode asks and emit dialog:open, or the preset's own open event (modal:open on ui-modal). A missing dialog, or one already showing, stays as it is. Both ways use the top layer. A floating open asked while a custom-element reaction runs (an open flag set before the dialog connected) waits for the next task, because Chromium refuses a popover shown then; a close before that task shows nothing.`,
		},
		{
			name: `close`,
			params: [
				{
					name: `returnValue`,
					optional: true,
					description: `Passed to the native dialog once the leave has settled.`,
				},
			],
			returns: `Promise`,
			description: `Close the dialog after its panel leave and scrim fade. A dialog that is not open, already closing, or whose panel is exiting is left as it is. Setting open to false reaches this same close. A window on the whole screen gives it back before the dialog closes.`,
		},
		{
			name: `openFrom`,
			params: [
				{
					name: `anchor`,
					type: `Element`,
					description: `The element the card sits over or beside.`,
				},
			],
			returns: `boolean`,
			description: `Open against an element, or move an open dialog to it. The element becomes anchor, and with placement over or anchor the card sits at it. An open dialog glides there in one box morph, even to the same element, which may have moved. True when this call opened the dialog; false when it was open and only moved.`,
		},
		{
			name: `toggle`,
			description: `Open the dialog, or close it while it is open. A lazy open that is still building closes, and a close that is already leaving goes on as it is. A preset's trigger calls it on each press.`,
		},
		{
			name: `setFullscreen`,
			params: [
				{
					name: `fullscreen`,
					type: `boolean`,
					description: `True asks for the whole screen. False gives it back.`,
				},
			],
			description: `Ask for the whole screen, or give it back. A closed dialog opens first. Only the change the dialog hears writes onScreen, so a request the browser refuses changes nothing.`,
		},
	],
	sections: [
		{
			title: `Presets`,
			body: `ui-dialog is the engine and each preset is the same element with its own defaults and its own event names, through eventPrefix(). ui-modal is the modal preset: its events are modal:open, modal:cancel, modal:close and the window events, and every key, slot, method and token here is its own. ui-popover and ui-floating-panel are floating cards at their own trigger, and ui-morph is a trigger that grows any of the dialog's windows out of itself. The tokens keep the --modal-* and --ui-modal-* names they had before the dialog took them over, so a page that sets them on either tag keeps working. A preset changes the engine through hooks it overrides: eventPrefix() names its events, hasTrigger() and triggerPart() draw a trigger of its own (see Trigger), anchorGap() and arrowInset() size the arrow's room (see Arrow), anchorSide() picks the side of the anchor a card takes before the card is measured (a popover takes the roomier side there), openDuration(), closeDuration() and springEasing() time the grow (see Entrance), dialogAria() names the dialog and dialogRoleName() gives it another role (alertdialog), and cardBuilt() tells a preset that draws its own lazy parts whether they are in the DOM.`,
		},
		{
			title: `Motion`,
			body: `Open and close use the framework enter/leave pattern: open rides @starting-style, and close runs animateOut (the is-exiting class) on the still-open dialog before the native close, so the host box stays up for the whole leave. Maximize, its restore, leaving the minimized bar and the whole screen move the card between its boxes with the core box morph (morphBetweenBoxes): the box changes at once, so the frame and the resize keys read the real size, and the card morphs from the box it showed into the new one by its own size, opaque, its corner following: its content keeps its scale and reflows on the way, as under a grip resize. It grows in 280 ms and shrinks in 220 ms, and a toggle mid-morph turns it around where it is. Minimize eases the card into its bar by width and height (interpolate-size: allow-keywords): only the bar is left, so there is nothing to scale. A drag, a move or resize key, a close or a disconnect lets a morph in flight go. prefers-reduced-motion drops the movement everywhere and keeps a short fade.`,
		},
		{
			title: `Close`,
			body: `\`state.open\` drives the native \`<dialog>\`. An \`open\` that is already true when the dialog first renders, as when a parent binds it from data that arrived early, opens the dialog once it exists. \`animateOpen\` / \`animateClose\` (default \`true\`) reflect \`data-animate-open\` / \`data-animate-close\`, which gate the sheet's enter and leave. Every close path runs \`close()\`, which plays \`animateOut({ target: dialog })\` before the native close. A modal dialog registers on the layer stack with \`modal: true\` when it opens, through its OverlayController (core/dom/overlayController.js, the one layer and focus controller ui-drawer and the morph surfaces use too), and every close lets go, a native one included, so an anchored confirm opened while it is up opens the alert dialog and a reopen is the open layer again. A floating dialog takes the layer only while it stands in front of the page, at its anchor or over a backdrop: Escape cancels it there, and that layer is not marked modal. A centred floating window with no backdrop leaves Escape and scroll to the page. The native dialog keeps Tab inside, so the controller traps nothing. The controller holds the element that had focus when the dialog opened, and every close hands focus back to it while focus is still inside the dialog, as removing an open dialog from the page does: a popover hands nothing back itself, and a modal dialog that changed way would hand focus into itself. A floating close hands focus back as its leave starts, or once the screen is back on the whole screen, and the anchor takes it when nothing outside the dialog held focus. Escape runs one cancel policy: it emits a cancelable \`dialog:cancel\` (\`modal:cancel\` on ui-modal), and \`preventDefault()\` on that event vetoes the close and spends the key. \`closing\` is true from the start of \`close()\`, so a key pressed during the leave reaches the layer beneath. A native cancel that is not that key uses the same policy. The dialog's events do not bubble, as a native dialog's close does not: they stay with the dialog that fired them, so a dialog opened inside another never reaches a listener on the one around it, and dialogs stack. They are composed, so a component that draws the dialog in its own shadow hears them on its host. Listen on the dialog, or on that host, never on an ancestor or the document.`,
		},
		{
			title: `Lazy content`,
			body: `lazy keeps the card's parts out of the DOM while the dialog is closed, so a closed lazy dialog holds its dialog, its stage, its backdrop and an empty card. The parts (the edge, the bar, the body with its slot, the footer and the grips) are one root that draws no box, so the card lays them out as its own, and core LazyContent (core/dom/lazyContent.js) builds and releases it. An open writes state.open and announces itself (dialog:open, modal:open on ui-modal) at once, in its own task, so an owner can write its slotted content as it hears it. The dialog then builds the parts, waits for them and for that content to mount, and only then shows, so the placement and the enter measure the whole card. Where focus goes back is read as the open starts, and the host stays hidden while the parts build. A close before the dialog shows ends the open at once: it never shows, and its close pairs with the open. Once a close has landed the parts are let go, and the next open builds new ones. A change of way or of place keeps them, and an open dialog keeps its parts even when lazy is set while it shows.`,
		},
		{
			title: `Changing way`,
			body: `mode, or modal while mode is empty, changes an open dialog's way at once, without a close: no close event, no continuation, no reset, and its place, size, window state, scroll and content stay. The native dialog cannot be a modal and a popover at once, so it leaves one way and shows the other in the same task, and nothing paints between. A modal leaves by the native close, whose close event the dialog lets pass; a floating one hides its popover. Showing again moves focus, so the control that held it takes it back without a scroll, and the content never hears that round trip: the host stops its focus, blur, focusin and focusout before they reach the content, so an editor that saves on blur (ui-inplace) keeps its edit, and a list that closes on focusout stays open. While the change runs the host carries data-swap, which holds the card's, the dialog's and the scrim's transitions off, because a dialog that enters the top layer again would play its enter again. After it the scrim fades in or out, and the layer, its Escape and the layer outlet come or go with the modal way. A dialog that is closing keeps its way, and the next open takes the new one.`,
		},
		{
			title: `Placement`,
			body: `placement says where the card sits, and the dialog's sheet lays it out from data-placement and data-side on the host. center and top are the stage's own layout, the middle or hung from the top. edge sets the card along one side, --space-4 in from the view, --dialog-size deep and no less than --dialog-size-min, the way ui-drawer's panel sits; the side holds it, so it neither moves nor resizes, from a pointer or a key, and its bar is no move handle. over and anchor place the card at anchor: the dialog measures the card at the stage's corner, so a place near an edge never squeezes it, places it with computeInPlace or computeAnchor (core/dom/anchor.js) 8px inside the view, rounds the place to whole pixels, and writes it on the card as --dialog-anchor-top and --dialog-anchor-left. The card is placed again when the view changes size. A floating card at its anchor closes when a scroller around the anchor scrolls, unless closeOnScroll is false; a scroll inside the card leaves it open.

Writing placement, side, align or anchor on an open dialog moves the card from the box it showed into the new one with the core box morph (morphBetweenBoxes), the way maximize does: the content never renders again, the move the user made is dropped so the card lands on the new place itself, and its size stays. A closed, closing, maximized or minimized dialog takes the new place at once. A maximized window fills the view at any placement, and a minimized one keeps its chip where the placement puts the card.`,
		},
		{
			title: `Arrow`,
			body: `showArrow points the card at its anchor while it sits beside it (placement anchor): an arrow on the edge that faces the anchor, at the anchor's middle, kept clear of the card's round corners. The card clips, so the arrow stands beside it in the stage and paints only its outer half over the rim, in the card's rim, fill, glass, tone and edgeColor. The host carries data-anchor-side (top, bottom, left or right: the side of the anchor the card took after a flip, physical as viewport coordinates are) while the card sits beside its anchor, and the card carries --dialog-arrow, how far along the facing edge the point is. The anchored card scales in and out from that point. The arrow fades with the enter and the leave, waits out a box morph and fades in once the card lands, and hides while the window is maximized, minimized, moved or sized. The gap it stands in is anchorGap() (8px), and the room it keeps from each corner is arrowInset() (20px); a preset may return its own.`,
		},
		{
			title: `Entrance`,
			body: `entrance 'grow' grows the card out of its anchor's box as it opens, on the core grow, and the head, the body and the foot rise in over it (core content rise). A close shrinks the card back into the last box the anchor drew, so it still lands where the anchor was once the anchor has left the page. The grow takes 380 ms and the shrink 260 ms on a spring; a preset changes them with openDuration(), closeDuration() and springEasing(), and undefined keeps the engine's. With no anchor the dialog's own enter and leave play. A change of way or a minimize never plays the rise again. While the parts rise the host carries data-growing, and while the card shrinks data-shrinking, which fades the arrow; neither is the layout vocabulary's data-grow or data-shrink, so a trigger host in a flex row keeps its size.`,
		},
		{
			title: `Trigger`,
			body: `A preset may draw a trigger of its own: hasTrigger() returns true, and triggerPart() draws a button, #trigger, before the dialog, with @click on handleTriggerClick, aria-haspopup dialog, aria-expanded from triggerExpanded(), tabIndex forwarded, and hidden while anchored(). The button is the framed face (.dialog-trigger): the dark fill and the popup's rim, small mono words, --space-2 by --dialog-trigger-padding-inline of room, a spring scale on hover and press, and the accent on hover and while its dialog is open. The trigger slot inside it takes a face in place of text. plainTrigger drops the frame, so the slotted face is the whole look and the button fills the host's width. A preset with a face of its own overrides triggerPart() on the same class, and a button there that carries data-variant takes the framework button's look instead of the frame. The dialog itself draws none. From connect the host carries data-trigger: it sits inline in the flow, takes presses and stays while the dialog is closed, and the dialog drops its own display and overlay exit there, since the host no longer hides to cut it short. While no anchor is set the trigger is the anchor: the card sits at it for placement over or anchor, grows out of it with entrance grow, closes on its scrollers (closeOnScroll) and hands focus back to it. openFrom another element sets anchor, anchored() turns true, and the preset hides its trigger then. A press toggles. Over a backdrop the scrim covers the trigger and takes the second press, so one press is one close; with no backdrop the trigger takes it. A press during the leave does nothing, as a close already leaving goes on.`,
		},
		{
			title: `Fullscreen`,
			body: `The stage is the div inside the dialog that takes the whole screen: a dialog can never be the fullscreen element, and the stage already fills the dialog, so the card grows into the screen the way a maximized window does. Escape gives the screen back first and the window stays open. Every close gives the screen back before the dialog closes. A change of way keeps the screen, and the control that held focus keeps it. The page outside the whole screen takes no focus, so a floating close gives the screen back first and then hands focus back. Where the platform has no fullscreen, the page's own screen covers the stage.`,
		},
		{
			title: `Window controls`,
			body: `ui-window-title-bar draws fullscreen, minimize, maximize and close when their flags are on, and orders them with close outermost. controlsSide end puts that group at the end; start puts it at the start. state.windowState is the window size and data-window on the host is its reflection, read by the dialog's own sheet and by slotted consumers (ui-media-lightbox: .media-lightbox[data-window='maximized'] .media-lightbox-window). A press writes windowState, reflects it, then emits dialog:maximize or dialog:minimize, so a listener already sees the new data-window. The bar stops the control's own event, and the dialog stops the bar's, so only the dialog's event leaves. The control sizes live on the bar. Below 48em this sheet only raises --modal-bar-height to 3.25rem, so those targets fit. The bar lies over the card and adds no width to it, so a dialog with a bar is at least 15rem wide, the width a minimized window keeps. A heading too long for the bar is cut with an ellipsis and the controls keep their place. headingWrap lets that heading wrap instead: the words balance, a long word breaks, and the bar grows from its one-line height. The bar's wrap is on only while headingWrap is true and the window is not minimized (headingWraps). One ResizeWatch, watchBars, measures the foot and the bar through measureBars, which writes footerHeight and headHeight. While the heading wraps and headHeight is above 0, the card publishes --modal-head-height. The body's top clearance under a bar reads var(--modal-head-height, var(--modal-bar-height)), so the content stays clear of a bar that has grown, and the bar's one-line height stands in until the measure lands or while the heading does not wrap.`,
		},
		{
			title: `Header`,
			body: `The dialog forwards header-start, header-center and header-end into the window bar's start, center and end regions. A header slot with content shows the bar, as a heading or a control does: each slot's slotchange writes headerSlotted, which the bar's presence reads. Start content leads the bar, before a heading at the start. header-center sits on the window's centre line whatever the two sides hold. End content sits just inside the controls. A region that holds controls keeps their width, and the heading is what a narrow bar cuts. headAlign puts the heading at the start, the center or the end; empty puts it opposite the controls, and headingPlace, the older word, is read while headAlign is empty. The tab order follows the drawn order. A minimized window's bar is its chip: the header slots step out, and the heading and the controls stay.`,
		},
		{
			title: `Bleed`,
			body: `bleed is for media: the body drops its inset on every side, so a picture or a clip runs to the card's sides and to its foot. A bar keeps its room, its measured height, so the media starts under the window bar, never behind its frost, and ends over the footer bar. The body still scrolls, and content that wants an inset of its own (a caption) pads itself. The card carries data-bleed, and the sheet's bleed rules follow the inset rules they undo. ui-whitebox-modal is the media frame that takes it.`,
		},
		{
			title: `Edge`,
			body: `edge is a tone and edgeColor any CSS colour. Either draws a ui-surface-edge along the card's top, above the bar, on the card's inner corner, and tints the card's border with the same colour (--dialog-edge-color) at 45%. The card carries the tone as data-tone, and its content is given none, so a toned window never tones what it holds. A colour wins over a tone. The edge shows whether or not the window has a bar.`,
		},
		{
			title: `Moving and resizing`,
			body: `movable and resizable make the dialog a window the user arranges, and either one shows the bar. One pointer drag on the card serves both: a press on the bar moves the window, a press on one of the eight grips (four edges, four corners) resizes it, and a press on a bar control stays the control's. The place is offsetX and offsetY, px from where the placement rests the card, applied with the translate property so the open and close motion keep transform. A resize keeps the opposite edges whatever the placement: a card hung from the top or placed at an anchor keeps its top edge through a resize from the bottom. The size is width and height. The dialog's own box clips (overflow: clip), so a window moved partly out of the view never makes it scroll.

A move keeps the whole bar inside the viewport top to bottom and at least 48px of it across, so the window can always be grabbed again; when the viewport shrinks, a moved window is brought back the same way. A resize moves only the edges its grip names, so the opposite edges stay put. The window keeps at least 18rem by 10rem, or its own size when it started smaller, and a dragged edge stops 16px inside the viewport.

A drag or a move or resize key first cuts a box morph in flight to its end, so it reads the box the card lands in. While a drag runs, the host carries data-dragging (move, or the grip's name), the card's transitions stop so it follows the pointer, and the drag's cursor holds. Escape during a drag puts the window back where the drag began and the dialog stays open: the drag is a layer of its own.

From the keyboard, the title bar's Move window handle and the bottom-right grip take the arrow keys: 16px a press, 64px with Shift. The handle is visually hidden and follows the window controls in the tab order, so a window that opens on its first control never lands on it, and a movable window with no control opens on the handle. While it has focus the bar is outlined.

A double-click on the bar maximizes and restores, on a window with the maximize control or a resizable one, and restores a minimized window. Maximize ignores the place and size; restore returns to them. Every close resets them, as it resets windowState.`,
		},
		{
			title: `Footer bar`,
			body: `The window's foot is a ui-window-footer-bar, the twin of the title bar, in the same glass: --window-bar-bg and --window-bar-rule, declared once in styles/variables.css, under --popup-glass-blur. It shows while it holds something and leaves no band when it does not. The card hands it the body's inset and its own inner corner through the bar's tokens: --modal-foot-padding-block and --modal-foot-padding-inline become --window-footer-bar-padding-block and --window-footer-bar-padding-inline, and --modal-inner-radius becomes --window-footer-bar-radius, so a maximized card squares the bar off with it.

The bar stays in the card's flex column, so the card is as wide as its controls, and rises its own measured height over the body. One ResizeWatch, watchBars, measures the foot and the window bar together through measureBars. The dialog publishes the foot as footerHeight and --modal-foot-height on the card; the body keeps that much room plus its own end padding under its content, with the same scroll padding, so the content scrolls under the glass, its last line clears the bar, and a field the keys bring into view stops above it. Before the measure lands the bar sits under the body, and the card's height is the same either way, so the measure never moves the card.

The footer slots are forwarded into the bar's start, center and end regions: start and end share the bar evenly, so footer-center sits on the window's centre line, and a region that holds controls keeps their width. On a window too narrow for the three side by side the regions wrap onto another line instead of overlapping, and the bar grows with them. footerComponent is the bar's contentComponent: it swaps the regions out for the caller's component, alone in the bar with the bar's padding round it (zero --modal-foot-padding-* for a component that pads itself); null swaps them back. The footer slots stay in the dialog's tree through a swap, so a cleared component shows the bar for whatever is slotted. Maximized, the bar keeps the bottom edge and its corners square off with the card's. Minimized, it folds away with the body. Tab reaches its controls after the body's.`,
		},
		{
			title: `Content`,
			body: `The dialog is the frame. Its card paints the fill and the glass, and its body pads the content once. Put the content in a ui-section, or lay it out with data-direction and data-gap. The card pins --section-inside: 1, so a section anywhere in it is a column. It paints nothing, pads nothing, and fills the body, wherever the dialog sits in the page. Never use a ui-surface. Its fill covers the glass, and its padding doubles the body's. Actions that end the task go in footer-end. For content that runs the full width, set --modal-body-padding-inline: 0 on the dialog.`,
		},
		{
			title: `Navigation`,
			body: `showNavigation puts Back and Forward on the dialog. The router's store says whether there is a step to take. Both buttons stay drawn, so nothing shifts as history grows, and a button with nowhere to go is disabled. A press emits router:back or router:forward, a cancelable request that bubbles to the document, where a started router answers it unless something nearer takes it. The dialog imports no router.

navigationPlace header puts them in the window bar, ahead of the other controls while controlsSide is end and after them while it is start; close stays outermost. The bar shows for them, and a dialog that draws no bar has none there. backdrop puts them at the screen's top end corner. side hangs them beside the card's top end edge and follows the card; with no room there they take the start edge, then the space over the card's top end corner, and a maximized or minimized window leaves them out. The backdrop and side buttons fade in and out with the card.`,
		},
	],
	related: [
		`ui-modal`,
		`ui-popover`,
		`ui-floating-panel`,
		`ui-morph`,
		`ui-alert-dialog`,
		`ui-maximize-button`,
		`ui-icon-button`,
		`ui-close-button`,
		`ui-window-title-bar`,
		`ui-window-footer-bar`,
		`ui-backdrop`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `dfd5d7b0f6866342766ea1c020448257b964888ebb62a0b09ff8693393dfb00f`,
			'index.css': `06d1ec47eb18c75ba619c6a2f84fb9054c3ca875746dd3e059ac68576d009553`,
			'index.js': `f5e21968eebccb672b672aaae74d30e0c4c5f7c7cb80ccb8b7a663cc9ded5a4d`,
			'manifest.js': `0599080aa5a015037f4e8e2745121f23c046fb12b8f692c1926dc00274d75802`,
		},
	},
};
export default manifest;
