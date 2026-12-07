/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `panel`,
	tag: `ui-panel`,
	className: `UIPanel`,
	dirName: `panel`,
	version: `1.11.6`,
	description: `Titled dashboard panel. A section named by its heading, framed (enclosed) or frameless (open). The header is the window's own title bar in its compact size, carrying an optional lead icon, a heading and an optional subheading, joined inline by a text or icon separator or stacked on two lines. The body is a default slot.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-panel .state.heading=\${'Wallet'} .state.subheading=\${'Address'}>
    <p>Body content goes in the default slot.</p>
  </ui-panel>
  <ui-panel .state.heading=\${'Settings'} .state.subheading=\${'Profile'} .state.stacked=\${true}></ui-panel>
  <ui-panel .state.heading=\${'Activity'} .state.variant=\${'open'}></ui-panel>
  <ui-panel .state.heading=\${'Agents'} .state.icon=\${'bot'}></ui-panel>`,
			js: `  import { UIPanel } from './index.js';
  const host = new UIPanel({ heading: 'Wallet' });
  document.body.append(host);`,
		},
		{
			title: `Flowing border`,
			html: `<ui-panel .state.heading=\${'Deploy'} .state.subheading=\${'Production'} .state.flowBorder=\${this.state.flowBorder}>
  <p>A ring of light turns around the frame while the pointer is over the panel or focus is inside it.</p>
</ui-panel>`,
			js: `static state = {
  flowBorder: 'hover',
};`,
		},
		{
			title: `Hover border`,
			html: `<ui-panel .state.heading=\${'Wallet'} .state.subheading=\${'Address'} .state.hoverBorder=\${true}>
  <p>The border takes the theme's hover colour while the pointer is over the panel or focus is inside it.</p>
</ui-panel>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The panel title. It names the section.`,
			sample: `Overview`,
		},
		{
			name: `headingLevel`,
			type: `number`,
			default: `2`,
			description: `aria-level of the heading, 1 to 6.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name drawn before the heading, centred on the titles. Empty draws none. Decorative: the heading names the section. A slotted header replaces it with the titles.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'enclosed'`,
			description: `enclosed is one framed object with a header band. open has no frame, and the header is a title row. Any other word is enclosed. The host mirrors it as data-variant.`,
			values: [`enclosed`, `open`],
		},
		{
			name: `movable`,
			type: `boolean`,
			default: `false`,
			description: `The title bar moves the panel. The bar draws a visually hidden Move panel handle after its controls, and a press on the bar focuses that handle with focusVisible false. The handle's keys and its press with no pointer count reach the panel's container as panel:move-key and panel:grab. dragHandle replaces the bar with a grip. Maximized, the bar does not move the panel.`,
		},
		{
			name: `dragHandle`,
			type: `boolean`,
			default: `false`,
			description: `A grip before the heading is the only handle. The title bar stays still. It moves the panel without movable. A press focuses the grip with focusVisible false. Maximized, the grip is left out and the panel stays put.`,
		},
		{
			name: `dragHandleLabel`,
			type: `string`,
			default: `'Move panel'`,
			description: `The name of the bar's Move panel handle and of the grip, and the grip's tooltip.`,
		},
		{
			name: `outlineStatus`,
			type: `string`,
			default: `''`,
			description: `Tone of the enclosed panel's outline. The composed ui-surface takes that tone on its border. Open has no border, so the tone does not paint. Empty, and any other word, leaves the outline as it was.`,
			values: [
				``,
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `edge`,
			type: `string`,
			default: `''`,
			description: `Tone of a bar along the top of the composed ui-surface. Empty paints no bar. Any other word still draws the bar, in the accent fill.`,
			values: [
				``,
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `flowBorder`,
			type: `string`,
			default: `'auto'`,
			description: `The flowing border: a ring of light that turns around the frame. The words combine. hover shows it while the pointer is over the panel or focus is inside it, and always keeps it turning. auto, the default, does what hover does when the theme asks for it; hypr does, and the other themes draw none. off draws the ring hidden, so a change to always fades it in. beam is one bright tail, as in 'always beam'. Empty draws none. An open panel has no frame and never draws it.`,
		},
		{
			name: `hoverBorder`,
			type: `boolean`,
			default: `false`,
			description: `The enclosed border takes the theme's hover colour while the pointer is over the panel or focus is inside it. An outlineStatus tone keeps its colour, and a flowBorder that lights on hover or always takes its place. An open panel has no border to light.`,
		},
		{
			name: `classes`,
			type: `Set<string>`,
			default: `new Set()`,
			description: `Extra class tokens on the section root, beside panel-root. A subclass seeds its own name.`,
		},
		{
			name: `subheading`,
			type: `string`,
			default: `''`,
			description: `Optional subtitle, after the heading on one line or below it when stacked.`,
		},
		{
			name: `separator`,
			type: `string`,
			default: `'//'`,
			description: `Text between heading and subheading on one line. Shown only when both are set and the panel is not stacked.`,
		},
		{
			name: `separatorIcon`,
			type: `string`,
			default: `''`,
			description: `A lucide icon name; when set it replaces the text separator (same key as ui-breadcrumbs).`,
		},
		{
			name: `stacked`,
			type: `boolean`,
			default: `false`,
			description: `Put the heading and the subheading on separate lines, with no separator. A narrow header stacks them on its own.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A sentence under the heading and any subheading, on a line of its own, in the muted colour at the body size and tracking. Empty leaves it out.`,
		},
		{
			name: `showDot`,
			type: `boolean`,
			default: `false`,
			description: `Opt in to the status dot that leads the header's end region.`,
		},
		{
			name: `statusIcon`,
			type: `string`,
			default: `''`,
			description: `The dot as an icon: a ui-icon name in the dot's place. It wins over showDot. It takes the status tone when status is set, and the accent colour otherwise.`,
		},
		{
			name: `status`,
			type: `string`,
			default: `''`,
			description: `Tone of the status marker. The dot's fill and the status icon's colour read that tone. Empty keeps the marker's own colour. Any other word paints the accent fill.`,
			values: [
				``,
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `statusLabel`,
			type: `string`,
			default: `''`,
			description: `Accessible name of the marker. When set, the marker is role img with this label and shows it as its tooltip. Empty leaves the marker decorative. Colour alone does not carry the meaning.`,
		},
		{
			name: `toggleable`,
			type: `boolean`,
			default: `false`,
			description: `Shows the header toggle.`,
		},
		{
			name: `collapsed`,
			type: `boolean`,
			default: `false`,
			description: `Folds the body and footer away; they are inert while folded. Two-way: the toggle writes it and emits panel:toggle; a caller's write does not emit. Mirrored to host data-collapsed.`,
		},
		{
			name: `toggleIcon`,
			type: `string`,
			default: `'chevron-down'`,
			description: `Lucide icon in the toggle. It turns a quarter while collapsed.`,
		},
		{
			name: `actionItems`,
			type: `Array<{ value, label, icon, disabled? }>`,
			default: `[]`,
			description: `Icon actions in the header's end region. Each is a framework icon button named by label, which is also its tooltip. A narrow header folds them into an overflow ui-menu. Either face emits panel:action.`,
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `Action id. The panel:action event carries it.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `Button name and tooltip.`,
				},
				{
					name: `icon`,
					type: `string`,
					description: `Glyph.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The action cannot be pressed.`,
				},
			],
		},
		{
			name: `moreActionsLabel`,
			type: `string`,
			default: `'More actions'`,
			description: `Accessible name of the overflow menu's trigger.`,
		},
		{
			name: `maximizable`,
			type: `boolean`,
			default: `false`,
			description: `Shows the bar's maximize, the compact face (xs, with the sm glyph), in the header's ink.`,
		},
		{
			name: `maximized`,
			type: `boolean`,
			default: `false`,
			description: `Lifts the panel into the top layer over the page. Two-way: the button and Escape write it and emit panel:maximize; a caller's write does not emit. While maximized the content shows whatever collapsed says, and the toggle is left out.`,
		},
		{
			name: `closable`,
			type: `boolean`,
			default: `false`,
			description: `Shows the bar's close, on its compact disc, which emits panel:close. The host decides what closing means.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `Swaps the body for a ui-skeleton.`,
		},
	],
	slots: [
		{
			name: `(default)`,
			description: `Body content, inset by --panel-body-padding. The padded wrapper shows only when content is slotted (host data-has-body).`,
		},
		{
			name: `header`,
			description: `Replaces the heading, separator and subheading. The section is still named by the heading state.`,
		},
		{
			name: `actions`,
			description: `Controls in the header's end region, after the status spot and before the action items; the toggle, maximize and close follow them. Shows only when filled (host data-has-actions). Slotted controls never fold; actionItems do.`,
		},
		{
			name: `toggle`,
			description: `Replaces the toggle's icon. The button and its aria stay; a slotted icon does not turn, so style it from host data-collapsed.`,
		},
		{
			name: `footer`,
			description: `A band under the body, hidden with it when collapsed. Shows only when filled (host data-has-footer).`,
		},
	],
	cssVars: [
		{
			name: `--panel-body-padding`,
			default: `var(--surface-padding-block) var(--surface-padding-inline)`,
			description: `Inset of slotted body content. The surface role pair, on every variant. open sets the same pair on the host.`,
		},
		{
			name: `--panel-header-padding`,
			default: `6px 14px 6px 10px`,
			description: `Header padding. open sets var(--surface-header-padding-block) var(--surface-padding-inline), so the heading shares the body's text edge.`,
		},
		{
			name: `--panel-header-bg`,
			default: `var(--background-dark-mid)`,
			description: `Header band fill. open sets the fill it sits on, var(--surface-fill, var(--background-body)), at 85% behind a frost.`,
		},
		{
			name: `--panel-header-border-bottom`,
			default: `var(--border-light)`,
			description: `Divider under the header. Several themes set none on :root; open sets var(--border-light) on the host, so a floating header always has its hairline.`,
		},
		{
			name: `--panel-header-start-border`,
			default: `var(--panel-header-start-accent-width, 2px) solid var(--panel-header-accent)`,
			description: `Accent rule at the header's inline start. open sets none. --panel-header-left-border is the older name, read while this is unset.`,
		},
		{
			name: `--panel-header-start-accent-width`,
			default: `2px`,
			description: `Width of that accent rule. --panel-header-left-accent-width is the older name, read while this is unset.`,
		},
		{
			name: `--panel-header-accent`,
			default: `(theme)`,
			description: `Colour of that accent rule.`,
		},
		{
			name: `--panel-header-font-size`,
			default: `0.5625rem`,
			description: `Header type size. open sets var(--text-md).`,
		},
		{
			name: `--panel-header-text-transform`,
			default: `uppercase`,
			description: `Header case. open sets none.`,
		},
		{
			name: `--panel-header-letter-spacing`,
			default: `0.18em`,
			description: `Header tracking. open sets normal.`,
		},
		{
			name: `--panel-header-color`,
			default: `var(--dark-text)`,
			description: `Header text colour. open sets var(--text-main).`,
		},
		{
			name: `--panel-header-icon-size`,
			default: `1.25em`,
			description: `Size of the lead icon. It tracks the header's type size.`,
		},
		{
			name: `--panel-header-icon-color`,
			default: `currentColor`,
			description: `Colour of the lead icon. It takes the header text colour.`,
		},
		{
			name: `--panel-header-subheading-color`,
			default: `var(--cyan)`,
			description: `Subheading colour.`,
		},
		{
			name: `--panel-header-subheading-font-size`,
			default: `0.5rem`,
			description: `Subheading size. open sets var(--text-sm).`,
		},
		{
			name: `--panel-header-subheading-letter-spacing`,
			default: `0.12em`,
			description: `Subheading tracking. open sets normal.`,
		},
		{
			name: `--panel-header-subheading-opacity`,
			default: `0.8`,
			description: `Subheading opacity.`,
		},
		{
			name: `--panel-header-description-color`,
			default: `var(--text-muted)`,
			description: `Description colour.`,
		},
		{
			name: `--panel-header-description-font-family`,
			default: `var(--font-body, var(--font-mono))`,
			description: `Description face, the document's body face. The description never takes the header's case: it is a sentence.`,
		},
		{
			name: `--panel-header-description-font-size`,
			default: `var(--text-sm)`,
			description: `Description size.`,
		},
		{
			name: `--panel-header-description-font-weight`,
			default: `normal`,
			description: `Description weight.`,
		},
		{
			name: `--panel-header-description-letter-spacing`,
			default: `normal`,
			description: `Description tracking.`,
		},
		{
			name: `--panel-header-separator-opacity`,
			default: `0.55`,
			description: `Separator opacity.`,
		},
		{
			name: `--panel-header-dot-display`,
			default: `block`,
			description: `display of the status dot.`,
		},
		{
			name: `--panel-header-dot-shadow`,
			default: `0 0 4px var(--teal)`,
			description: `Glow of the status dot. The default glow takes the status tone; none turns the glow off for every dot, toned or not.`,
		},
		{
			name: `--panel-header-status-color`,
			default: `var(--cyan, var(--teal))`,
			description: `Colour of the statusIcon.`,
		},
		{
			name: `--panel-footer-padding`,
			default: `var(--surface-padding-block) var(--surface-padding-inline)`,
			description: `Footer padding. The surface role pair, on every variant. open sets the same pair on the host.`,
		},
		{
			name: `--panel-footer-bg`,
			default: `var(--panel-header-bg)`,
			description: `Footer band fill. open sets transparent.`,
		},
		{
			name: `--panel-sticky-top`,
			default: `0`,
			description: `open: where the floating header sticks, from the top of its scroller. Set it to the height of a fixed bar above the content.`,
		},
		{
			name: `--panel-maximized-inset`,
			default: `var(--space-5)`,
			description: `Gap between a maximized panel and the viewport edges.`,
		},
	],
	events: [
		{
			name: `panel:toggle`,
			data: {
				collapsed: `boolean`,
			},
		},
		{
			name: `panel:close`,
		},
		{
			name: `panel:maximize`,
			data: {
				maximized: `boolean`,
			},
		},
		{
			name: `panel:action`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `panel:grab`,
			data: {
				clientX: `number`,
				clientY: `number`,
				pointerId: `number`,
				keyboard: `boolean`,
			},
		},
		{
			name: `panel:move-key`,
			data: {
				key: `string`,
			},
		},
	],
	sections: [
		{
			title: `Variants`,
			body: `enclosed (the default) is one framed object: the composed ui-surface draws the border, fill and radius, and the header is a band. open has no frame, fill or radius: the header is a title row with a larger heading. Body and footer take the surface role padding (--surface-padding-block and --surface-padding-inline) on every variant, so their text shares one edge. The enclosed header keeps its band padding. open sets the header to --surface-header-padding-block and --surface-padding-inline, so the heading shares that edge, with room under the hairline. Body content brings its own rhythm: several blocks go in a stack, for example a <div data-direction="column" data-gap="sm">. The host mirrors data-variant, so a theme sheet keys on :host([data-variant='open']). The open values of the --panel-header-* and --panel-body-padding properties are set on the host, so an outer rule on ui-panel still overrides them.

The open header floats. The header sits in a .panel-header-dock, which sticks to the top of the scroller (at --panel-sticky-top) while the panel scrolls past, and is pushed out at the panel's end. The header is frosted in every engine, with the fill it sits on: ui-surface publishes --surface-fill, and the page colour is the fallback, so at rest it shows no band. Its hairline separates it everywhere. Where scroll-state container queries exist (Chromium), a soft --elevation-1 shadow joins the hairline while it is stuck; the shadow rides the dock's ::after, because the theme sheets are unlayered and may set box-shadow on .panel-header.`,
		},
		{
			title: `Accessibility`,
			body: `The root is a <section> named by the heading through aria-labelledby. The heading is role="heading" at aria-level headingLevel. With no heading the section is unnamed, so it is not a landmark.`,
		},
		{
			title: `Status`,
			body: `status is a tone (accent, success, warning, danger, info, neutral) for the status marker. The dot's fill and the status icon's colour read var(--tone-fill) from data-tone on the marker. An empty status leaves the dot on its own colour and the icon on --panel-header-status-color, including each theme's dot treatment. With a status set, the tone wins in every theme. statusIcon is the dot as an icon: it takes the status tone when status is set and wins over showDot. statusLabel names the marker (role img, aria-label, and its tooltip). Empty, the marker stays decorative. Colour alone does not carry the meaning.`,
		},
		{
			title: `Outline`,
			body: `outlineStatus is a tone for the enclosed panel's border. The composed ui-surface carries data-tone, and the panel paints the frame's border-color with var(--tone-fill) through ::part(frame). It sets no surface border token, because one set on the surface inherits through the body: a card in a toned panel took the tone as its own border. The root section resets --tone-fill so the outline tone does not leak into the header or the body. Open has no border, so the tone does not paint.`,
		},
		{
			title: `Edge`,
			body: `edge is a tone for a bar along the top of the composed ui-surface, passed through surfaceState.edge. An empty edge paints no bar.`,
		},
		{
			title: `Flowing border`,
			body: `flowBorder reaches the composed ui-surface through surfaceState.flowBorder, and the surface puts the core flowing border (effects.css) on its frame. The ring sits inside the frame's 1px border, on the border's inner corner, above the header and the body. Its colours, width and speed are the module's tokens, set on the panel or any ancestor: --flow-border-from, --flow-border-to, --flow-border-stops, --flow-border-width and --flow-border-speed. auto is the theme's switch. A theme that sets --flow-border-auto: '' on the root rings every enclosed panel on hover, which is how hypr panels focus like windows. Under reduced motion a ring that is on stands still.`,
		},
		{
			title: `Hover border`,
			body: `hoverBorder reaches the composed ui-surface through surfaceState.hoverBorder, and the surface puts the core hairline hover on its frame. The border takes --surface-hover-border, set on the panel or any ancestor, or the theme's --panel-hover-border: midnight's violet, a brighter ink in dark and light, and hypr's aqua. Focus inside the panel lights it too. A status outline keeps its colour under the pointer: the panel's ::part(frame) colour comes from the tree outside the surface, so it outranks the frame's own hover. A flowing border that lights on hover or always is the panel's hover already, so the border stays put. An open panel has no border to light.`,
		},
		{
			title: `Header`,
			body: `The header is the window's own bar: a ui-window-title-bar with the class panel-header (style clear, cap none, size sm) inside the section's <header class="panel-header-dock">. Its heading slot holds the grip, the lead icon and the titles (or the header slot), and gives way, so a long heading wraps in the room the end leaves. The end region holds the status spot, then the actions slot and the action items; the toggle rides the bar's default slot, inside maximize and close, which the bar draws, so the status leads the icons and never splits them. The panel paints the band on the bar's host, with its padding, divider, accent rule, fill and face through the --panel-header-* tokens, and hands the bar no inset of its own (--window-title-bar-padding-inline: 0), the band's --space-3 between its items and controls (--window-title-bar-gap) and the header's ink for maximize (--window-title-bar-control-color: currentColor). The bar's own events stop at the panel, which emits panel:maximize, panel:close, panel:grab and panel:move-key. The status spot is empty by default: showDot opts in to the dot, and statusIcon shows a ui-icon there instead (it wins over the dot). The optional controls are created the first time their setting turns on: the lead icon (icon), the status dot or icon (showDot, statusIcon), the separator icon (separatorIcon), the overflow menu (while there are actionItems), the toggle (toggleable), maximize (maximizable), close (closable) and the Move panel handle (movable); the bar builds the last three the same way. A plain panel builds none of them, and one whose setting turns off again leaves the DOM; the framework keeps it for the next time. Runtime state stays a hidden attribute: maximized hides the toggle. The bar pins the --bar-* properties, so a toolbar or dock around the panel does not restyle it.`,
		},
		{
			title: `Narrow header`,
			body: `The header is an inline-size container named panel-header, so it takes the width it is given and never widens the panel. Below 24rem the subheading stacks under the heading without a separator, the layout stacked asks for, while the lead icon stays beside them, and the action items fold into a ui-menu behind an ellipsis trigger named by moreActionsLabel. The end region keeps the width of its controls at every width, so a heading too long for the header wraps in the space that is left and the buttons stay inside the panel. The menu carries the same items, and its pick emits panel:action; its own menu:select stops at the panel. The titles' layout is authored in the sheet, not as data-direction, because uwc.util would outrank the query.`,
		},
		{
			title: `Toggle`,
			body: `The toggle is a native <button> with the framework icon-button attributes. aria-expanded follows collapsed, and aria-controls names .panel-content, the wrapper around the body and footer. Both live in this shadow root, so a plain id reference resolves. Enter and Space toggle it. toggle() flips collapsed and emits panel:toggle { collapsed }.

.panel-content is the framework [data-collapse] grid: it folds from 1fr to 0fr, which animates in every engine. On a framed panel the header divider fades with it, and so does a theme's .panel-header::after underline, because the frame now closes on the header; open has no frame, so its hairline stays. Folded, it is inert, so its controls leave the tab order and the accessibility tree. The body, loading skeleton and footer sit in its [data-collapse-inner] item, which has no padding of its own. Reduced motion snaps.`,
		},
		{
			title: `Maximize`,
			body: `maximizable shows the bar's maximize, named Maximize, or Restore while maximized; its glyph turns from maximize into minimize. A press asks through window-title-bar:maximize, and the panel calls toggleMaximized(), which flips maximized and emits panel:maximize { maximized }; the bar's event stops at the panel. Maximized, the composed ui-surface becomes a manual popover in the top layer, inset by --panel-maximized-inset over a near-opaque backdrop, so an open panel still reads. The frame fills that box, the body scrolls inside it, and the host keeps its measured block size in the page, so nothing below moves. The core box morph (morphBetweenBoxes) moves the surface between the two boxes and back, with no fade: the lift goes up first and grows out of the panel's place, and the restore shrinks into that place while still in the top layer and leaves it once the shrink lands. A maximize during the shrink turns it around where it is. A document view transition cannot, because it ignores a view-transition-name inside a shadow root. The surface changes its own size on the way, so its content keeps its scale and reflows each frame, as under a grip resize: nothing it holds grows or shrinks. Reduced motion skips the morph. OverlayController traps focus in the panel, locks the page scroll, and registers the panel on the layer stack: Escape calls restore() and focus returns to where it was. A panel removed while maximized releases all three.`,
		},
		{
			title: `Parts`,
			body: `header, icon, title, subheading, actions, toggle, body and footer are exposed with part, so ui-panel::part(title) styles the heading from outside. header is the bar's host. icon and toggle exist only while icon and toggleable are set. Maximize and close are the bar's own controls, inside it.`,
		},
		{
			title: `Subclasses and themes`,
			body: `A subclass can paint body content ahead of the slot by overriding renderBody(), a bare method spot that returns this.htmlElement (one root element). renderStatus() paints the status dot or the status icon. static themes lists midnight, dark and hypr, the themes the panel ships overrides for. The sheets live in ./themes/ and are adopted into the shadow root by theme; a subclass inherits them. They style the real elements .panel-root, .panel-header (the bar's host), .panel-header-subheading and .panel-header-dot, including their ::before and ::after. The sheets are unlayered, so they beat this sheet at any specificity. A theme therefore sets the header's fill, divider and accent border through the --panel-header-* tokens: a literal on .panel-header would also beat the open variant and the collapsed fade. A decoration a theme draws on .panel-root or .panel-header is turned off under :host([data-variant='open']), because open has no frame or band and the decoration would paint over the floating header: midnight's underglow. The hypr focus ring is the flowing border, which an open panel never draws. surfaceState is written from variant and carries edge, flowBorder and hoverBorder. The root class is panel-root, so the shared surface utilities apply in this shadow: the marker and the outline read the tone fill from data-tone. The padded slot wrapper shows only when light DOM is slotted.`,
		},
	],
	related: [
		`ui-surface`,
		`ui-surface-edge`,
		`ui-card`,
		`ui-window-title-bar`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b2b76ed2702ed92a1a95bbbe2c2a0e7846fbf5bc35db972783dad07a7d69de7c`,
			'index.css': `8e48db1b8c2424d1871846f0913611845cb620bb749418af347ea6b98cb7863d`,
			'index.js': `2a56fcb28f107b96c2c142bf4e4fa5854b7f2bdb278e4c7f4abd305091b9eff4`,
			'manifest.js': `424f20cbdd19aa3db55190865b7a7e3ad77f9d350ecddb9850ae7f3d7b15a4fb`,
		},
	},
};
export default manifest;
