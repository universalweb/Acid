/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `nav-rail`,
	tag: `ui-nav-rail`,
	className: `UINavRail`,
	dirName: `nav-rail`,
	version: `1.4.7`,
	description: `Vertical navigation rail. Groups of collapsible link lists (ui-nav-group → ui-collapsible + ui-nav-link). The list scrolls inside ui-scroll-area, and slim draws no scrollbar. The active link's fill is one glide pill that slides from the last active link to the next on the stretch clocks, leaves while that link sits in a closed group, and lands on it again as the list resizes. The hover is a second glide pill on the fast pace that glides to the link under the pointer, else the link the keys reached, at any depth of the groups (HoverPill); the links paint no hover of their own. There is no ui-panel-menu tag.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-nav-rail
  .state.heading=\${this.state.heading}
  .state.groups=\${this.state.groups}
  @nav-rail:select=\${this.handleSelect}
  @nav-rail:toggle=\${this.handleToggle}></ui-nav-rail>`,
			js: `// nav-rail:select detail.data is id, href, item.
// nav-rail:toggle detail.data is id, open.
static state = {
  heading: 'Library',
  picked: '',
  groupOpen: false,
  groups: [
    {
      id: 'layout',
      label: 'Layout',
      open: true,
      items: [
        {
          linkId: 'surface',
          label: 'Surface',
          href: '/surface',
        },
        {
          linkId: 'stack',
          label: 'Stack',
          href: '/stack',
        },
      ],
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}
handleToggle(domEvent) {
  this.state.groupOpen = domEvent.detail.data.open;
}`,
		},
	],
	attributes: [
		{
			name: `groups`,
			type: `array`,
			default: `[]`,
			description: `Accordion groups. Nested groups expand via collapsible:group-open.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The group id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The heading.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph on the heading.`,
				},
				{
					name: `open`,
					type: `boolean`,
					optional: true,
					description: `Expanded.`,
				},
				{
					name: `count`,
					type: `number`,
					optional: true,
					description: `A badge on the heading. 0 draws none.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `Child rows. A row with items is a nested group. Any other row is a link.`,
				},
				{
					name: `collapsible`,
					type: `boolean`,
					optional: true,
					description: `False draws the label as an overline and shows every row.`,
				},
			],
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Top-level links above the groups, in a group item's shape: { linkId, label, href, icon, active, count }.`,
			sample: [
				{
					linkId: `home`,
					label: `Home`,
					icon: `house`,
					href: `#home`,
					active: true,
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
			fields: [
				{
					name: `linkId`,
					type: `string`,
					optional: true,
					description: `The row id.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The row label.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The address.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The current page.`,
				},
				{
					name: `count`,
					type: `number`,
					optional: true,
					description: `A badge. 0 draws none.`,
				},
			],
		},
		{
			name: `showSearch`,
			type: `boolean`,
			default: `true`,
			description: `Search field chrome. Optional chrome.`,
		},
		{
			name: `showBrand`,
			type: `boolean`,
			default: `true`,
			description: `Brand/heading chrome. Optional chrome.`,
		},
		{
			name: `guides`,
			type: `boolean`,
			default: `false`,
			description: `Draws a guide down each open group, under its icon, coloured per level. The rail passes it to every group, and a group hands it down its levels. A slim rail folds the guides away.`,
		},
		{
			name: `density`,
			type: `string`,
			default: `'full'`,
			description: `full or slim. Slim is the icon rail. The change folds instead of snapping (see Density fold). Empty is full. Any other word is full. Reflects as data-density. Each top-level link and each group receives it as rail, and a density change re-merges both lists.`,
			values: [`full`, `slim`],
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The brand words. Empty, or showBrand false, leaves them out. A slotted brand stands in for them.`,
			sample: `UWC`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `The line under the brand words. Empty leaves it out. It stays when a slotted brand replaces the heading.`,
		},
		{
			name: `query`,
			type: `string`,
			default: `''`,
			description: `The search field's text. Typing writes it, and the rail emits nav-rail:search with that text. It does not filter the links.`,
		},
		{
			name: `searchPlaceholder`,
			type: `string`,
			default: `'filter…'`,
			description: `Placeholder of the search field.`,
		},
		{
			name: `showDensityToggle`,
			type: `boolean`,
			default: `true`,
			description: `The control that folds the rail between full and slim. false leaves it out.`,
		},
		{
			name: `showProfile`,
			type: `boolean`,
			default: `false`,
			description: `The profile button in the foot. false leaves it out.`,
			sample: true,
		},
		{
			name: `profileName`,
			type: `string`,
			default: `''`,
			description: `The name on the profile button, and its accessible name when aria.label is empty. Empty says Profile.`,
			sample: `Ada Lovelace`,
		},
		{
			name: `profileCaption`,
			type: `string`,
			default: `''`,
			description: `The line under the profile name. Empty leaves it out. profileVariant avatar hides it with the name.`,
		},
		{
			name: `profileSrc`,
			type: `string`,
			default: `''`,
			description: `The profile photo. Empty shows the initials of profileName.`,
			sample: `/images/robot-frien.jpg`,
		},
		{
			name: `profileVariant`,
			type: `string`,
			default: `'row'`,
			description: `row lays the photo beside the name. stack wraps the name under the photo. avatar hides the name and the caption. Empty is row. Any other word is set on the foot and lays out as the row.`,
			values: [
				`row`,
				`stack`,
				`avatar`,
			],
		},
		{
			name: `showSettings`,
			type: `boolean`,
			default: `true`,
			description: `The settings button in the foot. false leaves it out. The foot hides when the profile and the settings are both off.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes on the profile button. The name is profileName, or Profile. aria.label overrides it. The heading, the density toggle and Settings stay separate.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The profile button name. Empty keeps profileName, then Profile.`,
				},
			],
		},
	],
	slots: [
		{
			name: `brand`,
			description: `A logo drawn in place of the heading text. The caption stays under it, and the slim rail folds it away with the heading.`,
		},
	],
	cssVars: [
		{
			name: `--density-hit`,
			default: `var(--hit-minimum)`,
			description: `Face of the density toggle.`,
		},
		{
			name: `--nav-rail-padding-block-start`,
			default: `1.25rem`,
			description: `Room above the rail's inner frame. A layout that places the rail's head itself sets it to 0. Falls back to 1.25rem.`,
		},
	],
	events: [
		{
			name: `nav-rail:select`,
			data: {
				id: `string`,
				href: `string`,
				item: `object`,
			},
		},
		{
			name: `nav-rail:toggle`,
			data: {
				id: `string`,
				open: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Grouped navigation`,
			body: `There is no \`ui-panel-menu\` tag. Nested groups use \`ui-nav-rail\` + \`ui-nav-group\` (accordion nested groups; exclusive expand via \`collapsible:group-open\`).

Do not use \`ui-nav-section\` for this — that is the horizontal hover mega-nav.

- \`ui-nav-rail\`
- \`ui-nav-group\`
- not on the row — rows are href-centric \`ui-nav-link\`

Policy gaps (do not mint a tag to close them):

1. **Row kind.** \`ui-nav-link\` is href-centric. \`ui-menu-item\` is the command/kbd/danger row. Items that fire a command rather than navigate still belong on \`ui-menu-item\` (inside a menu), not a new nav row.
2. **Chrome.** \`ui-nav-rail\` has search, brand, and density. A bar of links does not. Leave those keys off (\`showSearch: false\`, \`showBrand: false\`) when the rail should not show that chrome.`,
		},
		{
			title: `Top-level links`,
			body: `\`items\` puts links straight in the rail, above every group, with no category header. Each entry has a group item's shape (\`linkId\`, \`label\`, \`href\`, \`icon\`, \`active\`, \`count\`) and renders as a \`ui-nav-link\`, so selecting one fires \`nav-rail:select\` like a grouped link.

Use \`items\` alone for a flat app menu, or with \`groups\` for primary links above the categories. In the slim rail a top-level link shows only its icon and navigates on click; it has no flyout. The links block is left out while \`items\` is empty.`,
		},
		{
			title: `Brand logo`,
			body: `Put an image in the \`brand\` slot to show a logo instead of the heading text. Keep \`heading\` set: it still turns the brand row on, and the slot only replaces how it is drawn. Give the image its own \`alt\`, since the heading text is left out and is not read out. The \`caption\` stays under the logo.

\`\`\`html
<ui-nav-rail .state.heading=\${'Acme'} .state.caption=\${'Console'} .state.items=\${items}>
  <img slot="brand" src="/images/logo.svg" alt="Acme" height="40">
</ui-nav-rail>
\`\`\`

The logo is start-aligned and keeps its aspect ratio; size it with its own \`block-size\`. The slim rail folds it away sideways, with the heading. Inside \`ui-sidebar\`, put the image on the sidebar: it forwards the slot to its rail.`,
		},
		{
			title: `Density toggle and Settings`,
			body: `Both are \`ui-icon-button\`, named by their tooltip. \`--density-hit\` sets the toggle's face and \`::part(density)\` reaches its button. Settings is 2rem at every width. The profile is the rail's own button: it is a pressable surface, not an icon action.`,
		},
		{
			title: `List scroll`,
			body: `The groups and the top-level links scroll inside a ui-scroll-area. Its adaptive edge fades show there is more. Slim sets the area's scrollbar to none, so no bar sits over the icons. Full keeps the thin bar.`,
		},
		{
			title: `Guides`,
			body: `\`guides\` draws a line down each open group, centred under that group's icon, in a colour of its own for each level. The level that holds the active link lights up. A slim rail folds the room and the line away with the density fold.`,
		},
		{
			title: `Density fold`,
			body: `Full to slim and back is one motion, not a snap. The rail's inner frame eases the registered \`--nav-fold\` from 0 to 1 on \`--nav-fold-duration\` (\`--duration-slow\`) and \`--nav-fold-ease\` (\`--ease-out\`), and derives \`--nav-icon-size\` from it, so the icons grow from 1rem to \`--nav-icon-size-slim\` (1.5rem). Tune those tokens on the host; a transition a page sets on the host does not touch the fold. The rail does not set its own width: its container narrows it, as \`ui-sidebar\` does with \`--sidebar-rail-slim\`. In a box that stays wide, slim icons sit in a hit-target column at the start. Links and group triggers blend their padding and height by the fold and slide their icon to the centre of the slim row. Their words stay in flow and fade out fast, then fade back in after \`--nav-fold-fade\`, so the text keeps naming the icon-only rows. The brand and profile words fold sideways and fade; the search row folds shut (the core \`[data-collapse]\` disclosure) and turns inert; an open group body folds shut and leaves the tab order. The density toggle rides the row's end until the slim row is narrower than it, then stays centred. A foot with a profile stacks avatar over settings once the fold ends; a lone settings button slides to the centre. \`ui-sidebar\` animates its width on the same timing. Reduced motion lands every part in the first frame. Detail: \`docs/library/styles/nav-fold.md\`.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d339a9c6a9aeb319306e2b0150a594c7bfb9e33c2ceb9880cb18574d97acef16`,
			'index.css': `f00a16eea068fd1d885db834ab262662f400f0dfd51f918f679659b2bae9e104`,
			'index.js': `0883677702717347241a0bc0c53d2dcfa5867e4e35b1f6cc9e59491d47065afe`,
			'manifest.js': `f519c6ab64faa6809603347dd4e9f14c030b945d9e12fa803b72440c23617bd2`,
		},
	},
};
export default manifest;
