/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tabs`,
	tag: `ui-tabs`,
	className: `UITabs`,
	dirName: `tabs`,
	version: `2.4.0`,
	description: `A row of tabs: press one to pick it from any number of options, and the strip scrolls when they do not fit. The strip is the track of a ui-scroll-area, which scrolls it on its axis and fades the edges that overflow. navStyle float, the default, lays the arrows over the strip as that area's overlay arrows: a frosted disc, a 10% wash of the text colour over a 3px blur. They come and go without moving anything, and a step lands clear of them. The arrow is sm, or xs on a sized strip or status blocks. fixed holds a track beside the frame: an idle arrow fades and shrinks out while its track closes, so the outline and fill glide, and the first show lands still. A fixed strip sets the area's arrowsBeside. PageUp and PageDown select the first and last enabled tab. ui-ternary-state is the 3-key preset on this component. CYCLE (hidden pointer walk) is ui-checkbox cycle, not a missing tabs mode. size sm and xs are forwarded onto each tab button so the button size rules apply. frame false is the open style: no outline, rule or fill round the strip, only the tabs and the indicator. An icon-only pill tab (item display icon) is a circle, and the indicator on it is that same circle. That strip is as wide as its circles. A strip with a word stays the full width of its box.`,
	examples: [
		{
			title: `Remote selection`,
			html: `<ui-tabs
  .state.contentMode=\${'remote'}
  .state.items=\${this.state.items}
  .state.activeIndex=\${this.state.active}
  @tabs:change=\${this.handleChange}></ui-tabs>`,
			js: `// tabs:change detail.data is id, previousId, collapsed.
// tabs:hover detail.data is id.
// tabs:toggle detail.data is id. It can be cancelled, and a cancelled toggle keeps the tab open.
// Remote draws no panel. The parent keeps the selected id.
static state = {
  active: 'profile',
  items: [
    {
      id: 'profile',
      label: 'Profile',
    },
    {
      id: 'plan',
      label: 'Plan',
    },
  ],
};
handleChange(domEvent) {
  this.state.active = domEvent.detail.data.id;
}`,
		},
		{
			title: `Owned panels`,
			html: `<ui-tabs
  .state.items=\${this.state.items}
  .state.activeIndex=\${this.state.active}
  @tabs:change=\${this.handleChange}>
  <section slot="profile">Name and avatar.</section>
  <section slot="plan">Solo or team.</section>
</ui-tabs>`,
			js: `// tabs:change detail.data is id, previousId, collapsed.
