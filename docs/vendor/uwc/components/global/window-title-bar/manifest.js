/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `window-title-bar`,
	tag: `ui-window-title-bar`,
	className: `UIWindowTitleBar`,
	dirName: `window-title-bar`,
	version: `1.12.0`,
	description: `The head of a dialog or window: a heading and the window controls on one bar, with start, center and end regions for your own content. The controls sit on one side and keep their width. The heading aligns start, center or end, and the heading slot takes a heading of the owner's own in its place. wrap lets a long heading read whole, and the bar grows from its one-line height. Fullscreen, minimize, maximize and close are built only while their flags are on, and size sm draws them compact, for a panel's band. A minimized bar is the window's chip, with only the heading and the controls. movable makes the bar the window's move handle.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-window-title-bar .state.heading=\${'Atlas'} .state.showClose=\${true}
  @window-title-bar:close=\${this.handleClose}></ui-window-title-bar>`,
			js: ``,
		},
		{
			title: `A wrapping heading`,
			html: `<ui-window-title-bar
  .state.heading=\${'Delete the wallet and every key it holds?'}
  .state.wrap=\${true}
  .state.showClose=\${true}></ui-window-title-bar>`,
			js: ``,
		},
		{
			title: `A centred title`,
			html: `<ui-window-title-bar
  .state.heading=\${'Atlas'}
  .state.align=\${'center'}
  .state.side=\${'end'}
  .state.showClose=\${true}></ui-window-title-bar>`,
			js: ``,
		},
		{
			title: `Regions`,
			html: `<ui-window-title-bar .state.heading=\${'Draft'} .state.align=\${'start'} .state.showClose=\${true}>
  <ui-icon-button slot="start" .state.icon=\${'arrow-left'} .state.tooltip=\${'Back'}></ui-icon-button>
  <ui-toggle-group slot="center" .state.size=\${'sm'}
    .state.value=\${this.state.view} .state.items=\${this.state.views}
    @toggle-group:change=\${this.handleView}></ui-toggle-group>
  <ui-icon-button slot="end" .state.icon=\${'share'} .state.tooltip=\${'Share'}></ui-icon-button>
</ui-window-title-bar>`,
			js: `static state = {
  view: 'edit',
  views: [
    { value: 'edit', label: 'Edit' },
    { value: 'preview', label: 'Preview' },
  ],
};
handleView(domEvent) {
  this.state.view = domEvent.detail.data.value;
}`,
		},
		{
			title: `Start cell`,
			html: `<ui-window-title-bar .state.heading=\${'Atlas worker'} .state.align=\${'start'}
  .state.showMaximize=\${true} .state.showClose=\${true}>
  <ui-status-cell slot="cell" .state.value=\${'Running'} .state.tone=\${'success'}
    .state.variant=\${'fill'} .state.icon=\${'activity'}></ui-status-cell>
  <ui-icon-button slot="end" .state.icon=\${'square-arrow-out-up-right'} .state.tooltip=\${'Open session'}></ui-icon-button>
</ui-window-title-bar>`,
			js: ``,
		},
		{
			title: `Heading alignment`,
			html: `<ui-window-title-bar .state.heading=\${'Start'} .state.align=\${'start'} .state.showClose=\${true}></ui-window-title-bar>
<ui-window-title-bar .state.heading=\${'Center'} .state.align=\${'center'} .state.showClose=\${true}></ui-window-title-bar>
<ui-window-title-bar .state.heading=\${'End'} .state.align=\${'end'} .state.side=\${'start'}
  .state.showClose=\${true}></ui-window-title-bar>`,
			js: ``,
		},
		{
			title: `Close at the start`,
			html: `<!-- align is empty, so the heading sits opposite the controls -->
<ui-window-title-bar .state.heading=\${'Inspector'} .state.side=\${'start'}
  .state.showClose=\${true}></ui-window-title-bar>`,
			js: ``,
		},
		{
			title: `Window controls`,
			html: `<ui-window-title-bar .state.heading=\${'Atlas'}
  .state.showFullscreen=\${true} .state.showMinimize=\${true}
  .state.showMaximize=\${true} .state.showClose=\${true}
  .state.fullscreen=\${this.state.window.fullscreen}
  .state.minimized=\${this.state.window.minimized}
  .state.maximized=\${this.state.window.maximized}
  @window-title-bar:fullscreen=\${this.handleWindow}
  @window-title-bar:minimize=\${this.handleWindow}
  @window-title-bar:maximize=\${this.handleWindow}
  @window-title-bar:close=\${this.handleClose}></ui-window-title-bar>`,
			js: `static state = {
  window: { fullscreen: false, minimized: false, maximized: false },
};
// A press only asks: the owner changes its window and writes back what the controls show.
handleWindow(domEvent) {
  this.state.window = { ...this.state.window, ...domEvent.detail.data };
}`,
		},
		{
			title: `Glass and clear`,
			html: `<!-- glass, the default: a frosted bar that content can scroll under -->
<ui-window-title-bar .state.heading=\${'Glass'} .state.showClose=\${true}></ui-window-title-bar>
<!-- clear: no fill or frost of its own, so the bar sits on its frame's fill -->
<ui-window-title-bar .state.heading=\${'Clear'} .state.style=\${'clear'}
  .state.showClose=\${true}></ui-window-title-bar>`,
			js: ``,
		},
		{
			title: `Move handle`,
			html: `<ui-window-title-bar .state.heading=\${'Atlas'} .state.showClose=\${true}
  .state.movable=\${true}
  .state.moveHint=\${'Arrow keys move the window. Hold Shift to move it further.'}
  @window-title-bar:move-key=\${this.handleMoveKey}></ui-window-title-bar>`,
			js: `static state = {
  lastKey: '',
};
// The bar reports a key. The owner moves its window, and claims the keys it moves by.
handleMoveKey(domEvent) {
  const { key, shiftKey } = domEvent.detail.data;
  if (key.startsWith('Arrow')) {
    domEvent.preventDefault();
  }
  this.state.lastKey = shiftKey ? \`Shift+\${key}\` : key;
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The title. Empty hides it.`,
			sample: `Settings`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'end'`,
			description: `Which edge holds the controls. start or end. Anything else is end.`,
			values: [`end`, `start`],
		},
		{
			name: `align`,
			type: `string`,
			default: `''`,
			description: `start, center or end place the heading. Empty follows place: center stays center, and otherwise the heading sits opposite the controls. Any other word follows place the same way. Reflects data-align on the host with the resolved value.`,
			values: [
				``,
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `place`,
			type: `string`,
			default: `'opposite'`,
			description: `The older word for align, read while align is empty. center puts the heading in the middle. opposite puts it on the other side from the controls. Anything else is opposite.`,
			values: [`opposite`, `center`],
		},
		{
			name: `cap`,
			type: `string`,
			default: `'start'`,
			description: `start rounds the block-start corners, the top of a window. end rounds the block-end corners. both rounds all four, with the hairline all round. square leaves the corners square. Empty is start. Any other word is square. Reflects data-end-cap on the host, and square sets none.`,
			values: [
				`start`,
				`end`,
				`both`,
				`square`,
			],
		},
		{
			name: `wrap`,
			type: `boolean`,
			default: `false`,
			description: `The heading wraps, balanced, and a long word breaks, and the bar grows from its one-line height. Off, a long heading is cut. Reflects data-heading-wrap on the host, and drops it when wrap is off. data-wrap belongs to the layout vocabulary and is not this flag.`,
		},
		{
			name: `style`,
			type: `string`,
			default: `'glass'`,
			description: `glass frosts the bar, so content can scroll under it: the window bar fill, the frost and a drop. clear paints no fill, frost or drop of its own, so the bar sits on its frame's fill; the hairline under it stays, and the corner still clips a start cell. Anything else is glass. Reflects data-style on the host. Always write .state.style: a bare .style= is the inline style.`,
			values: [`glass`, `clear`],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `md is a dialog's head. sm is the compact controls of a panel's band: fullscreen, minimize and maximize on the xs face and close on its sm disc. md grows each control to a full touch target on a narrow screen; sm keeps its size there, so the band does not grow. Anything else is md. Reflects data-size on the host.`,
			values: [`md`, `sm`],
		},
		{
			name: `showFullscreen`,
			type: `boolean`,
			default: `false`,
			description: `Draws the fullscreen control. Only true shows it. The control is built the first time this turns on, and is out of the bar while it is off.`,
		},
		{
			name: `showMinimize`,
			type: `boolean`,
			default: `false`,
			description: `Draws the minimize control. Only true shows it. The control is built the first time this turns on, and is out of the bar while it is off.`,
		},
		{
			name: `showMaximize`,
			type: `boolean`,
			default: `false`,
			description: `Draws the maximize control. Only true shows it. The control is built the first time this turns on, and is out of the bar while it is off.`,
		},
		{
			name: `showClose`,
			type: `boolean`,
			default: `false`,
			description: `Draws the close control. Only true shows it. The control is built the first time this turns on, and is out of the bar while it is off.`,
		},
		{
			name: `fullscreen`,
			type: `boolean`,
			default: `false`,
			description: `What the fullscreen control shows. The owner writes it.`,
		},
		{
			name: `minimized`,
			type: `boolean`,
			default: `false`,
			description: `What the minimize control shows, and the bar's look while the window is minimized. The tooltip reads Restore while this is true. A minimized bar is the window's chip: the start, center and end slots step out, the host drops data-has-center, and the heading and the controls stay. The owner writes it.`,
		},
		{
			name: `maximized`,
			type: `boolean`,
			default: `false`,
			description: `What the maximize control shows. The owner writes it.`,
		},
		{
			name: `closeLabel`,
			type: `string`,
			default: `'Close'`,
			description: `The close control's accessible name.`,
		},
		{
			name: `closeIcon`,
			type: `string`,
			default: `'x'`,
			description: `The close control's icon.`,
		},
		{
			name: `movable`,
			type: `boolean`,
			default: `false`,
			description: `The bar is the window's move handle: the move cursor, no page pan under a finger, and a visually hidden handle after the controls whose keys the bar reports as window-title-bar:move-key, and whose press with no pointer count (Space, Enter or an assistive press) as window-title-bar:grab. The handle is built the first time this turns on. The owner moves the window. Reflects data-movable on the host.`,
		},
		{
			name: `moveLabel`,
			type: `string`,
			default: `'Move window'`,
			description: `The move handle's accessible name.`,
		},
		{
			name: `moveHint`,
			type: `string`,
			default: `''`,
			description: `How the handle's keys move the window, read as its description. The owner moves it, so the owner writes it. Empty gives the handle no description.`,
		},
		{
			name: `showNavigation`,
			type: `boolean`,
			default: `false`,
			description: `Draws Back and Forward through the app's history. Both stay drawn, and a button with no step that way is disabled. Only true shows them.`,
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
			name: `default`,
			description: `The owner's own controls, beside the built-in ones. At the end they come before fullscreen, minimize, maximize and close, and after Back and Forward. At the start they follow the built-in window controls (order 5) and come before Back and Forward. Close stays outermost on either side. The group keeps its width when the heading shares the region.`,
		},
		{
			name: `start`,
			description: `Content in the start region. It leads from the heading's text edge, so the bar's start edge is one line whether the heading or this content leads. The controls lead it when side is start. A heading aligned start follows this content.`,
		},
		{
			name: `center`,
			description: `Content in the center region. A heading aligned center leads this content. The bar balances its two sides so this content sits in the middle. Reflects data-has-center on the host while the slot has content and the bar is not minimized, and drops it otherwise. A forwarded slot with nothing assigned does not count.`,
		},
		{
			name: `end`,
			description: `Content in the end region. A heading aligned end leads this content. The controls follow it when side is end.`,
		},
		{
			name: `heading`,
			description: `A heading of the owner's own, such as an icon, a title and a subtitle, in the place of the heading text. It sits where align puts the heading and gives way like it, and the bar adds no face, inset or clip to it: the owner styles it, and it inherits the host's type. The heading shows while there is heading text or this slot holds content. An owner that names a section by it keeps the heading element in its own tree (ui-panel).`,
		},
		{
			name: `cell`,
			description: `A cell that fills the bar's height from its start edge, such as a ui-status-cell. It is outermost at the start, ahead of the controls on either side. The host carries data-has-cell while the slot is filled, and drops it when the slot is empty. The cell takes back the bar's start padding, so it sits flush with the start edge in either direction. A status cell's start edge is turned off.`,
		},
	],
	cssVars: [
		{
			name: `--window-title-bar-radius`,
			default: `var(--radius-lg, 0.75rem)`,
			description: `The rounded cap.`,
		},
		{
			name: `--window-title-bar-padding-inline`,
			default: `var(--space-3)`,
			description: `The bar's inline inset, round its regions. A cell takes it back at the start. An owner sets it to keep its body's text edge: ui-drawer uses its surface padding less the --space-2 a start-aligned heading keeps of its own.`,
		},
		{
			name: `--window-title-bar-gap`,
			default: `var(--space-1)`,
			description: `The gap between the items of each region and between the controls. ui-panel hands its header's --space-3.`,
		},
		{
			name: `--window-title-bar-control-color`,
			default: `var(--text-muted)`,
			description: `The ink of fullscreen, minimize and maximize at rest; a hover takes the main text colour. ui-panel hands currentColor, so its maximize takes the header's ink.`,
		},
		{
			name: `--window-bar-rule`,
			default: `color-mix(in oklab, var(--popup-border, var(--teal)) 26%, transparent)`,
			description: `The hairline. A glass bar's fill and drop part it from the content, so the theme's rule is faint. An owner whose bar sits clear on its fill hands in its own divider (ui-drawer).`,
		},
		{
			name: `--panel-header-font-family`,
			default: `var(--font-display, inherit)`,
			description: `The heading's face, with --panel-header-font-size, --panel-header-letter-spacing, --panel-header-text-transform and --panel-header-color: the panel header family, so an owner's typeface reaches its head (ui-morph-drawer's mono).`,
		},
	],
	events: [
		{
			name: `window-title-bar:fullscreen`,
			data: {
				fullscreen: `boolean`,
			},
		},
		{
			name: `window-title-bar:minimize`,
			data: {
				minimized: `boolean`,
			},
		},
		{
			name: `window-title-bar:maximize`,
			data: {
				maximized: `boolean`,
			},
		},
		{
			name: `window-title-bar:close`,
		},
		{
			name: `window-title-bar:move-key`,
			data: {
				key: `string`,
				shiftKey: `boolean`,
			},
		},
		{
			name: `window-title-bar:grab`,
		},
	],
	methods: [
		{
			name: `focusControl`,
			params: [
				{
					name: `options`,
					type: `FocusOptions`,
					optional: true,
					description: `Passed to the control's focus().`,
				},
			],
			returns: `boolean`,
			description: `Focus the outermost control that shows: close, else maximize, minimize, then fullscreen. False when none shows.`,
		},
		{
			name: `focusMoveHandle`,
			returns: `boolean`,
			description: `Focus the move handle without a ring, so the keys move the window straight after a press. An owner whose own press claims the pointer, and so focuses nothing, calls it (ui-panel). False while the bar is not movable.`,
		},
	],
	sections: [
		{
			title: `Regions`,
			body: `The start, center and end slots are the bar's three regions. The controls sit on the side named by side, and they keep their width. The heading sits in the region the resolved align names (data-align on the host): after that region's own content at the start, and ahead of it at the center and the end. Content in the center balances the two sides, so it sits in the middle of the bar wherever the heading is, and the host carries data-has-center while that slot has content. The start region's own content leads from the heading's text edge (the heading's own inset, --space-2 past the bar's padding) while the controls sit at the end, and the host carries data-has-start while that slot has content. A forwarded slot with nothing assigned does not count. Header actions, such as Open, go in the region on the controls' side, where they sit between the heading and the controls. The tree puts the end region's content before the controls and the start region's after them, so on either side the tab order follows the drawn order. While minimized is true the three regions' content steps out, so the minimized chip holds the heading and the controls. The cell slot is a cell that fills the bar's height from its start edge, outermost ahead of the controls, and the host carries data-has-cell while it is filled. The heading slot puts a heading of the owner's own in the heading's place: it gives way like the heading text, and takes none of its face, inset or cut.`,
		},
		{
			title: `Window controls`,
			body: `Fullscreen, minimize, maximize and close are drawn only while their flags are on. Each is built the first time its flag turns on, so a bar with none builds none, and it is out of the bar while its flag is off. The controls group shows while it holds a control, a flag's or the owner's own; empty, it is hidden, so it adds no gap beside the region's content. The move handle sits beside the group, in its region. size md draws them on the strip's 1.875rem hit and the md close, and grows each to a full touch target on a narrow screen; size sm draws the xs face and the sm close at every width, for a panel's band. Side end orders them 1, 2, 3, 4. Side start orders close 1, minimize 2, maximize 3, fullscreen 4, so close stays outermost. The default slot is the owner's own controls: before the built-ins at the end, and after them at the start, where the sheet gives slotted content order 5. A press emits window-title-bar:fullscreen, window-title-bar:minimize, window-title-bar:maximize or window-title-bar:close, and stops the control's own event. fullscreen, minimized and maximized are what the controls show; the owner writes them. The minimize tooltip reads Restore while minimized is true.`,
		},
		{
			title: `Move handle`,
			body: `movable makes the bar the window's move handle. The host carries data-movable, which draws the move cursor and stops the page from panning under a finger; a control keeps its own cursor and press. A visually hidden Move window handle follows the controls in the tab order, so a window that opens on its first control never lands on it. Its keys are reported as window-title-bar:move-key, with the key and whether Shift was held. The event is cancelable: the owner moves the window and calls preventDefault on the keys it moves by, which claims the keydown, so a key it leaves, such as Escape, keeps its default. A press on the handle with no pointer count (Space, Enter or an assistive press) is window-title-bar:grab, for an owner that lifts the window before its keys move it (ui-panel in ui-dashboard). An owner whose own press claims the pointer calls focusMoveHandle(), so the keys work straight after a click without a ring. While a key user holds the handle, the bar is outlined, on its own corner.`,
		},
		{
			title: `Long headings`,
			body: `The controls keep their width wherever the heading sits, including when the two share a region. The heading's region is the one that gives way. Off, a heading too long for the bar is cut with an ellipsis. wrap turns that off: the host becomes a grid (\`display: grid\`), its block size follows the heading (\`block-size: auto\`) and it stays at least the bar's one-line height (\`min-block-size: var(--modal-bar-height, 2.75rem)\`). The heading text takes \`padding-block: var(--space-3)\`, \`white-space: normal\`, \`text-wrap: balance\` and \`overflow-wrap: anywhere\`; a heading slotted in wraps as its owner lays it out. The host attribute is data-heading-wrap.`,
		},
		{
			title: `Navigation`,
			body: `showNavigation adds ui-history-buttons to the controls group. It leads the group while side is end and trails it while side is start, away from the edge close holds. Both buttons stay drawn, so the bar does not shift as history grows: a button with nowhere to go is disabled. A press emits router:back or router:forward, a cancelable request that bubbles to the document, where a started router answers it unless something nearer takes it. The bar imports no router.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-25`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `cadf287307379a0df151a308b6368ce5e91d9f861557a7335568b0675aea2716`,
			'index.css': `41b5ff49f2062aa421f6a6fa5aaae46b3c3e37d8f96636a65467fed0de3dc164`,
			'index.js': `9630c969baa97f154e65cce92aa1d8dc2d48a0557f0fb9f0f96bed4dc2db7f30`,
			'manifest.js': `51a7fdc0f8693c9155e3cd1fce8a0714df487a7778d989d845741de9221f3ece`,
		},
	},
};
export default manifest;
