/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `nav-section`,
	tag: `ui-nav-section`,
	className: `UINavSection`,
	dirName: `nav-section`,
	version: `1.3.2`,
	description: `Site / app nav strip for top bars and panels. Text or icon triggers open ONE shared panel: a dropdown under its trigger, or, with panelWidth, a panel as wide as the strip, the app bar or the window, holding columns of links. One glide pill marks the trigger under the pointer or the keys. Extends UIMenu. Below collapseBelow the strip collapses into a menu button that opens the same links in a ui-sidebar.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-nav-section
  .state.items=\${this.state.items}
  @nav-section:select=\${this.handleSelect}></ui-nav-section>`,
			js: `// nav-section:select detail.data is id, item, index, href.
// nav-section:open detail.data is id, index.
// nav-section:close detail.data is id, index.
static state = {
  picked: '',
  items: [
    {
      id: 'docs',
      label: 'Docs',
      href: '/docs',
    },
    {
      id: 'products',
      label: 'Products',
      links: [
        {
          id: 'wallet',
          label: 'Wallet',
          href: '/wallet',
        },
      ],
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.href;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Top-level triggers. list() as ui-nav-trigger. Panel-capable items (itemHasPanel) also filter() as ui-nav-pane. An item with a panel takes links (one list) or groups (columns, each { id, label, items }), never both. Keyed by id ?? label ?? index.`,
			sample: [
				{
					id: `product`,
					label: `Product`,
					groups: [
						{
							id: `build`,
							label: `Build`,
							items: [
								{
									id: `components`,
									label: `Components`,
									href: `/components`,
								},
								{
									id: `themes`,
									label: `Themes`,
									href: `/themes`,
								},
							],
						},
						{
							id: `learn`,
							label: `Learn`,
							items: [
								{
									id: `guides`,
									label: `Guides`,
									href: `/guides`,
								},
								{
									id: `examples`,
									label: `Examples`,
									href: `/examples`,
								},
							],
						},
					],
				},
				{
					id: `docs`,
					label: `Docs`,
					href: `/docs`,
				},
				{
					id: `pricing`,
					label: `Pricing`,
					href: `/pricing`,
				},
			],
		},
		{
			name: `panelWidth`,
			type: `string`,
			default: `'auto'`,
			values: [
				`auto`,
				`strip`,
				`bar`,
				`full`,
			],
			description: `How wide the one panel opens. auto sits under its trigger at its content's width. strip spans the strip, bar the ui-app-bar the strip sits in, and full the window, flush under the bar. Any other value is auto. A wide pane holds its content in a ui-section, so in an app bar its columns start where the bar's regions do.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'bottom'`,
			values: [
				`bottom`,
				`top`,
				`left`,
				`right`,
			],
			description: `UIMenu leave-watch / placement side.`,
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
			description: `UIMenu placement align.`,
		},
		{
			name: `offset`,
			type: `number`,
			default: `8`,
			description: `UIMenu placement offset.`,
		},
		{
			name: `closeOnLeave`,
			type: `boolean`,
			default: `true`,
			description: `UIMenu leave-watch. Close the shared surface when the pointer leaves. A pinned panel stays: see Presses.`,
		},
		{
			name: `closeOnScroll`,
			type: `boolean`,
			default: `true`,
			description: `UIMenu leave-watch. Close the shared surface on scroll.`,
		},
		{
			name: `openOnHover`,
			type: `boolean`,
			default: `true`,
			description: `Open a panel when a mouse or a pen enters a trigger (desktop mega-nav). A touch never hover-opens. A hover open is not pinned; a click pins it.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Unused by nav-section. Present so UIMenu chain-merge is quiet.`,
		},
		{
			name: `matchWidth`,
			type: `boolean`,
			default: `false`,
			description: `Unused by nav-section. Present so UIMenu chain-merge is quiet.`,
		},
		{
			name: `collapseBelow`,
			type: `string`,
			default: `''`,
			description: `While the viewport is narrower than this width bucket ('sm', 'md', 'lg', 'xl' or 'xxl'), the strip gives way to a menu button that opens the same links in a ui-sidebar. 'md' is phone width, under 768px; 'lg' also takes tablets. '' never collapses. xs and any other word never collapse, the same as empty.`,
			values: [
				``,
				`sm`,
				`md`,
				`lg`,
				`xl`,
				`xxl`,
			],
		},
		{
			name: `menuLabel`,
			type: `string`,
			default: `'Menu'`,
			description: `Names the menu button and heads the sidebar.`,
		},
		{
			name: `menuSide`,
			type: `string`,
			default: `'left'`,
			description: `The side the sidebar opens from: 'left' or 'right'. start is the same as left. end, empty, and any other word hang from the end, the same as right.`,
			values: [`left`, `right`],
		},
	],
	slots: [
		{
			name: `(named light-DOM)`,
			description: `Named children are forwarded into the matching pane through a slot and stay in the host's light DOM.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `nav-section:open`,
			data: {
				id: `string`,
				index: `number`,
			},
		},
		{
			name: `nav-section:close`,
			data: {
				id: `string`,
				index: `number`,
			},
		},
		{
			name: `nav-section:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
			},
		},
	],
	sections: [
		{
			title: `Compose / do not confuse`,
			body: `Extends \`UIMenu\` for the shared popover surface (menu-surface.css + SurfaceController). Drops UIMenu trigger chrome (\`static styles.menu = null\`). Renders \`ui-nav-trigger\` on the bar and \`ui-nav-pane\` in one sliding viewport.

itemHasPanel (nav-panel.js): disabled → no panel; panel === false forbids; panel === true forces; else links.length > 0 or groups.length > 0; else no href (slot-only rich pane). Plain href-only items are top-level links.

Do not use \`ui-nav-rail\` for a top-bar mega-nav — that is the vertical accordion rail. Do not use \`ui-menubar\` — that is File / Edit / View application menus with \`ui-menu-item\` panes.

Submenus are out of scope. This strip is a disclosure of nav-link rows. A row here does not host a nested ui-menu.`,
		},
		{
			title: `Presses`,
			body: `A click on a trigger with a panel opens that panel and pins it. A pinned panel stays open when the pointer leaves. It closes on a click on the trigger that is showing, a press elsewhere, Escape, a scroll, or a pick. A click on another trigger switches the panel: it stays shown and slides to the new pane. One press is one of those, never a close followed by an open.

With openOnHover, a mouse or a pen that enters a trigger opens its panel without pinning it, and that panel closes when the pointer leaves the strip and the panel. A click on the trigger of a hover-opened panel pins it: the panel is not shown again, not hidden, and nav-section:open is not sent a second time. The next click on that trigger closes it. A key that opens a panel pins it too. A hover onto another trigger switches the panel and keeps the pin. A hover onto a plain link closes a panel that is not pinned and leaves a pinned one open.

Each trigger's control names the panel as its popover target, with the show action, so a press on a trigger is not a press outside the panel. The section hands the panel to its triggers through row state (panelTarget). A plain link is not a popover target, and a press on it dismisses an open panel.

The panel wears the shared popover motion (core/dom/popover-motion.css): it grows out of its anchor on a spring and leaves quicker on --ease-in, held in the top layer through the leave. It is placed before it is revealed, and is-open after that placement is the gate through data-reveal, so it never takes a press while it still sits over its own trigger; the open pane and the viewport size reset after the leave through deferCloseReset and resetAfterClose, and a reopen during the leave flushes that reset first.`,
		},
		{
			title: `Wide panels`,
			body: `With \`panelWidth\` strip, bar or full, the sheet places the panel, not the anchor, from boxes the section measures as it opens: the strip's, and inside a \`ui-app-bar\` the bar's. bar spans the bar just under it and rounds as the bar does. full spans the window flush under the bar, square, with no side border. Outside an app bar, bar and full span the window under the strip.

- Each pane runs the panel's width (\`ui-nav-pane\` \`wide\`) and holds its content in a \`ui-section\` at the measure. In a \`ui-app-bar\` the section reads the bar's \`--app-bar-content-inset\` and \`--app-bar-measure\`, so the columns start on the bar's content edge and keep to its measure at every width.
- An item's \`groups\` are columns: each a \`ui-nav-group\` with \`collapsible\` false, its label an overline heading over its links. Columns keep 11rem and fill from the start edge.
- A switch slides the next pane a 4rem step as it fades, never its own width. The panel keeps its width and only its height follows the pane. A wide panel keeps the shared popover motion with no scale and a short slide on --popover-motion-y.
- The pointer crosses the bar on its way down to the panel, so the leave watch runs from the strip down to the panel, as wide as both.

\`ui-mega-menu\` is this component with panelWidth full and collapseBelow md.`,
		},
		{
			title: `The strip pill`,
			body: `One glide pill sits behind the triggers. It glides on the stretch clocks to the trigger under a mouse or a pen, or the one the keys focus with a visible ring, and it marks the open trigger while its panel shows: when the pointer leaves the strip, it returns there. When the panel closes it moves to the trigger the pointer or the keys still hold, else it fades out. A touch never lights it, a disabled trigger is never lit, and collapsing the strip drops it. Every trigger takes \`glideHover\`, so no trigger paints a hover or open fill of its own. The pill is \`GlidePill\` and \`GlideFollow\` (core/indicator).`,
		},
		{
			title: `Collapsing to a sidebar`,
			body: `With \`collapseBelow\` set, the strip collapses while the viewport is narrower than that width bucket. The bucket is read when the strip connects, so a phone loads it collapsed, and a resize across the edge switches it either way. Collapsed, a menu button named by \`menuLabel\` takes the strip's place and opens a \`ui-sidebar\` from \`menuSide\`, headed by \`menuLabel\`:

- Each plain link becomes a top-level row; an icon-only trigger shows its tooltip as the label.
- Each dropdown's links become a collapsible group. A dropdown with columns becomes a group holding one nested group per column. A dropdown that only holds slotted content has no links to list, so it is left out.
- The sidebar's sheet opens in the top layer, so a glass or transformed bar cannot clip it, and it stays in the strip's own tree, so inside an open modal it can still be pressed. It is a \`coverup\` drawer at most 85% of the viewport wide, so the page beside it stays visible and a tap there closes it; so do Escape and a pick. It has no hotkey and no swipe, and it unmounts when the strip widens again.
- A pick closes the sidebar and emits \`nav-section:select\` as the strip does: a plain link with its index among \`items\`, a dropdown link with its index among that dropdown's links.
- Plain links keep their native navigation (\`ui-nav-link\` \`native\`), so the browser or the router's intercept follows them as it does in the strip. A dropdown's links stay in-app, as in the strip's panels: the host or the router navigates.`,
		},
	],
	related: [
		`ui-mega-menu`,
		`ui-app-bar`,
		`ui-nav-group`,
		`ui-sidebar`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `cd6856bc8aed19941c07c6926062c51549655e1dd67bc534cf2e91f5f225cf6b`,
			'index.css': `34fd505dda94b06f3b5a43c92cfbe0a5723ff0b1d0b71d20308fc64ea6cd8a5a`,
			'index.js': `001e459e4b20cb496a09516b9c64561ca16a49cd6873e65a7c415a5025f08302`,
			'manifest.js': `1a045c9ccaf9220e63807b7d93459a6900b69eec1057f514dbc0dc68201dc9e1`,
		},
	},
};
export default manifest;
