/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `drawer`,
	tag: `ui-drawer`,
	className: `UIDrawer`,
	dirName: `drawer`,
	version: `3.3.7`,
	description: `Edge drawer (backdrop + surface + head + body + foot). The head and the foot are the window's own bars, ui-window-title-bar and ui-window-footer-bar, the bars a modal wears. There is no ui-sheet tag. Side tokens are logical: start | end | block-start | block-end (RTL flips inline edges). Physical side aliases map left→start, right→end, top→block-start, bottom→block-end.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-drawer .state.side=\${'end'} .state.heading=\${'Inbox'} .state.showClose=\${true}>
    <p>Body</p>
    <div slot="footer">Done</div>
  </ui-drawer>`,
			js: `  import { UIDrawer } from './index.js';
  const host = new UIDrawer({ side: 'end', heading: 'Inbox', showClose: true });
  document.body.append(host);
  host.open();`,
		},
		{
			title: `Head and foot regions`,
			html: `<ui-drawer .state.heading=\${'Release'} .state.headAlign=\${'start'} .state.showClose=\${true}>
  <ui-badge slot="header-start" .state.label=\${'Draft'} .state.tone=\${'warning'}></ui-badge>
  <ui-icon-button slot="header-end" .state.icon=\${'share-2'} .state.tooltip=\${'Share'}></ui-icon-button>
  <ui-section data-direction="column" data-gap="md">
    <ui-text .state.variant=\${'body'}>Three steps to ship it.</ui-text>
  </ui-section>
  <ui-button slot="footer-start" .state.text=\${'Back'} .state.variant=\${'ghost'}></ui-button>
  <ui-text slot="footer-center" .state.variant=\${'caption'}>Step 2 of 3</ui-text>
  <ui-button slot="footer-end" .state.text=\${'Next'} .state.tone=\${'primary'}></ui-button>
</ui-drawer>`,
			js: ``,
		},
		{
			title: `Page`,
			html: `<ui-drawer .state.variant=\${'page'} .state.heading=\${'Design'} .state.blockScroll=\${true}>
  <h1>Design</h1>
  <p>The slot is the page.</p>
</ui-drawer>`,
			js: `  import { UIDrawer } from './index.js';
  const host = new UIDrawer({ variant: 'page', heading: 'Design', blockScroll: true });
  document.body.append(host);
  host.open();`,
		},
		{
			title: `Grow out of an element`,
			html: `<button type="button" #launch @click=\${this.handleLaunch}>Details</button>
<ui-drawer #details .state.heading=\${'Details'}>
  <p>The drawer grew out of the button, and its close shrinks back into it.</p>
</ui-drawer>`,
			js: `handleLaunch() {
  this.refs.details.openFrom(this.refs.launch);
}`,
		},
		{
			title: `Open it from anywhere`,
			html: `<button type="button" @click=\${this.handleInboxClick}>Inbox</button>
<ui-drawer id="inbox" .state.heading=\${'Inbox'} .state.hotkey=\${'mod+i'}>
  <p>A message naming the drawer, or its key, toggles it.</p>
</ui-drawer>`,
			js: `handleInboxClick() {
  this.emit('drawer:toggle', { target: 'inbox' });
}`,
		},
		{
			title: `Docked rail`,
			html: `<ui-drawer .state.side=\${'start'} .state.docked=\${this.state.wide} .state.open=\${true} .state.heading=\${'Library'} .state.showClose=\${false}>
  <p>A rail beside the page on a wide screen, and a drawer over it on a narrow one.</p>
</ui-drawer>`,
			js: `static state = {
  wide: true,
};`,
		},
	],
	attributes: [
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Overlay boolean. Writing it paints the panel. Public entry is state.open or open()/close()/toggle().`,
			trigger: true,
		},
		{
			name: `opener`,
			type: `Element`,
			default: `null`,
			description: `An element whose press toggles the drawer, held by reference. Under the grow entrance the drawer grows out of it. A native button opener carries aria-haspopup dialog and aria-expanded. A ui-button or ui-icon-button opener takes the same through its hasPopup and expanded keys.`,
		},
		{
			name: `hotkey`,
			type: `string`,
			default: `''`,
			description: `A document key that toggles the drawer, as a combo such as mod+b. '' is none. A bare key stays with a field the reader types in.`,
		},
		{
			name: `swipeToOpen`,
			type: `boolean`,
			default: `false`,
			description: `A thin strip at the screen edge on the drawer's side drags the closed drawer open. It is drawn only while the drawer is closed. The strip is fixed to the screen outside the top layer, so an ancestor with a transform (an identity one an animation leaves included), a filter, a backdrop-filter, a perspective, layout or paint containment, or a will-change naming one of them holds it to that ancestor's edge instead. Mount a swiping drawer outside such an ancestor.`,
		},
		{
			name: `sharedDrag`,
			type: `boolean`,
			default: `false`,
			description: `The panel's drag goes on the document bus as drawer:dragstart, drawer:drag and drawer:dragend, and a drag another element publishes there moves the panel.`,
		},
		{
			name: `handle`,
			type: `string`,
			default: `'none'`,
			values: [
				`inner`,
				`outer`,
				`none`,
			],
			description: `A grab bar on the panel: inner (the edge facing the page), outer (the screen's edge) or none. Anything else is none. The panel keeps its room.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'end'`,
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
			description: `Logical edge: start | end | block-start | block-end. Aliases: left→start, right→end, top→block-start, bottom→block-end.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The head's title. The dialog name defaults to it.`,
			sample: `Filters`,
		},
		{
			name: `headAlign`,
			type: `string`,
			default: `'center'`,
			values: [
				`center`,
				`start`,
				`end`,
			],
			description: `Where the heading sits: center, start on the body's text edge, or end. Anything else is center. The head's align: at the start the heading follows header-start's content, and at the center and the end it leads its region's.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The dialog name is the painted heading. An empty heading leaves it unnamed. aria.label overrides it.`,
		},
		{
			name: `showClose`,
			type: `boolean`,
			default: `true`,
			description: `Trailing close control.`,
		},
		{
			name: `modal`,
			type: `boolean`,
			default: `true`,
			description: `Show the dim layer.`,
		},
		{
			name: `backdrop`,
			type: `string`,
			default: `'dim'`,
			values: [`dim`, `clear`],
			description: `The scrim behind a modal drawer: dim (or true) shades the page, and clear (or false) draws nothing and still takes the press that closes the drawer. true and false read as dim and clear. Anything else is dim.`,
		},
		{
			name: `dismissable`,
			type: `boolean`,
			default: `true`,
			description: `Outside click closes.`,
		},
		{
			name: `dragToClose`,
			type: `boolean`,
			default: `true`,
			description: `dragSnap dismiss, on by default. The spec passes cancelReverts, so a pointercancel settles where the drag started. The page variant writes inline --page-closed on the panel, 0 open through 1 closed, and settles by clearing that property and is-dragging, then open() or close(). A drag let go before a third of the way, without a flick, springs the page open. Other variants follow the side axis.`,
		},
		{
			name: `blockScroll`,
			type: `boolean`,
			default: `false`,
			description: `Lock background page scroll while open.`,
		},
		{
			name: `docked`,
			type: `boolean`,
			default: `false`,
			description: `A rail fixed to its edge of the screen, outside the top layer. As with the swipe strip, an ancestor that holds fixed boxes (a transform, filter, backdrop-filter, perspective, layout or paint containment, or a will-change naming one) holds the rail to its own edge instead, so mount a docked drawer outside such an ancestor. It has no scrim, no focus trap and no Escape, and a press outside leaves it open, while open() and close() still work. The host carries data-docked and publishes the room the rail takes as data-docked-size in px, which ui-app-layout reads into its rail. Switching between docked and floating moves an open drawer without rebuilding its content.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'panel'`,
			values: [
				`panel`,
				`floor`,
				`page`,
				`plain`,
			],
			description: `panel (the frosted glass fill) | floor (chrome + cards paint themselves) | page (the viewport, leaving a rail; the default slot is the page) | plain (flush to its wall along the whole side, square, with a rim facing the page).`,
		},
		{
			name: `size`,
			type: `number|string|null`,
			default: `null`,
			description: `How far the panel reaches into the page, written to --drawer-size on the panel. null is the variant's own: 24rem for a panel or a floor, and the sheet less --drawer-page-rail for a page. A number is px, which a resize writes. A string is a CSS length, or a percent of the screen along the side: '100%' is full bleed. The panel's CSS bounds hold it: --drawer-size-min below, and the view less its margin above.`,
		},
		{
			name: `resizable`,
			type: `boolean`,
			default: `false`,
			description: `The panel's inner edge carries a separator that resizes it: a drag, an arrow by 2% of the screen, Shift by 10%, and Home and End to the bounds. Every variant takes it. On a page it runs along the leading edge beside the close tab. A committed resize writes size in px and emits drawer:resize.`,
		},
		{
			name: `sizeRange`,
			type: `object`,
			default: `{ now: 0, min: 0, max: 0 }`,
			description: `Read only. The separator's aria-valuenow, aria-valuemin and aria-valuemax in px: the size the panel shows and the bounds its CSS holds it in. The drawer keeps it while it is open and resizable.`,
		},
		{
			name: `entrance`,
			type: `string`,
			default: `'edge'`,
			values: [
				`edge`,
				`grow`,
				`diagonal`,
				`swing`,
				`tilt`,
				`iris`,
				`rise`,
			],
			description: `How the panel arrives. edge slides in from side, and grow grows out of the element last given to openFrom, sliding from side while there is none; both on every variant. A page also takes diagonal (it travels at angle from the from corner), swing (it hinges at from and turns through angle), tilt (the edge slide, cocked by angle), iris (a circle opens from from) and rise (it comes up from the bottom whatever side says, covers the screen unless size or --drawer-page-rail leaves a rail, travels whole, slows into place with no bounce, and its content follows it up). Another variant given one of those arrives on its edge and keeps the word, so it takes effect once the variant is page. Anything unknown becomes edge.`,
		},
		{
			name: `from`,
			type: `string`,
			default: `'top-end'`,
			values: [
				`top-end`,
				`top-start`,
				`bottom-end`,
				`bottom-start`,
			],
			description: `The corner a page's diagonal, swing and iris come from: top-end, top-start, bottom-end, bottom-start. End and start follow writing direction. Anything else becomes top-end. The page lands on that corner's inline side. Edge and tilt use side instead.`,
		},
		{
			name: `angle`,
			type: `number`,
			default: `45`,
			description: `Degrees. Diagonal is a screen angle and is kept between 15 and 75, because the travel divides by its tangent. Swing is a magnitude from 0 to 80, and the corner picks the turn. Tilt is signed, from -45 to 45. Edge and iris ignore it.`,
		},
		{
			name: `closePlacement`,
			type: `string`,
			default: `'outside'`,
			values: [
				`outside`,
				`edge`,
				`inside`,
			],
			description: `Where a close with no head sits. A page's tab: outside hangs it in the rail, edge sets it across the page's edge, inside holds it in the page. The page keeps a strip along that edge as deep as the part of the tab over it, so its content never runs under the tab. A preset with no head places its disc with the same three words (ui-sidebar). Anything else is outside.`,
		},
		{
			name: `closeAlign`,
			type: `string`,
			default: `'start'`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `Where along a page's leading edge the tab sits: start, center, or end. Anything else is start.`,
		},
		{
			name: `grabPage`,
			type: `string`,
			default: `'touch'`,
			values: [
				`touch`,
				`always`,
				`never`,
			],
			description: `Who may grab a page itself. touch: a touch or a pen on an inline side, while a mouse keeps text selection and grabs the tab. always: every pointer, so a mouse press on the page drags. never: the tab alone. Anything else is touch. The sheet carries it as data-grab-page. A touch or a pen grabs the page on an inline side only, and the scroller keeps only pan-y and pinch-zoom so a touch across the page reaches the drag. On a block side a touch or a pen on the page scrolls, and the tab is the touch handle. Another variant's content keeps its presses whatever this says.`,
		},
		{
			name: `centerContent`,
			type: `boolean`,
			default: `false`,
			description: `The body's content sits in the middle of its height while it fits. Content taller than the body starts at the top and scrolls, and nothing is cut above it: the body centres with safe alignment, which falls back to the start once the content overflows. Across the body the content keeps its own width and place. The sheet carries it as data-center-content.`,
		},
		{
			name: `floorPlan`,
			type: `boolean`,
			default: `false`,
			description: `The page as an open floor plan. The page variant only; another variant ignores it. The sheet carries it as data-floor-plan.`,
		},
		{
			name: `barWidth`,
			type: `'measure' | 'fill' | 'full'`,
			default: `'measure'`,
			description: `How far a floor plan's bar runs. measure is the page's content width (--section-measure, 72rem) inside the page gutter (--section-gutter). fill keeps the gutter and drops the measure. full runs edge to edge, and a full bar sits flush with the top of the screen. Anything else is measure. The sheet carries it as data-bar-width.`,
		},
		{
			name: `contentWidth`,
			type: `'measure' | 'fill' | 'full'`,
			default: `'measure'`,
			description: `How far a floor plan's content runs, in barWidth's words. Anything else is measure. The sheet carries it as data-content-width.`,
		},
		{
			name: `contentComponent`,
			type: `Function | Element | null`,
			default: `null`,
			description: `A WebComponent class or an element, on every variant. The body mounts it ahead of the default slot. A class mounts one kept instance. An undefined class mounts nothing. It counts toward data-has-body. null removes it.`,
		},
	],
	slots: [
		{
			name: `(default)`,
			description: `Body content. Inset by --drawer-body-padding while the slot has content or a contentComponent is mounted (host data-has-body). Set that token to 0 for a full-bleed child.`,
			sample: `<ui-text .state.text=\${'Narrow the list by owner, status and due date.'}></ui-text>`,
		},
		{
			name: `header-start`,
			description: `The head's start region. A start-aligned heading follows its content.`,
		},
		{
			name: `header-center`,
			description: `The head's center region, on the panel's middle line wherever the heading sits.`,
		},
		{
			name: `header-end`,
			description: `The head's end region, inside the close button.`,
		},
		{
			name: `footer`,
			description: `Free content across the foot, such as a composer or a toolbar, on a line of its own under the regions. The foot shows while it or a footer region holds something.`,
		},
		{
			name: `footer-start`,
			description: `The foot's start region.`,
		},
		{
			name: `footer-center`,
			description: `The foot's center region, on the panel's middle line.`,
		},
		{
			name: `footer-end`,
			description: `The foot's end region, against the panel's end edge, for the actions that end the task.`,
		},
	],
	cssVars: [
		{
			name: `--drawer-closed-gap`,
			default: `var(--space-6)`,
			description: `How far past its own size a closed panel travels. A preset that holds the panel off its wall adds that gap here, so the closed panel and its drop clear the screen edge.`,
		},
		{
			name: `--drawer-size`,
			default: `24rem`,
			description: `How far the panel reaches into the page: its width on start and end, its height on block-start and block-end. The size state writes it on the panel. It never shrinks below --drawer-size-min, and the view keeps the panel's inset, --space-4, on both sides of it, so a large value fills the view less those margins. A page runs it along its side, with no margin, and its rail is what it leaves.`,
		},
		{
			name: `--drawer-size-min`,
			default: `16rem`,
			description: `The least the panel reaches, and where a resize stops. A view narrower than that keeps its own margin instead.`,
		},
		{
			name: `--drawer-head-padding-inline`,
			default: `calc(var(--surface-padding-inline) - var(--space-2))`,
			description: `The head's inline inset. The heading keeps --space-2 of its own, so the default puts a start-aligned heading on the body's text edge, and the close button sits that far inside the panel's edge. The head's height is the window bar's, --modal-bar-height.`,
		},
		{
			name: `--drawer-body-padding`,
			default: `var(--surface-padding-block) var(--surface-padding-inline)`,
			description: `Inset of the body while its slot has content. 0 lets a map, a list, or a rules grid bleed to the frame. The floor and page variants set 0.`,
		},
		{
			name: `--drawer-page`,
			default: `var(--background-panel, var(--background-body))`,
			description: `Fill of the page variant. It is the page's own color, so it reads apart from the sheet behind the rail.`,
		},
		{
			name: `--drawer-page-rail`,
			default: `8rem`,
			description: `How much of the page behind stays visible on the far edge while no size is set. With a size, the rail is what the size leaves.`,
		},
		{
			name: `--drawer-page-tab`,
			default: `5rem`,
			description: `The close tab. It hangs off the panel into the rail, and the closed slide clears it.`,
		},
		{
			name: `--drawer-page-room`,
			default: `the part of the tab over the page`,
			description: `The strip a page keeps along its leading edge so its content never runs under the close tab: the tab less what hangs into the rail. That is none for an outside tab in a rail as deep as the tab, half the tab for edge, and the whole tab for inside or where no rail is left. 0 lets the content run under the tab.`,
		},
		{
			name: `--drawer-page-close`,
			default: `var(--cyan, var(--teal))`,
			description: `Fill of the close tab. The mark on it reads the page ground, --background-body, with no disc behind it: the tab is the button's face. Under the pointer the page's own fill opens over the tab and the mark takes this colour.`,
		},
		{
			name: `--section-measure`,
			default: `72rem`,
			description: `The page's content width, which a floor plan reads. measure holds the bar and the content to it, inside the page gutter. The page owns the token. A floor plan falls back to 72rem.`,
		},
		{
			name: `--section-gutter`,
			default: `clamp(1rem, 4vw, 2.5rem)`,
			description: `The page gutter, which a floor plan reads. measure sits inside it, and fill keeps it. The page owns the token. A floor plan falls back to clamp(1rem, 4vw, 2.5rem).`,
		},
		{
			name: `--drawer-edge-size`,
			default: `1.125rem`,
			description: `How far the edge swipe's strip reaches in from the screen edge.`,
		},
		{
			name: `--drawer-handle-size`,
			default: `1.75rem`,
			description: `The grab handle's band along its edge, which the panel keeps clear.`,
		},
		{
			name: `--drawer-handle-width`,
			default: `2.5rem`,
			description: `The handle bar's length.`,
		},
		{
			name: `--drawer-handle-thickness`,
			default: `0.25rem`,
			description: `The handle bar's thickness.`,
		},
		{
			name: `--drawer-handle-color`,
			default: `color-mix(in oklab, var(--text-main) 32%, transparent)`,
			description: `The handle bar's fill.`,
		},
	],
	events: [
		{
			name: `drawer:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `drawer:close`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `drawer:after-close`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `drawer:resize`,
			data: {
				size: `number`,
			},
		},
		{
			name: `drawer:dragstart`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `drawer:drag`,
			data: {
				progress: `number`,
				edge: `number`,
				delta: `number`,
			},
		},
		{
			name: `drawer:dragend`,
			data: {
				open: `boolean`,
			},
		},
	],
	methods: [
		{
			name: `open`,
			description: `Open the drawer and emit drawer:open. It shows the drawer before it returns, so the caller can move focus inside. An open drawer stays as it is.`,
		},
		{
			name: `close`,
			params: [
				{
					name: `reason`,
					type: `string`,
					optional: true,
					description: `Why it closes. escape is refused while dismissable is false, and the call then returns false.`,
				},
			],
			description: `Close the drawer and emit drawer:close. A closed drawer stays as it is.`,
		},
		{
			name: `toggle`,
			description: `Close the drawer when it is open, else open it.`,
		},
		{
			name: `openFrom`,
			params: [
				{
					name: `element`,
					type: `Element`,
					description: `The element to grow from. The close shrinks back into the last box it drew.`,
				},
			],
			returns: `boolean`,
			description: `Open the drawer growing out of an element's box, whatever its entrance. True when this call opened it; false when it was already open.`,
		},
		{
			name: `dismiss`,
			params: [
				{
					name: `reason`,
					type: `string`,
					optional: true,
					description: `Why it closes. escape is refused while dismissable is false, and the call then returns false.`,
				},
			],
			description: `The reader closed the drawer from its chrome: Escape, the scrim, a press outside, or the close button. A preset that settles its closes on a bus sends them there. This calls close.`,
		},
	],
	sections: [
		{
			title: `Sides`,
			body: `There is no \`ui-sheet\` tag. This component has four sides.

- \`end\` — inline
- \`start\` — inline
- \`block-start\` — block
- \`block-end\` — block

Physical names are aliases and coerce to the logical token. Inline edges flip under \`dir="rtl"\`. Public entry: \`host.open()\` / \`state.open = true\`.`,
		},
		{
			title: `Size and resize`,
			body: `\`size\` is how far the panel reaches into the page. The drawer writes it to \`--drawer-size\` on the panel, and every variant reads that one variable: a panel or a floor as its width or its height, and a page as its run along the side, so a page's rail is what the size leaves. A number is px and a string is a CSS length. The bounds stay in CSS, as the panel's min and max size: it never shrinks below \`--drawer-size-min\`, and the view keeps a margin around it.

\`resizable\` puts a separator on the panel's inner edge, the edge that faces the page. Core \`separatorDrag\` and \`separatorKey\` drive it, the gesture ui-splitter and ui-section use: a drag follows the pointer, an arrow steps 2% of the screen, Shift steps 10%, and Home and End go to the bounds. The arrows flip under \`dir="rtl"\`. The separator is named Resize, its \`aria-orientation\` follows the side, and its \`aria-valuenow\`, \`aria-valuemin\` and \`aria-valuemax\` are px, kept in \`sizeRange\`. Drag-to-close never starts on it.

A resize commits once on release, and once per key step: it writes \`size\` in px and emits \`drawer:resize { size }\`. Nothing is saved: the host keeps the size if it wants it and passes it back. At rest the separator draws nothing. Under the pointer, in focus or held, an accent line grows along the edge.`,
		},
		{
			title: `Head and foot`,
			body: `The head is a ui-window-title-bar and the foot a ui-window-footer-bar, the bars a modal wears. On the panel's fill both are clear: no fill, frost or drop of their own, and a hairline toward the body in the drawer's divider (\`--dark-divider\`), which the drawer hands to both bars as \`--window-bar-rule\`. The floor variant's head is a glass card of its own, round at all four corners with its hairline all round, and so is a floor plan's bar. Both take the popup glass that the floor's own pieces paint (\`--popup-glass-bg\`, handed in as \`--window-bar-bg\`) and cast no drop, so the head reads as one frame among its siblings.

The head keeps the window bar's height (\`--modal-bar-height\`). Its inline inset, \`--drawer-head-padding-inline\`, is the surface padding less the --space-2 the heading keeps of its own, so a start-aligned heading sits on the body's text edge. header-start, header-center and header-end fill its three regions, and headAlign places the heading. The head's close runs \`dismiss()\`, and the bar's own close event stays inside the drawer.

The foot takes the surface role padding (\`--surface-padding-block\` and \`--surface-padding-inline\`). footer-start, footer-center and footer-end fill its regions, whose center sits on the panel's middle line, and footer is free content on a line of its own under them. The foot shows while any of the four holds something. The floor's and a floor plan's foot have no room or hairline of their own, and a page's foot no hairline.

The body takes the same role pair while its slot has content or a contentComponent is mounted (host data-has-body), through \`--drawer-body-padding\`. Set that token to 0 for a full-bleed child. The floor variant sets 0, because the panel padding is the grab gutter and the slotted cards pad themselves.`,
		},
		{
			title: `Plain`,
			body: `variant plain is a sheet flush to its wall along the whole side: square, the panel fill, a rim on the edge that faces the page and the drop under it, and a body that scrolls. ui-morph-drawer wears it.`,
		},
		{
			title: `Page`,
			body: `variant page covers the viewport and leaves a rail of the page behind on the far edge: \`--drawer-page-rail\`, or what \`size\` leaves. The default slot is the document. A page that is not a floor plan draws no head, and the body scrolls inside the panel with no padding of its own. \`showClose\` hangs a close tab of \`--drawer-page-tab\` into the rail, filled with \`--drawer-page-close\`. Where the tab sits over the page (closePlacement edge or inside, or a rail narrower than the tab), the page keeps a strip along its leading edge as deep as the part of the tab over it, \`--drawer-page-room\`, so the content never runs under it. The tab is a ui-close-button with hover iris, stroke 3 and square ends. Its iris inverts the tab as it inverts a filled button: the page's fill (\`--drawer-page\`) opens over it and the mark takes the tab's colour, so under the pointer the tab reads as a tab of the page. Hover and press paint no inset shadow on it. The panel comes forward on a slow spring, the way a floor tile arrives, and leaves on the shorter ease-in. \`blockScroll\` locks the page behind it. ui-page-slide is the page preset: this variant, with blockScroll on.`,
		},
		{
			title: `Floor plan`,
			body: `\`floorPlan\` opens a page as an open floor plan. The page paints no fill, rail, drop or tab. The head is a glass bar. The bar and the content float over the dimmed, blurred backdrop, and the content brings its own fill. A press on the open floor closes a dismissable page, as Escape and a drag on the bar do. The panel takes no hits, so that press reaches the backdrop, while the bar, the body and the foot take their own.

\`barWidth\` and \`contentWidth\` say how far the bar and the content run. measure is the page's content width (\`--section-measure\`, 72rem) inside the page gutter (\`--section-gutter\`). fill keeps the gutter and drops the measure. full runs edge to edge, and a full bar sits flush with the top of the screen: square, ruled only along its foot, and taller by the notch, which it keeps clear. The floor centres on the screen: it reads those two properties, never a layout's side insets. Anything else written to either width becomes measure. Another variant ignores \`floorPlan\`.`,
		},
		{
			title: `Entrances`,
			body: `\`entrance\` is how the panel arrives. Every variant takes \`edge\`. The others are the page's alone: another variant given one arrives on its edge and keeps the word. The entrance is motion only. Every one lands on a side's page: the rail, the shadow and the hanging tab of that side. A corner entrance (diagonal, swing, iris) lands on its corner's inline side.

- \`edge\` — slides in from \`side\`. A page leaves its rail behind, and the close tab hangs in it.
- \`diagonal\` — travels at \`angle\` from the \`from\` corner and lands on that corner's inline side. 45 from top-end comes down from the top end toward the bottom start. The angle is on screen, so a wide page moves farther along the long axis.
- \`swing\` — hinges at \`from\` and turns through \`angle\` onto the page, landing on that corner's inline side. 45 from the top end drops in from above that corner.
- \`tilt\` — the edge page, cocked by \`angle\`, straightening as it lands. The rail and the hanging tab stay.
- \`iris\` — a circle opens from \`from\` until the page is covered. The page still lands on that corner's inline side, so the rail and the tab stay, and the open circle reaches past the tab.
- \`rise\` — comes up from the bottom and lands as a block-end page, whatever \`side\` says. It covers the screen unless \`size\` or \`--drawer-page-rail\` leaves a rail, so the tab sits inside the page, which keeps a strip along its top for it. The page travels whole, with no fade and no shrink, and slows into place on the ease-out: on the spring a full-height page would pass the top. Once it is nearly there, its content follows it up from 2rem lower. The close falls away on the ease-in.

A drag carries the page back along the path it came in on: diagonal, swing and tilt follow the grabbed point, an iris opens out from its corner, and edge and rise follow the side axis. A drag let go before a third of the way, without a flick, springs the page open.

The close tab and its mark are one control, and the tab stays a square. \`closePlacement\` is outside (in the rail), edge (across the page's edge), or inside (in the page). \`closeAlign\` is start, center, or end along the leading edge. The tab never reaches past the rail, so a page with no rail holds it inside. \`grabPage\` says who may grab the page itself: touch (a touch or a pen on an inline side; a mouse keeps text selection and grabs the tab), always (every pointer), or never (the tab alone). While the page is a touch handle, a long press on it does not select its text. never keeps that selection.`,
		},
		{
			title: `Grow out of an element`,
			body: `\`openFrom(element)\` opens the drawer growing out of the element's box, whatever its entrance and on every variant, so a tile can open into a whole page. It returns true when that call opened the drawer and false when the drawer was already open. The close shrinks the panel back into the last box the element drew, a box the drawer keeps even after the element has left the layout, such as a launcher row that closed on the press.

The \`grow\` entrance grows every open out of the element last given to \`openFrom\`, so a plain \`open()\` grows too. With no element it slides from \`side\`. An edge drawer keeps the element only for the close of the open it grew.

The growth runs on the core grow engine (\`growFrom\`, \`shrinkInto\`), the one MorphSurface runs on: 420ms out and 300ms back, on its spring, and a short fade under reduced motion. The open lets go of the panel once it lands. From a grown open until its close or a drag, the host carries \`data-grow\`, which holds the panel at its open box, so no slide, scale or fade of the variant's own runs under it. An open during the shrink cancels it and grows again in the same flush, so nothing paints between them. A drag owns the panel from press to release: a release that closes finishes the slide it is making, and a release that springs open leaves the next close to shrink. The close button, Escape, the scrim and \`close()\` shrink it.

As a drawer grows, its head, its body and its foot rise in from its own edge over the morph, one step apart, which hides the content stretching while the shape is mid-morph. The rise is the core content rise (core/dom/content-rise.css), the one MorphSurface runs on: the drawer starts each part toward its side, and the step, \`--content-rise-step\`, is a fifth of the base duration, so reduced motion collapses the rise with the morph. Only a grow rises: a sheet that slides in carries its content with it.`,
		},
		{
			title: `Ways to open it`,
			body: `Besides \`open()\`, \`close()\`, \`toggle()\` and \`openFrom(element)\`, a drawer opens from five triggers, and any drawer can use any of them.

- \`opener\` is an element the page hands the drawer, held by reference. A press on it toggles the drawer, and under the \`grow\` entrance the drawer grows out of it. A native button opener carries \`aria-haspopup="dialog"\` and an \`aria-expanded\` kept in step, and loses both once it is replaced or cleared, or the drawer leaves the page. The close hands focus back to the opener when nothing else held it. A press on the opener of an open drawer with no scrim closes it once: it is the opener's press, not a press outside.
- The toggle message \`drawer:toggle { target, open }\` on the document bus. A plain drawer answers only a message whose \`target\` is its \`id\`. \`open\` true or false sets the drawer, and without it the message toggles. A preset renames the message with \`static toggleEvent\` and picks whom it names with \`static toggleTarget\`: \`required\` (a target equal to the id), \`optional\` (every drawer when there is no target) or \`none\` (every drawer, whatever the target).
- \`hotkey\` is a document key that toggles the drawer, on core's hotkeys. A bare key stays with a focused input, textarea, select or editable text, so typing never toggles the drawer. A combo with ctrl, alt or meta is a shortcut and runs in a field too, except the chords the field edits its own text with.
- \`swipeToOpen\` draws a thin strip, \`--drawer-edge-size\` wide, at the screen edge on the drawer's side, outside the sheet and on the dock layer. A drag on it shows the sheet and brings the panel in from its closed pose with the pointer. Let go past a third of the way, or with a flick, it opens, and the open does not grow: the drag already put the panel where it lands. Let go early, it springs back and the sheet hides again. The strip is drawn only while the drawer is closed.
- \`sharedDrag\` lets another element pull the drawer: the next section.`,
		},
		{
			title: `Shared drag`,
			body: `With \`sharedDrag\` on, the drawer's own drag, from its panel, its handle or its edge strip, goes on the document bus: \`drawer:dragstart { open }\` as it starts, \`drawer:drag { progress, edge, delta }\` as it moves, and \`drawer:dragend { open }\` as it settles. \`progress\` is how open the drawer is, 1 at rest open and 0 closed. \`edge\` is the viewport px of the panel's inner edge, the one facing the page, and \`delta\` is the pointer's travel along the drag's axis, so a top bar can ride that edge down the screen as the drawer moves.

A drag another element publishes on the same messages moves the panel. On \`dragstart\` the drawer shows its sheet, and on each \`drag\` its inner edge sits on \`edge\`. The follow ends on \`dragend\`, or on a toggle message for this drawer, and the panel snaps from where the pull left it to the state the source settled on. A pull let go early springs back and hides the sheet again. A drawer never follows its own messages. A preset renames the messages with \`static dragEvents\`, and the key the edge rides under with \`static dragEdgeKey\`.`,
		},
		{
			title: `Presets`,
			body: `A preset is a subclass that sets the drawer's defaults and keeps its own contract: ui-page-slide is the page, ui-pulldown the full-screen top sheet, ui-sidebar the rail with its own width ladder, and ui-morph-drawer a trigger plus a plain drawer that grows out of the trigger. It renames the toggle message (\`static toggleEvent\`, and whom it names with \`static toggleTarget\`), the shared drag's messages (\`static dragEvents\`) and the key a drag message carries the inner edge under (\`static dragEdgeKey\`, \`edge\` by default). \`static dragRefused\` is a selector for the presses that keep their own gesture and never start the panel's drag: controls, links and fields by default, and the sidebar lets its rail's links start a swipe.

\`bodyLead()\` returns what a preset draws at the top of the body, above the default slot: nothing on a plain drawer, the nav rail on the sidebar. A drawer with no head that is no page wears its close as a disc (\`.drawer-close\`, ref \`close\`, part \`close\`) in the panel's top corner on its wall, built the first time it shows, and named by \`closeLabel\`.

Every close from the drawer's chrome runs through \`dismiss(reason)\`: Escape (reason \`'escape'\`), the scrim, a press outside and the close button. It defaults to \`close(reason)\`, and a preset that settles its closes on a bus overrides it to send them there. \`hideHead()\` says whether the head is drawn: a page draws none, a floor plan wears the head as its bar, and a preset with no head of its own returns true.`,
		},
		{
			title: `Drag`,
			body: `Drag-to-dismiss is on by default. \`dragSpec()\` is the spec the gesture binds, and it passes \`cancelReverts\`, so a pointercancel after a real drag settles where the drag started. The browser took the gesture, a scroll that began as a drag. A blur and a pointerup still judge. \`dragsFromContent(domEvent)\` is false outside a page, so slotted content keeps its presses, and a page follows \`grabPage\`. \`sheetSide()\` is the side the sheet lays the panel, the rail and the tab out from: \`side\`, or a corner entrance's inline side. \`readClosedPose()\` reads the closed transform shift and the rotate turn off the sheet, which stays the only place the path is written. A page entrance's drag sets \`travel\` on the spec: \`pathTravel(session)\` reads the grabbed point's path, sampled from that pose.

\`isDragSurface\` judges the composed path. The page tab is a drag handle, and a tap on it still closes. A press on a button, a link, an input, a textarea, a select, a label, a summary, or an element with role switch, checkbox, radio, tab, option, menuitem, slider or separator, or on editable text, or on \`[draggable="true"]\`, stays with that element. A path through the mounted contentComponent, or through one of this component's own slots, drags only where \`dragsFromContent\` allows. The panel's own chrome drags. A path that never reaches the panel does not.

The page variant's drag writes the panel's inline \`--page-closed\` and settles by clearing it and \`is-dragging\`, then \`open()\` or \`close()\`.

\`handle\` draws a grab bar on the panel's inner edge, facing the page, or its outer edge, against the screen's, and the panel keeps \`--drawer-handle-size\` clear on that edge. A press on it takes the panel's drag, as the panel's own chrome does. The bar is \`--drawer-handle-width\` long and \`--drawer-handle-thickness\` thick in \`--drawer-handle-color\`: across a block side's panel and along an inline side's. Drag-to-close, the handle, the edge swipe and the shared drag are one dragSnap engine and one set of callbacks.`,
		},
		{
			title: `Focus and scroll`,
			body: `FocusTrap member via OverlayController (\`trap: true\`). \`open()\` shows the sheet and frees the panel before it returns, so a caller can move focus to a field in it at once; the trap arms after and leaves focus that is already inside. The close hands focus back to what held it as the drawer opened. A drawer that grew out of an element hands it to that element when nothing held focus, such as the page body after a press in a browser that does not focus a clicked button. \`blockScroll\` member locks page scroll while open.`,
		},
		{
			title: `Top layer`,
			body: `The sheet carries \`popover-box\` only while it floats, with \`popover="manual"\`. A docked rail drops the class, so the edge insets a preset or a layout hands the rail still land: \`popover-box\` sets inset 0, which would beat them. The sheet is shown before \`data-open\` paints, and hidden only after the panel transitions settle. A close with nothing animating settles at once. The host is \`display: contents\`: the sheet is the only box. Paint order is show order: a sheet opened while a toast is showing paints above that toast, and a new toast re-promotes above an open sheet.`,
		},
		{
			title: `Docked`,
			body: `\`docked\` makes the drawer a rail fixed to its edge of the screen, outside the top layer, as ui-sidebar's docked rail is. The sheet is no popover: it stays a fixed box over the viewport that takes no hits, under the dock (\`--z-index-dock\` less 10), and the open panel takes the presses, so the page beside it keeps its own. There is no scrim, no focus trap, no Escape and no scroll lock, and a press outside leaves the rail open. \`open()\`, \`close()\`, the toggle message, the hotkey, the opener and the panel's own drag still open and close it. The panel is an \`aside\` with no dialog role.

The page makes room for the rail itself. While docked, the host carries \`data-docked\` and \`data-docked-size\`: the room the rail takes from its wall in whole px, the panel along its axis and the inset that holds it off the wall. A watch on the panel's size keeps it current, so a resized rail tells the page its new width. ui-app-layout copies it into its rail, as it copies a sidebar's fit. A rail not laid out yet, and a floating drawer, publish none.

Switching between docked and floating keeps the one slotted content. Going docked, an open sheet leaves the top layer and its layer lets go without moving focus. Floating again, it comes back into the top layer open.`,
		},
		{
			title: `Content`,
			body: `The panel is the frame. Its body pads the content once. --drawer-body-padding: 0 is the bleed. A ui-section anywhere in it is a column. It paints nothing, pads nothing, and fills the body, wherever the drawer sits. The page variant's slot is the page. Its body adds no padding, and a ui-section there is a page band with the gutter and the measure, wherever the drawer sits. Never use a ui-surface around the content.`,
		},
	],
	related: [
		`ui-window-title-bar`,
		`ui-window-footer-bar`,
		`ui-modal`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1a607cb9627d0605da9e9c59463e15e7628d068f16d5f6898cc3603b66d17afc`,
			'index.css': `87864fdb24314f5d3f7b46738a3e598405152bc7293731fba350e6659bbdf58a`,
			'index.js': `eafe730e36f1189c17761a95e1953ee3b2d52c21705db13639d9f1ebc4d1ba1e`,
			'manifest.js': `01f8792dafc689e44fa6b7215f8067fc6d17551865d268571b3dad4cff8340c8`,
		},
	},
};
export default manifest;
