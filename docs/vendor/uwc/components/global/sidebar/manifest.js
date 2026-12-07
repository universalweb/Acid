/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `sidebar`,
	tag: `ui-sidebar`,
	className: `UISidebar`,
	dirName: `sidebar`,
	version: `3.2.3`,
	description: `A navigation drawer beside or over the page, built on ui-drawer. data-fit is docked, drawer or screen, resolved from the width ladder: docked is the drawer's rail, and the other two float. The parent binds the open attribute, and every open and close writes it back and emits sidebar:change. The rail is a ui-nav-rail. closePlacement is inside, edge, or outside, and only the drawer fit reads it.`,
	examples: [
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<ui-sidebar
  ?open=\${this.state.open}
  .state.heading=\${'Atlas'}
  .state.hotkey=\${''}
  .state.showSearch=\${false}
  @sidebar:change=\${this.handleChange}>
  <p>Notes</p>
</ui-sidebar>`,
			js: `// sidebar:change detail.data is open.
// open is the presence attribute. The button writes it. The event writes it back.
static state = {
  open: false,
};
handleOpen(domEvent) {
  this.state.open = true;
}
handleChange(domEvent) {
  this.state.open = domEvent.detail.data.open;
}`,
		},
		{
			title: `A slim rail`,
			html: `<ui-sidebar
  .state.heading=\${'Atlas'}
  .state.density=\${'slim'}
  .state.hotkey=\${''}
  .state.items=\${this.state.links}></ui-sidebar>`,
			js: `static state = {
  links: [
    {
      id: 'home',
      label: 'Home',
      icon: 'house',
    },
  ],
};`,
		},
		{
			title: `Floating`,
			html: `<ui-sidebar
  .state.variant=\${'float'}
  .state.heading=\${'Atlas'}
  .state.hotkey=\${''}
  .state.showSearch=\${false}
  .state.items=\${this.state.links}></ui-sidebar>`,
			js: `static state = {
  links: [
    {
      id: 'home',
      label: 'Home',
      icon: 'house',
    },
  ],
};`,
		},
		{
			title: `Width ladder`,
			html: `<ui-sidebar
  .state.heading=\${'Atlas'}
  .state.hotkey=\${''}
  .state.slimBelow=\${'lg'}
  .state.screenBelow=\${'sm'}></ui-sidebar>`,
			js: ``,
		},
		{
			title: `Close on the edge`,
			html: `<ui-sidebar
  .state.kind=\${'full'}
  .state.closePlacement=\${'edge'}
  .state.hotkey=\${''}
  .state.heading=\${'Menu'}
  .state.showSearch=\${false}
  .state.groups=\${this.state.groups}>
</ui-sidebar>`,
			js: `static state = {
  groups: [
    {
      id: 'layout',
      label: 'Layout',
      open: true,
      items: [
        { linkId: 'surface', label: 'Surface', href: '#surface' },
      ],
    },
  ],
};`,
		},
		{
			title: `Close outside`,
			html: `<ui-sidebar
  .state.kind=\${'full'}
  .state.closePlacement=\${'outside'}
  .state.hotkey=\${''}
  .state.heading=\${'Menu'}
  .state.showSearch=\${false}
  .state.groups=\${this.state.groups}>
</ui-sidebar>`,
			js: `static state = {
  groups: [
    {
      id: 'layout',
      label: 'Layout',
      open: true,
      items: [
        { linkId: 'surface', label: 'Surface', href: '#surface' },
      ],
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Presence attribute. The parent binds it, and writing it opens or closes the sidebar. Every open and close, from open, openSidebar, close, toggle, the hotkey, sidebar:toggle, a swipe, a pick, the scrim or the close, writes it back and emits sidebar:change.`,
			trigger: true,
		},
		{
			name: `side`,
			type: `string`,
			default: `'end'`,
			values: [
				`start`,
				`end`,
				`left`,
				`right`,
			],
			description: `Which edge the sidebar hangs from: start or end, kept on the host as data-side, which ui-app-layout mirrors. left and right read as start and end, so right to left flips them with the script. Any other word is end.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'plain'`,
			values: [
				`plain`,
				`float`,
				`attached`,
			],
			description: `plain, float or attached, kept on the host as data-variant. plain sits flush on its wall. float lifts a docked rail and a drawer off the wall, the top and the bottom. attached keeps the panel on its wall and holds it off the top and the bottom by --sidebar-attached-gap, with the open side rounded. The screen menu stays flush. An unknown value falls back to plain.`,
		},
		{
			name: `swipe`,
			type: `boolean`,
			default: `true`,
			description: `Both drags in one flag: a thin strip at the screen edge drags the closed sidebar open (the drawer's swipeToOpen), and a drag on the open sidebar closes it (dragToClose). The screen menu takes no strip. false turns both off.`,
		},
		{
			name: `backdrop`,
			type: `boolean`,
			default: `true`,
			description: `true dims and blurs the layer behind an overlaying sidebar. false drops the dim and the blur, and the clear scrim still closes the sidebar on a press beside it. The value reads as the drawer's word: dim or clear.`,
		},
		{
			name: `closeButton`,
			type: `boolean`,
			default: `true`,
			description: `Shows the close: the drawer's disc on the panel (showClose). A press closes the sidebar.`,
		},
		{
			name: `closeLabel`,
			type: `string`,
			default: `'Close sidebar'`,
			description: `The close's name.`,
		},
		{
			name: `closePlacement`,
			type: `string`,
			default: `'inside'`,
			values: [
				`inside`,
				`edge`,
				`outside`,
			],
			description: `inside, edge, or outside: the drawer's one closePlacement, the same three words a page's tab takes. Read only while data-fit is drawer. The screen menu keeps the close inside, and a docked rail has none. An unknown value reads inside. The sheet carries it as data-close-placement. edge sits the close on the drawer's open edge, mostly outside it. outside puts it fully beyond the edge, --space-3 away. Either way the close stops taking room at the top, so the content moves up and the body's top padding becomes --space-4. The close fades in after the drawer opens and wears the drawer's frosted fill.`,
		},
		{
			name: `kind`,
			type: `string`,
			default: `'flyout'`,
			values: [
				`flyout`,
				`full`,
				`coverup`,
			],
			description: `What sort of sidebar: flyout docks beside the content from drawerBelow up and floats below it, full always floats over the page, and coverup is a drawer at every width. Anything else is flyout. The host carries it as data-kind. mode stays the dialog's, modal or floating.`,
		},
		{
			name: `slimBelow`,
			type: `string`,
			default: `''`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
				`xxl`,
			],
			description: `A width bucket: xs, sm, md, lg, xl or xxl. Empty never applies. Below it a docked rail folds to icons, and that choice is kept until the width crosses the bucket again.`,
		},
		{
			name: `drawerBelow`,
			type: `string`,
			default: `'md'`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
				`xxl`,
			],
			description: `A width bucket: xs, sm, md, lg, xl or xxl. Below it the sidebar leaves the page and opens over it. Empty never applies.`,
		},
		{
			name: `screenBelow`,
			type: `string`,
			default: `'md'`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
				`xxl`,
			],
			description: `A width bucket: xs, sm, md, lg, xl or xxl. Below it a labeled overlay covers the screen. An icon rail, and a sidebar that stays a drawer at every width, never take it. Empty never applies.`,
		},
		{
			name: `closeOnSelect`,
			type: `boolean`,
			default: `true`,
			description: `A pick closes a drawer. The screen menu always closes on a pick. A docked rail never does.`,
		},
		{
			name: `data-fit`,
			type: `string`,
			default: ``,
			values: [
				`docked`,
				`drawer`,
				`screen`,
			],
			description: `docked, drawer or screen. The resolved tier, and the one value the sheet and ui-app-layout read.`,
		},
		{
			name: `data-density`,
			type: `string`,
			default: ``,
			values: [`full`, `slim`],
			description: `The density the rail shows. Slim while a docked rail is folded, otherwise the reader's density.`,
		},
		{
			name: `data-brand`,
			type: `boolean`,
			default: `false`,
			description: `Present while the rail shows a brand row: showBrand is on and the heading is set. ui-app-layout mirrors it and hands the bar's brand to such a rail.`,
		},
		{
			name: `defaultOpen`,
			type: `boolean`,
			default: `false`,
			description: `Rests open on a docked tier and closed on an overlay tier. A hand open or close holds only for the tier it was made in (docked or overlay).`,
		},
		{
			name: `hotkey`,
			type: `string`,
			default: `'\\\\'`,
			description: `A document key that toggles the drawer. An empty string opts out.`,
		},
		{
			name: `density`,
			type: `string`,
			default: `'full'`,
			values: [`full`, `slim`],
			description: `The reader's choice. full is the labeled rail. slim is the icon rail. A resize never writes it. The host data-density is the shown density.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The rail heading.`,
			sample: `Atlas`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `The line under the heading.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Top links for the inner rail, above its groups, in a group item's shape: { linkId, label, href, icon, active, count }.`,
			sample: [
				{
					linkId: `home`,
					label: `Home`,
					icon: `house`,
					href: `#home`,
				},
				{
					linkId: `projects`,
					label: `Projects`,
					icon: `folder`,
					href: `#projects`,
				},
				{
					linkId: `settings`,
					label: `Settings`,
					icon: `settings`,
					href: `#settings`,
				},
			],
		},
		{
			name: `groups`,
			type: `array`,
			default: `[]`,
			description: `Grouped links for the inner rail.`,
			sample: [
				{
					id: `layout`,
					label: `Layout`,
					icon: `layout-grid`,
					open: true,
					items: [
						{
							linkId: `surface`,
							label: `Surface`,
							href: `#surface`,
						},
						{
							linkId: `stack`,
							label: `Stack`,
							href: `#stack`,
						},
					],
				},
				{
					id: `content`,
					label: `Content`,
					icon: `files`,
					items: [
						{
							linkId: `pages`,
							label: `Pages`,
							href: `#pages`,
						},
						{
							linkId: `media`,
							label: `Media`,
							href: `#media`,
						},
					],
				},
			],
		},
		{
			name: `query`,
			type: `string`,
			default: `''`,
			description: `The rail's filter text.`,
		},
		{
			name: `searchPlaceholder`,
			type: `string`,
			default: `'filter…'`,
			description: `Placeholder on the rail search.`,
		},
		{
			name: `showSearch`,
			type: `boolean`,
			default: `true`,
			description: `Shows the rail search.`,
		},
		{
			name: `showBrand`,
			type: `boolean`,
			default: `true`,
			description: `Shows the rail brand.`,
		},
		{
			name: `guides`,
			type: `boolean`,
			default: `false`,
			description: `Passed to the inner rail. true draws a guide down each open group, under its icon, coloured per level.`,
		},
		{
			name: `showDensityToggle`,
			type: `boolean`,
			default: `true`,
			description: `Shows the control that switches full and slim.`,
		},
		{
			name: `showProfile`,
			type: `boolean`,
			default: `false`,
			description: `Shows the profile row.`,
		},
		{
			name: `profileName`,
			type: `string`,
			default: `''`,
			description: `The profile name.`,
		},
		{
			name: `profileCaption`,
			type: `string`,
			default: `''`,
			description: `The line under the profile name.`,
		},
		{
			name: `profileSrc`,
			type: `string`,
			default: `''`,
			description: `The profile image.`,
		},
		{
			name: `profileVariant`,
			type: `string`,
			default: `'row'`,
			values: [
				`row`,
				`stack`,
				`avatar`,
			],
			description: `The profile face: row lays the photo beside the name, stack sets the name under the photo, and avatar hides the name. Anything else lays out as row.`,
		},
		{
			name: `showSettings`,
			type: `boolean`,
			default: `true`,
			description: `Shows the settings control on the rail.`,
		},
	],
	slots: [
		{
			name: `brand`,
			description: `A logo for the inner ui-nav-rail, drawn in place of the heading text.`,
		},
		{
			name: `default`,
			description: `Extra panel content below the rail.`,
		},
		{
			name: `footer`,
			description: `The drawer's footer, pinned under the body. It collapses when empty.`,
		},
	],
	cssVars: [
		{
			name: `--sidebar-width`,
			default: `min(100dvw, 26.25rem)`,
			description: `Width of a drawer. Narrower than the viewport, it leaves the page showing beside it, so a press there closes the drawer. The screen menu is the full width and does not read it.`,
		},
		{
			name: `--close-size`,
			default: `2.25rem`,
			description: `Disc of the overlay close button.`,
		},
		{
			name: `--close-hit-minimum`,
			default: `var(--hit-minimum)`,
			description: `Tap target of the overlay close button. It reaches past the disc and takes no layout.`,
		},
		{
			name: `--sidebar-rail-width`,
			description: `Width of the slim rail. The sheet reads it with no fallback.`,
		},
		{
			name: `--sidebar-rail-slim`,
			description: `Width of the slimmer collapse. The sheet reads it with no fallback.`,
		},
		{
			name: `--sidebar-shell-bg`,
			default: `color-mix(in oklab, var(--background-body, #080a10) 88%, transparent)`,
			description: `Fill of a drawer and the screen menu.`,
		},
		{
			name: `--sidebar-shell-blur`,
			default: `blur(1.25rem)`,
			description: `Backdrop filter of a drawer and the screen menu.`,
		},
		{
			name: `--sidebar-shadow-right`,
			default: `-8px 0 24px rgb(0 0 0 / 0.35)`,
			description: `Shadow when the drawer hangs on the right.`,
		},
		{
			name: `--sidebar-shadow-left`,
			default: `8px 0 24px rgb(0 0 0 / 0.35)`,
			description: `Shadow when the drawer hangs on the left.`,
		},
		{
			name: `--sidebar-float`,
			default: `0px`,
			description: `The gap that holds a docked rail or a drawer off its wall, whatever the look. It inherits, so a design sets it on an ancestor the sidebar and the page share. Unset, the panel sits flush. variant float sets it to --space-4. attached sets it to 0. The closed travel adds it.`,
		},
		{
			name: `--sidebar-attached-gap`,
			default: `var(--space-4)`,
			description: `How far attached holds the panel off the top and the bottom. The wall gap stays --sidebar-float, which attached sets to 0.`,
		},
		{
			name: `--sidebar-corner-open-top`,
			default: `var(--sidebar-shell-radius)`,
			description: `Radius of the attached panel's open top corner.`,
		},
		{
			name: `--sidebar-corner-open-bottom`,
			default: `var(--sidebar-shell-radius)`,
			description: `Radius of the attached panel's open bottom corner.`,
		},
		{
			name: `--sidebar-corner-wall-top`,
			default: `0px`,
			description: `Radius of the attached panel's wall top corner. The wall side meets the wall square.`,
		},
		{
			name: `--sidebar-corner-wall-bottom`,
			default: `0px`,
			description: `Radius of the attached panel's wall bottom corner.`,
		},
		{
			name: `--sidebar-float-bg`,
			default: `var(--background-panel, var(--background-body))`,
			description: `Fill of variant float and attached. It is the panel color, so the rail reads apart from the page under it.`,
		},
		{
			name: `--sidebar-edge-block-start`,
			default: `0px`,
			description: `Where the shell's block start sits. A layout that owns the corners sets it. Standalone chrome keeps 0.`,
		},
		{
			name: `--sidebar-edge-block-end`,
			default: `0px`,
			description: `Where the shell's block end sits. A layout that owns the corners sets it. Standalone chrome keeps 0.`,
		},
		{
			name: `--sidebar-clearance`,
			default: `var(--top-bar-clearance)`,
			description: `Room the body keeps at its top. Falls back to --top-bar-clearance. The body eases it, so beside a bar the rail's head can centre on the bar's centre line.`,
		},
		{
			name: `--sidebar-rail-bg`,
			default: `transparent`,
			description: `The docked rail's fill. The flyout shell falls back to transparent. A shell that shows the rail falls back to the page colour.`,
		},
		{
			name: `--sidebar-rail-backdrop`,
			default: `none`,
			description: `Backdrop filter of the docked rail.`,
		},
		{
			name: `--sidebar-shell-radius`,
			default: `0px`,
			description: `Corner radius of the docked rail. A floating layout sets the bar's radius.`,
		},
		{
			name: `--sidebar-shell-shadow`,
			default: `none`,
			description: `Shadow of the docked rail. Standalone chrome draws none.`,
		},
		{
			name: `--sidebar-move-dur`,
			default: `var(--duration-slow)`,
			description: `How long the panel's slide takes. Set it on the host. float and attached set their own: the slow spring in, the base ease-in out.`,
		},
		{
			name: `--sidebar-move-ease`,
			default: `var(--ease-out)`,
			description: `The curve of that move.`,
		},
	],
	events: [
		{
			name: `sidebar:change`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `sidebar:density`,
			data: {
				value: `string`,
			},
		},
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
	],
	methods: [
		{
			name: `open`,
			description: `Open the sidebar. It writes the open attribute back and emits sidebar:change.`,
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
			description: `Close the sidebar. It writes the open attribute back and emits sidebar:change.`,
		},
		{
			name: `toggle`,
			description: `Open the sidebar when it is closed, else close it. It counts as the reader's choice, so from then on defaultOpen leaves it alone in that mode: docked, or floating.`,
		},
		{
			name: `openSidebar`,
			description: `Open the sidebar, the same as open().`,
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
			description: `Open the sidebar growing out of an element's box, whatever its entrance. A docked rail, a drawer and the screen menu all take it. True when this call opened it; false when it was already open.`,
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
			description: `The reader closed the sidebar from its chrome: Escape, the scrim, a press outside, or the close button. This calls close.`,
		},
	],
	sections: [
		{
			title: `sidebar:toggle`,
			body: `Listens on the document bus. Optional \`detail.data.target\` is this host's \`id\`: when it is present and does not match, the event is ignored. An emit with no target still toggles every sidebar.`,
		},
		{
			title: `Navigation`,
			body: `The sidebar owns an inner \`ui-nav-rail\` and forwards its keys: \`heading\`, \`caption\`, \`items\` (top-level links), \`groups\` (categories), \`density\`, \`guides\`, search, profile and settings. The rail shows when \`heading\`, \`items\` or \`groups\` is set. The sliding selection pill is that rail's one glide pill. An element with \`slot="brand"\` on the sidebar is forwarded to the rail's \`brand\` slot and drawn in place of the heading text. \`data-brand\` is present while that row shows, and ui-app-layout hands the bar's brand to such a rail.`,
		},
		{
			title: `Variant`,
			body: `plain sits flush on its wall. float lifts a docked rail and a drawer off the wall, the top and the bottom by \`--sidebar-float\`, rounds them, fills them with \`--sidebar-float-bg\`, and sets a soft shadow under them. attached keeps the panel on its wall and holds it off the top and the bottom by \`--sidebar-attached-gap\`, with the open side rounded and the wall side square. Its corners are \`--sidebar-corner-open-top\`, \`--sidebar-corner-open-bottom\`, \`--sidebar-corner-wall-top\` and \`--sidebar-corner-wall-bottom\`. float and attached share the panel fill and the shadow, arrive on a slow spring, and leave on the shorter ease-in. The screen menu stays flush. An unknown variant falls back to plain.`,
		},
		{
			title: `Close button`,
			body: `An overlaying sidebar shows the drawer's close disc, a \`ui-close-button\` on the panel (ref \`close\`), named by \`closeLabel\`. \`closePlacement\` is inside (the default), edge, or outside, and only the drawer fit reads it. The screen menu keeps the close inside. An unknown value reads inside, and the sheet carries it as \`data-close-placement\`. inside sits in the top corner on the sidebar's wall. edge sits the close on the drawer's open edge, mostly outside it. outside puts it fully beyond that edge, \`--space-3\` away. Either way the close stops taking room at the top, so the content moves up and the body's top padding becomes \`--space-4\`. The close fades in after the drawer opens and wears the drawer's frosted fill. The docked flyout hides it, and so does \`closeButton: false\`. \`--close-size\` sets its disc, \`--close-hit-minimum\` its tap target, and \`::part(close)\` reaches its button. A drag that starts on it does not move the drawer.`,
		},
		{
			title: `Rail head`,
			body: `Beside a bar, the rail's head centres on the bar's centre line. The body's top padding is \`--sidebar-clearance\`, and it eases on \`--duration-slow\` and \`--ease-out\`, the bar's dock clock. The layout sets that clearance and zeroes the rail's own top padding, so the brand lines up with the bar.`,
		},
		{
			title: `Panel`,
			body: `The drawer's \`.drawer-body\` inside its panel holds the \`ui-nav-rail\`, which the sidebar draws through the drawer's \`bodyLead()\`, and the default slot. The body scrolls and pads, and keeps \`--sidebar-clearance\` at its top. The panel only slides and paints, and clips nothing, so the close can sit past its edge. Its reach is \`--sidebar-width\` as a drawer and \`--sidebar-rail-width\` or \`--sidebar-rail-slim\` docked, and the screen menu takes the whole width. A size the reader resizes to (\`resizable\`) wins over the docked and drawer widths.`,
		},
		{
			title: `Swipe`,
			body: `\`swipe\` (default true) lets a thin strip at the screen edge drag the closed sidebar open, and a drag on the open sidebar close it: the drawer's one drag, as \`swipeToOpen\` and \`dragToClose\`. The screen menu covers the screen, so it takes no strip. A swipe may start on the rail's links. A mouse press that starts on a rail link and drags becomes the browser's own link drag, so the rail stays put. A touch swipe from a link drags the rail, and a tap still follows the link. It never starts on the close or a field. With \`swipe\` false both drags are off and the strip is gone, so a closed sidebar never takes a tap at the screen edge.`,
		},
		{
			title: `Top layer`,
			body: `The drawer's sheet is the top layer while \`data-fit\` is \`drawer\` or \`screen\`: a scrim, a focus trap and Escape. Docked, it is the drawer's rail, fixed to its wall outside the top layer, with no scrim, no trap and no Escape. Crossing \`drawerBelow\` while open moves the one panel between the two without rebuilding the slotted content, and the trap goes with it. The host draws no box. The docked sheet takes the host's z-index, under the dock by default, so a page that sets \`z-index\` on the sidebar still ranks the rail.`,
		},
		{
			title: `Built on ui-drawer`,
			body: `\`UISidebar extends UIDrawer\` and keeps what a drawer has no idea of: the width ladder, the nav rail, density and its fold, \`defaultOpen\` and \`closeOnSelect\`. The fit drives the drawer: \`docked\` sets the drawer's \`docked\`, and \`drawer\` and \`screen\` float. \`side\` is the drawer's inline side, start or end, with left and right as aliases. The sidebar keeps its own words for the drawer's other keys: \`variant\` plain, float or attached, \`backdrop\` true or false and \`swipe\` for both drags. It answers \`sidebar:toggle\`, whose target is optional, and has a \`\\\` hotkey by default. It also emits the drawer's own events, and takes its other keys: \`size\` and \`resizable\`, \`handle\`, \`opener\`, and \`openFrom(element)\`.

A docked rail at its own width publishes no \`data-docked-size\`: ui-app-layout and a page read \`--sidebar-rail-width\` and \`--sidebar-rail-slim\`, and move their inset on the density fold's clock. A rail the reader resized publishes its size, which ui-app-layout reads into its rail.`,
		},
	],
	related: [
		`ui-drawer`,
		`ui-nav-rail`,
		`ui-app-layout`,
		`ui-nav-section`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `bc8e59c674bba4aa739be487a3673b90902837e9cf203cc3c643306f9cf6d361`,
			'index.css': `92b3b572eaa1ee759b7c3a64e3ec11f65f2543a29354d92e3eb030224c7a85e9`,
			'index.js': `4afd482e2419a6ddf8ecaafd1240db9bebbf0346ceeab08338b40d57797fca77`,
			'manifest.js': `206c931b2ffeb6c08211b6c2b7f292a96afa33521cc7c6600c6aa63e7f5bdf2f`,
		},
	},
};
export default manifest;