// Owned is the default. Each panel is a slot named with the item id.
static state = {
  active: 'profile',
  items: [
    {
      id: 'profile',
      label: 'Profile',
    },
    {
      id: 'plan',
      label: 'Plan',
    },
  ],
};
handleChange(domEvent) {
  this.state.active = domEvent.detail.data.id;
}`,
		},
		{
			title: `Stretch`,
			html: `<ui-tabs .state.indicatorMotion=\${'stretch'} .state.contentMode=\${'remote'} .state.items=\${this.state.items}></ui-tabs>`,
			js: `// The edge the indicator travels toward leads; the other catches up and settles.`,
		},
		{
			title: `Open`,
			html: `<ui-tabs .state.frame=\${false} .state.contentMode=\${'remote'} .state.items=\${this.state.items}></ui-tabs>`,
			js: `// frame false draws no outline or fill round the strip: the tabs and the pill stand alone.`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Visible options. Each { id, label, icon?, badge?, badgeTone?, badgeLabel? }. This is the arbitrary-N PICK surface. A new count reaches a tab when the strip is given a new items array, or when the write goes through the strip's own state. A nested write on the caller's own copy of the array does not.`,
			sample: [
				{
					id: `one`,
					label: `One`,
				},
				{
					id: `two`,
					label: `Two`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The option's id. activeIndex stores it, and the panel slot uses that name.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the tab. An icon-only tab keeps them as its accessible name.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `Glyph name. With a label the tab shows both. Alone, a pill tab is a circle.`,
				},
				{
					name: `badge`,
					type: `number|boolean|string`,
					optional: true,
					description: `A count above zero, true for a dot, or a word. 0, false and empty show none.`,
				},
				{
					name: `badgeTone`,
					type: `string`,
					optional: true,
					description: `The badge tone. Empty is accent.`,
				},
				{
					name: `badgeLabel`,
					type: `string`,
					optional: true,
					description: `What the tab's name says for the badge. Empty says the badge's own words. A dot says nothing without one.`,
				},
			],
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `Selected item id (name is historical; the value is an id, not a position).`,
			sample: `one`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'pill'`,
			description: `pill is the stadium strip. generic is the sliding fill plus the active bar. line has no tab background and no outline; the active bar is the only marker. blocks is the tracker square look. Empty is pill. Any other word is written and matches none of these looks.`,
			values: [
				`pill`,
				`generic`,
				`line`,
				`blocks`,
			],
		},
		{
			name: `toggleActive`,
			type: `boolean`,
			default: `false`,
			description: `Second click of the active tab collapses selection. The press first sends cancelable tabs:toggle { id }, and a cancelled toggle keeps the tab open. ui-ternary-state turns this on.`,
		},
		{
			name: `contentMode`,
			type: `string`,
			default: `'owned'`,
			description: `owned keeps the slotted content pane. remote announces the selection and draws no pane. Empty and any other word keep the pane.`,
			values: [`owned`, `remote`],
		},
		{
			name: `size`,
			type: `string`,
			default: `''`,
			description: `Empty keeps each variant's own box. sm and xs are forwarded onto each tab button, so the button size rules supply font, padding, and min block size. Any other word keeps the variant's own box. The sliding indicator measures the button, so it follows the box. The focus ring stays inside the strip: in the strip padding when framed, inside each tab when open.`,
			values: [
				``,
				`sm`,
				`xs`,
			],
		},
		{
			name: `join`,
			type: `string`,
			default: `'detached'`,
			description: `detached clips the open block's face in from both neighbours by --tab-block-gap, with the block radius. attached is flush, with no extra radius, and expands in place. Blocks only. Any other word is detached. The neighbours round the corners that face the open block, keyed on data-active. The clip is a clip-path of that face, so no box moves. It follows the selection at once, on a hover as on a press, while a resting pointer still holds the open size (data-sized). The clip eases over --duration-base with --ease-out. No block takes a margin. Under the time guide, every box and its ticks stay on the times they label, in both joins. Rides as data-join. ui-tracker owns the same key and forwards it to its strip.`,
			values: [`detached`, `attached`],
		},
		{
			name: `stripBorder`,
			type: `boolean`,
			default: `false`,
			description: `Paint a border on the strip. Default false. An open strip (frame false) draws none.`,
		},
		{
			name: `frame`,
			type: `boolean`,
			default: `true`,
			description: `false is the open style: the strip draws no frame, so no outline, stripBorder rule, fill or corner in any variant, and only the tabs and the indicator show on what is behind them. A pill strip also drops the inset that kept its tabs off the outline, so the strip is exactly its tabs and lines up with what sits beside it. --tab-strip-padding still sets one. The tabs then draw their focus ring inside the face (--tab-button-ring-offset), where the strip does not clip it. The host mirrors it as data-frame: framed or open.`,
		},
		{
			name: `channel`,
			type: `string`,
			default: `''`,
			description: `Optional. Also emits \`\${channel}:change\` so a sibling this.delegate()s — never findComponent.`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `horizontal lays the strip in a row. vertical lays it in a column and sets aria-orientation="vertical" on the tablist. Empty is horizontal. Any other word is written and matches neither layout. Arrows are Left/Right or Up/Down. Home and PageUp select the first enabled tab. End and PageDown select the last. Disabled, empty, and loading tabs are skipped.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `transition`,
			type: `string`,
			default: `'fade'`,
			description: `How the owned panel swaps. fade rises a few pixels. slide travels on the axis. reel travels further, tilts and shrinks. blur travels a short way and blurs. Empty and any other word fade.`,
			values: [
				`fade`,
				`slide`,
				`reel`,
				`blur`,
			],
		},
		{
			name: `slideAxis`,
			type: `string`,
			default: `'auto'`,
			description: `auto follows orientation: horizontal travels on x, vertical on y. x, y and diagonal name the axis. Empty and any other word follow orientation, as auto does.`,
			values: [
				`auto`,
				`x`,
				`y`,
				`diagonal`,
			],
		},
		{
			name: `indicatorMotion`,
			type: `string`,
			default: `'slide'`,
			description: `slide moves the indicator as one box. stretch moves its two edges apart: the edge it travels toward leads, the other catches up and settles. Empty and any other word are slide.`,
			values: [`slide`, `stretch`],
		},
		{
			name: `wheel`,
			type: `boolean`,
			default: `false`,
			description: `True: a horizontal wheel or a trackpad swipe over the tabs steps to the enabled tab beside, once per gesture, and stops at the first and the last, where the swipe goes on to the page. A box inside that can still scroll that way, the strip or a panel's own, scrolls first (WheelTrack yieldWheel). Under rtl a swipe to the right goes back. False listens for no wheel at all.`,
		},
		{
			name: `bar`,
			type: `boolean | null`,
			default: `null`,
			description: `The active bar on the sliding indicator. null is on for generic and line, and off for pill and blocks. true or false overrides the variant.`,
			values: [
				null,
				true,
				false,
			],
		},
		{
			name: `cap`,
			type: `string`,
			default: `''`,
			description: `Empty uses the variant default and sets no cap. start rounds the block-start corners. end rounds the block-end corners. Any other word sets no cap. An open strip has no frame to cap.`,
			values: [
				``,
				`start`,
				`end`,
			],
		},
		{
			name: `navigators`,
			type: `string`,
			default: `'auto'`,
			description: `auto, always or none. Any other word is auto. On a float strip the area draws the arrows: auto fades one out at a reached edge, always keeps both and disables the idle one, none draws neither. On a fixed strip the strip draws them: auto idles the arrow whose edge cannot scroll, always keeps both and disables the idle one, none draws neither. With none, a float strip and a fixed strip both show the thin scrollbar. Otherwise the area draws no scrollbar.`,
			values: [
				`auto`,
				`always`,
				`none`,
			],
		},
		{
			name: `scrollAlign`,
			type: `string`,
			default: `'nearest'`,
			description: `Where a middle tab lands when it changes, including a change from code. nearest moves only to reveal it. center parks it mid-window. Any other word is nearest. The first tab aligns to the start and the last to the end.`,
			values: [`nearest`, `center`],
		},
		{
			name: `navStyle`,
			type: `string`,
			default: `'float'`,
			description: `float lays a round disc over the strip's edges. default and float-circle are that same disc. float-rounded and float-square change the disc's corner. float-open draws no disc and no frost, and the chevron casts a shadow. fixed gives each arrow a track beside the frame. Anything else is the round float disc. The arrow is sm, or xs on a sized strip or status blocks. ui-tracker forwards its own navStyle here.`,
			values: [
				`float`,
				`float-rounded`,
				`float-square`,
				`float-open`,
				`fixed`,
			],
		},
		{
			name: `overflow`,
			type: `string`,
			default: `'scroll'`,
			description: `scroll keeps the tabs that do not fit on the strip. menu folds them into a More menu at the strip's end, and a pick activates that tab the way an arrow key does. Any other word scrolls. The active tab, the tab stop, a tab being switched to and the focused tab always show. The blocks variant and a time-guide strip keep scrolling. Setting the time-guide flag clears a fold at once. Navigators, the scrollbar and the fade are off while the menu is up. Print shows every tab.`,
			values: [`scroll`, `menu`],
		},
		{
			name: `moreLabel`,
			type: `string`,
			default: `'More tabs'`,
			description: `The More button's tooltip and name.`,
		},
		{
			name: `foldedIds`,
			type: `Array<string>`,
			default: `[]`,
			description: `The ids in the More menu. The strip writes them from the tabs that do not fit. A replace that leaves the key out reads as none.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `(named by item id)`,
			description: `Owned mode: one pane per item id.`,
		},
	],
	cssVars: [
		{
			name: `--tab-nav-radius`,
			default: `var(--radius-md)`,
			description: `Corner radius of a fixed strip's arrows. The default keeps them a rounded square in every theme.`,
		},
		{
			name: `--tab-nav-size`,
			default: `1.375rem`,
			description: `The box of a fixed strip's arrow.`,
		},
		{
			name: `--tab-nav-inset`,
			default: `var(--tab-strip-inset)`,
			description: `How far a float arrow sits in from the frame's edge.`,
		},
		{
			name: `--tab-nav-disc`,
			default: `light-dark(oklch(1 0 0 / 0.75), oklch(0 0 0 / 0.55))`,
			description: `The tint of a float arrow's disc: translucent white in a light theme and translucent black in a dark one, the far end of the scale from the chevron, so the chevron reads over the tab words under it.`,
		},
		{
			name: `--tab-bar-inset`,
			default: `0.35rem`,
			description: `How far the bar under the active tab stays off the tab's two ends. A generic or line strip draws the bar, and so does any strip with bar true. 0 runs it the tab's whole length, which ui-metro sets for its pivots.`,
		},
		{
			name: `--tab-strip-padding`,
			default: `0.25rem`,
			description: `The room round a strip's tabs. On a pill strip it is the inset all round, which the pill keeps too: 0.25rem, or none with frame false. The pill takes its tab's measured edges across the strip, in either orientation, so it fits its tab however the strip is padded. On a horizontal generic or line strip it is the room at the two ends, var(--space-2) unless set. ui-metro sets 0, so its pivots start on its heading's edge.`,
		},
		{
			name: `--tab-strip-gap`,
			default: `var(--space-1)`,
			description: `The room between the tabs of a horizontal generic or line strip. A blocks strip reads it too, and has no room unless it is set. A pill strip and a vertical strip keep their own.`,
		},
		{
			name: `--tab-strip-button-padding`,
			default: `var(--space-3) var(--space-5)`,
			description: `The padding of each tab in a horizontal generic or line strip that has no size. A sized strip takes the button size's padding, and a pill, a blocks and a vertical strip keep their own.`,
		},
		{
			name: `--tab-pill-radius`,
			default: `999px`,
			description: `The corner of a horizontal pill's tabs and its indicator. Unset it is the stadium. An icon-only pill is a circle either way.`,
		},
		{
			name: `--tab-strip-overflow`,
			default: `auto`,
			description: `How the strip axis overflows. hidden leaves the arrows and the keyboard as the only way to scroll. It reaches the scrolling box through ui-scroll-area's --scroll-area-overflow.`,
		},
		{
			name: `--tab-strip-width`,
			default: `auto`,
			description: `The width of a vertical strip's column beside its panes. A rail of icons sets a narrow one. A remote strip has no pane column and takes the host's width.`,
		},
		{
			name: `--tabs-top-inset`,
			default: `0px`,
			description: `Extra room above a vertical strip's first tab, for a strip that runs up under a window bar, as a modal's tabs do when the modal drops its body padding. Kept on phones, where the strip narrows to its icons.`,
		},
		{
			name: `--tab-strip-border`,
			default: `1px solid color-mix(in oklch, var(--text-main) 10%, transparent)`,
			description: `The outline of a pill strip's frame, vertical or horizontal. none drops it, for a rail that reads as part of the page.`,
		},
		{
			name: `--tab-frame-fill`,
			default: `color-mix(in oklch, var(--background-panel, Canvas) 72%, transparent)`,
			description: `The fill of a pill strip's frame, vertical or horizontal. A host sets it to draw the track as dark glass.`,
		},
		{
			name: `--tab-frame-blur`,
			default: `var(--slight-glass-filter)`,
			description: `The frost behind a pill strip's frame, a backdrop filter such as blur(0.875rem) saturate(1.3).`,
		},
		{
			name: `--tab-strip-radius`,
			default: `0.75rem`,
			description: `The corner of a vertical pill strip's outline.`,
		},
		{
			name: `--tab-cap-radius`,
			default: `var(--radius-lg, 0.75rem)`,
			description: `The radius of the corners cap rounds: the block-start pair for start, the block-end pair for end.`,
		},
		{
			name: `--tab-button-pad-size`,
			default: `0.45rem 0.9rem`,
			description: `The padding of a pill strip's tabs while the strip has no size. A vertical pill strip's default is 0.55rem 0.75rem. ui-ternary-state sets it.`,
		},
		{
			name: `--tab-indicator-fill`,
			default: `color-mix(in oklab, var(--teal) 8%, transparent)`,
			description: `The fill of the sliding indicator. A pill's default is a 12% mix of the text ink. A change of fill eases, and the line and blocks variants draw none. ui-ternary-state and ui-changelog-release tint it by tone.`,
		},
		{
			name: `--tab-indicator-border`,
			default: `color-mix(in oklab, var(--teal) 28%, transparent)`,
			description: `The colour of the indicator's 1px border. A pill's default is a 10% mix of the text ink. The line and blocks variants draw none.`,
		},
		{
			name: `--tab-bar-color`,
			default: `var(--teal)`,
			description: `The colour of the active bar on the indicator: along its foot in a horizontal strip, along its start edge in a vertical one. bar sets whether it shows.`,
		},
		{
			name: `--tab-content-gap`,
			default: `0.75rem`,
			description: `The room above the content pane. The pane takes it, with its padding, corner and fill, only while the tabs carry content.`,
		},
		{
			name: `--tab-content-padding`,
			default: `1rem`,
			description: `The padding inside the content pane.`,
		},
		{
			name: `--tab-content-radius`,
			default: `0.75rem`,
			description: `The corner of the content pane.`,
		},
		{
			name: `--tab-content-bg`,
			default: `transparent`,
			description: `The fill of the content pane.`,
		},
	],
	events: [
		{
			name: `tabs:change`,
			data: {
				id: `string`,
				previousId: `string`,
				collapsed: `boolean`,
			},
		},
		{
			name: `tabs:hover`,
			data: {
				id: `string`,
			},
		},
		{
			name: `tabs:toggle`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [
		{
			title: `Arbitrary-state / ternary mapping`,
			body: `\`ui-tabs\` is the PICK machine for arbitrary N. \`ui-ternary-state\` is the 3-key preset (positive / negative / neutral, pill, \`toggleActive\`) on this component. Do not add a third pick control for "arbitrary states like ternary" — that request is this tag with \`items\`.`,
		},
		{
			title: `CYCLE vs PICK`,
			body: `These controls look similar (a box or a chip that holds a value) and are not the same machine.

- **CYCLE** — one control; click advances an ordered pointer. The other states are hidden. \`ui-checkbox\` (\`cycle: 'binary' | 'tri' | 'quad'\`) is this machine. \`ui-switch\` is a paint/role preset of it. \`ui-tri-state-checkbox\` is a second cycle with a different 3-set (\`null → false → true\`), not \`cycle:'tri'\`.
- **PICK** — N options stay visible; click selects one. \`ui-tabs\` is this machine for arbitrary N. \`ui-ternary-state\` is the 3-key preset on \`ui-tabs\` (pill, \`toggleActive\`). \`ui-radio-group\` / \`ui-toggle-group\` are also pick, with different ARIA hosts.

There is no shared root component. An undocumented equivalence reads as a missing tag — it is not. Anyone wanting "an arbitrary-state component like ternary" wants \`ui-tabs\`.`,
		},
		{
			title: `Scroll`,
			body: `The strip is the track of a \`ui-scroll-area\`, which scrolls it on the strip axis. \`overflow\` menu folds the tabs that do not fit into a More menu instead. Status blocks and a time-guide strip keep scrolling, and setting the time-guide flag clears a fold at once. The frame round it is that area's own host. The frame does not scroll, so a pill's outline, a rail's, the \`stripBorder\` rule, the fill and the corner radius sit on it, and it clips the tabs to its corners. \`frame: false\`, the open style, draws none of them. Padding, gap and the sliding indicator stay on the strip and scroll with the tabs. \`--tab-strip-overflow\` (default \`auto\`) is how the strip axis overflows: \`hidden\` leaves the arrows and the keyboard as the only way to scroll. There is no scroll-snap: proximity snap holds a smooth scroll on a snap point, so the window jumps and the last tab stops short of the edge. A scroll from code calls \`scrollTo({ behavior: 'smooth' })\`. Reduced motion uses \`instant\`. While that scroll is in flight the pending destination is the resting offset, so a second press starts from where it will land. The first tab aligns to the start and the last to the end, which keeps the strip padding in view. A middle tab uses \`scrollAlign\`.

\`navStyle\` float, the default (\`default\` names it too), draws the arrows as the frame's ui-scroll-area overlay arrows. The disc is translucent black in a dark theme and translucent white in a light one, over a 3px blur, so the chevron stands off the words that scroll under it. An arrow comes and goes without moving the frame, and a step or a tab brought into view lands clear of it. The arrow is sm, or xs on a sized strip or status blocks. \`float-circle\` is that disc. \`float-rounded\` and \`float-square\` change the corner. \`float-open\` draws no disc and no frost, and the chevron casts a shadow. Anything else is float-circle. \`fixed\` gives each arrow a track beside the frame. An idle arrow fades and shrinks out while its track closes, so the outline and fill glide, and it springs back in as the track opens. The first show lands still: motion waits until the first edges have painted. A fixed strip sets the area's \`arrowsBeside\`, so a box resting at its end stays there when an arrow changes the frame's size.

\`navigators\` \`auto\` fades a float arrow out at a reached edge, and on a fixed strip idles the arrow whose edge cannot scroll. \`always\` keeps both and disables the idle one. \`none\` draws neither. A float strip and a fixed strip then show the thin scrollbar; otherwise the area draws no scrollbar. A press scrolls one view of the strip and lands so that only tabs that were not fully shown come in. A resize puts the active tab back instantly while the strip still rests on its last alignment. A press or another scroll leaves that alignment. The mount alignment is instant too. A later \`activeIndex\` change eases that tab into view.

An edge that overflows fades, inside the frame's outline, so a pill's outline, a rail's and the \`stripBorder\` rule stay whole to the edge. It is the area's adaptive fade: none at the edge the strip rests on, and stronger as the strip scrolls away from it. The strip keeps no extra room under the fade. A strip with nothing to scroll passes the wheel on to the page, and so does a wheel across the strip's axis.

Arrow keys move to the next enabled tab. Home and PageUp select the first enabled tab. End and PageDown select the last. Disabled, empty, and loading tabs are skipped. The tablist sets \`aria-orientation\`. The owned pane is \`role="tabpanel"\`. Each tab's inner button sets \`ariaControlsElements\` to that pane, including a tab added after mount. The pane's \`ariaLabelledByElements\` is the active \`ui-tab-button\` host, and empty when the strip is remote or collapsed. On a fixed strip the vertical arrows are centered in the column. \`focus(options)\` moves focus to the tab that holds the Tab stop, the selected tab, or the first enabled tab when none is selected, and takes the options a native focus() takes.

On a fixed strip, previous and next are each a \`ui-arrow-button\` (size \`xs\`) in a cell. The cell carries \`part="nav-start"\` or \`part="nav-end"\`. \`--tab-nav-radius\` is its corner and \`--tab-nav-size\` its box. Set only custom properties on the cell. The tooltip names the arrow. A float strip hides those cells and the area draws the arrows: \`--tab-nav-disc\` tints the disc and \`--tab-nav-inset\` sets how far in it sits. When an arrow's edge is reached while it has focus, focus moves to the other arrow. In blocks, the outer blocks drawn whole carry \`data-edge-start\` and \`data-edge-end\` and take the rounded corners.`,
		},
		{
			title: `Indicator motion`,
			body: `The indicator follows the active tab through MovingIndicator, which writes its offsets, its size and the room to the strip's far edge, and marks the way each move goes on data-travel-inline and data-travel-block. slide eases one edge and the size. stretch places the indicator by both edges and gives each its own clock from the stretch tokens: the edge it travels toward leads, the other starts late, catches up and lands a touch past its mark, so a long jump reaches across the tabs between and arrives squashed. On line it is the underline that reaches. A tone change (ui-ternary-state) still eases the fill. Every move time is a duration token, so under reduced motion the indicator lands at once and only the colour eases. The first show, a resize and an orientation flip land with no transition. line shares generic's geometry, so its bar sits under the active tab. An icon-only pill sets data-icon-pill and the indicator takes both axes from the measured box, unrounded (fit 'exact'). ui-ternary-state's icon plates are that tab: they do not size a circle of their own. The strip re-declares --tab-button-padding, so a host token never reaches the face.`,
		},
		{
			title: `Host dataset`,
			body: `Always emit \`tabs:change { id, previousId, collapsed }\`. Host \`dataset.variant\` / \`dataset.content\` / \`dataset.orientation\` / \`dataset.join\` / \`dataset.frame\` mirror the strip. \`rowState\` passes variant, orientation, join, the time-guide flag and \`sized\` to each button, which reflects them on its own host. Tracker sets \`data-time-guide\` on this host.`,
		},
		{
			title: `Toggle and hover`,
			body: `With \`toggleActive\`, a press on the open tab sends cancelable \`tabs:toggle { id }\` before it closes the tab. A cancelled toggle leaves the tab open and sends no \`tabs:change\`. ui-tracker cancels it for a block a hover opened, so that press picks the block. \`tabs:hover { id }\` sends once per tab the pointer comes onto. A touch is no hover, so a tap sends none.

While a mouse or a pen rests on a \`blocks\` strip, nothing moves under it. The block that had the open size when the pointer came in keeps it (\`sized\`, \`data-sized\` on the button), a block opened meanwhile takes the open look at its resting size, and the strip does not scroll to it. When the pointer leaves, the open block takes its size and the strip brings it into view. The open size follows \`data-sized\`. The detached split does not: the clip and the corners beside it follow the selection at once. Other variants have no open size and do not hold.`,
		},
		{
			title: `Print`,
			body: `Paper does not scroll, so every tab is on the page. A horizontal strip wraps its tabs inside the frame, and a strip sized by its tabs keeps its one row. Nothing is clipped to the frame. The sliding indicator and the fixed arrows stay on the screen, and the active tab carries a 2px rule of its own in \`--tab-bar-color\`: under it on a horizontal strip, at its start on a vertical one. It is a border, because paper drops backgrounds and shadows.`,
		},
	],
	related: [
		`ui-scroll-area`,
		`ui-arrow-button`,
		`ui-tab-button`,
		`ui-tracker`,
		`ui-ternary-state`,
	],
	author: `Universal Web`,
	date: `2026-11-24`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `0b564855ad7f25bf9293ea597a2449a9d2e855cb2632cab3932c93d172c55cd2`,
			'index.css': `783214625fabdab586cacde3ccba2ac51d639242317a499ca9719ac1358e1f70`,
			'index.js': `a6089dc21275309c550faf9249f8695e9b783ea1f015f1be5b23cf028334978d`,
			'manifest.js': `aaafea2e6d5bd2bfbcd089ffb350c677d3059a9b1e3724e1efe24ed8bb9f057c`,
		},
	},
};
export default manifest;
