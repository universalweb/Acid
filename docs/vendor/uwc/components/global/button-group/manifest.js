/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `button-group`,
	tag: `ui-button-group`,
	className: `UIButtonGroup`,
	dirName: `button-group`,
	version: `2.0.5`,
	description: `ui-button-group — visually attaches buttons into one segmented control (shared edges, squared inner corners, inset hairline seams). items renders the rows and hides the default slot. An entry with icon and no face text is a ui-icon-button. Any other entry is a ui-button, including an icon-only face (leadicon, no text). variant, tone, size, fill, iconSize, and hoverVariant on the group fill a row that omits that key. hoverVariant defaults to empty. radius is square, rounded, or circle and sets the end caps. Empty is rounded. circle: true is circle. A row that sets radius or circle keeps it. Size is xs, sm, md, or lg, the same steps as ui-button. fill inset grows a core on an icon row. iconSize overrides the glyph only. An empty items list shows slotted buttons. Do not mix both. Presentation only — no selection state (that is ui-toggle-group). A row click emits button-group:click { index, value } when that row emits button:click or icon-button:click. Disabled and loading rows stay silent.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-button-group>
    <ui-button>Day</ui-button>
    <ui-button>Week</ui-button>
  </ui-button-group>
  <ui-button-group .state.variant=\${'solid'} .state.tone=\${'primary'} .state.items=\${[
    { text: 'Day', value: 'day' },
    { icon: 'settings', tooltip: 'Settings', value: 'settings' },
  ]}></ui-button-group>`,
			js: `  import { UIButtonGroup } from './index.js';
  const host = new UIButtonGroup({
    variant: 'solid',
    tone: 'primary',
    items: [
      { text: 'Day', value: 'day' },
      { icon: 'settings', tooltip: 'Settings', value: 'settings' },
    ],
  });
  document.body.append(host);`,
		},
		{
			title: `Edge`,
			html: `<ui-button-group
  .state.edge=\${'bottom'}
  .state.variant=\${'ghost'}
  .state.items=\${this.state.actions}
  @button-group:click=\${this.handleAction}></ui-button-group>`,
			js: `// button-group:click detail.data is index and value.
static state = {
  picked: '',
  actions: [
    {
      text: 'Report',
      value: 'report',
    },
    {
      text: 'Rerun',
      value: 'rerun',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Iris`,
			html: `<div data-direction="row" data-wrap data-gap="sm">
  <ui-button-group .state.variant=\${'outline'} .state.hoverVariant=\${'iris'} .state.items=\${this.state.ranges}></ui-button-group>
  <ui-button-group .state.variant=\${'outline'} .state.hoverVariant=\${'iris'} .state.items=\${this.state.marks}></ui-button-group>
</div>`,
			js: `static state = {
  ranges: [
    {
      text: 'Day',
      value: 'day',
    },
    {
      text: 'Week',
      value: 'week',
    },
    {
      text: 'Month',
      value: 'month',
    },
  ],
  marks: [
    {
      icon: 'bold',
      tooltip: 'Bold',
      value: 'bold',
    },
    {
      icon: 'italic',
      tooltip: 'Italic',
      value: 'italic',
    },
    {
      icon: 'underline',
      tooltip: 'Underline',
      value: 'underline',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Row state objects, plus an optional value and key. key names the row when values can repeat; otherwise the value does, then the position. An entry with icon and no face text renders ui-icon-button. Any other entry renders ui-button, including leadicon with no text. A non-empty list hides the default slot. Do not mix items and slotted buttons.`,
			sample: [
				{
					text: `Day`,
					value: `day`,
				},
				{
					text: `Week`,
					value: `week`,
				},
			],
			fields: [
				{
					name: `key`,
					type: `string`,
					optional: true,
					description: `Names the row when values can repeat. Empty lets the value name it, then the position.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The row value on button-group:click. It names the row when key is absent.`,
				},
				{
					name: `text`,
					type: `string`,
					optional: true,
					description: `Face words. A row with an icon and no face words is a ui-icon-button.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name. With no text, leadicon, or trailicon, the row is a ui-icon-button.`,
				},
				{
					name: `leadicon`,
					type: `string`,
					optional: true,
					description: `A glyph before the words. It keeps the row a ui-button.`,
				},
				{
					name: `trailicon`,
					type: `string`,
					optional: true,
					description: `A glyph after the words. It keeps the row a ui-button.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `Hover content. An icon row with no words is named by it.`,
				},
				{
					name: `variant`,
					type: `string`,
					optional: true,
					description: `The row variant. A set key wins over the group.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The row tone. A set key wins over the group.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `xs, sm, md, or lg. A set key wins over the group.`,
				},
				{
					name: `fill`,
					type: `string`,
					optional: true,
					description: `The row fill. inset grows a core on an icon row. A set key wins over the group.`,
				},
				{
					name: `iconSize`,
					type: `string`,
					optional: true,
					description: `The glyph size. A set key wins over the group.`,
				},
				{
					name: `hoverVariant`,
					type: `string`,
					optional: true,
					description: `The hover face. A set key wins over the group.`,
				},
				{
					name: `radius`,
					type: `string`,
					optional: true,
					description: `square, rounded, or circle. A row that sets it keeps it.`,
				},
				{
					name: `circle`,
					type: `boolean`,
					optional: true,
					description: `Circle caps. A row that sets it keeps it.`,
				},
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `''`,
			description: `Paint forwarded to a row that does not set variant. Empty leaves each row on its component default. Any other word is set on the row.`,
			values: [
				``,
				`solid`,
				`outline`,
				`ghost`,
				`link`,
				`icon`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `Paint forwarded to a row that does not set tone. Empty leaves each row on its component default. Any other word is set on the row.`,
			values: [
				``,
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `''`,
			description: `Paint forwarded to a row that does not set size. The face changes. Empty leaves each row on its component default. Any other word is set on the row.`,
			values: [
				``,
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `''`,
			description: `End-cap radius. square is no corner. circle is a pill. Empty and rounded are the slight corner. data-radius on the cluster. A row that sets radius or circle keeps its own. Any other word is the slight corner.`,
			values: [
				``,
				`square`,
				`circle`,
			],
		},
		{
			name: `circle`,
			type: `boolean`,
			default: `false`,
			description: `True is data-radius circle.`,
		},
		{
			name: `fill`,
			type: `string`,
			default: `''`,
			description: `Forwarded to a row that does not set fill. inset paints a core that uses the row radius and grows to the border on hover. core is that core with no ring. An inset cluster keeps each row's border, the ring the core sits in, and each row overlaps the one before by that border, so a join is one line. Empty and any other word are a normal fill.`,
			values: [
				``,
				`inset`,
				`core`,
			],
		},
		{
			name: `iconSize`,
			type: `string`,
			default: `''`,
			description: `Forwarded to a row that does not set iconSize. Empty lets the glyph follow the button size. Any other word does the same.`,
			values: [
				``,
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `hoverVariant`,
			type: `string`,
			default: `''`,
			description: `A group paint key. Empty leaves each row on its own hoverVariant. A set value fills each row that does not set its own. Any other word is wash on the row.`,
			values: [
				``,
				`wash`,
				`iris`,
				`spotlight`,
			],
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `vertical stacks the buttons and rounds the block edges. Any other word is horizontal.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `edge`,
			type: `string`,
			default: `''`,
			description: `Built into an edge of the container, which clips the cluster to its own radius. bottom spans the bottom edge: the rows share its width on a strip, with a hairline toward the body and a seam the full height between rows. bottom-end and bottom-start keep each row as wide as its words, padded like a body, in that corner. The corners on the container's walls are square; a corner cluster rounds only the corner that faces the body, with radius. No cluster ring. Horizontal only. Empty, any other word, and every edge on a vertical group is a free-standing cluster. Mirrored to host data-edge.`,
			values: [
				``,
				`bottom`,
				`bottom-start`,
				`bottom-end`,
			],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes on the group. An empty object leaves it unnamed. aria.label names it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Names the group. Empty leaves it unnamed.`,
				},
			],
		},
		{
			name: `outlineCluster`,
			type: `boolean`,
			default: `false`,
			description: `Read from the rows, not set by a host. True when a row is outline. Renders data-outline, which draws one cluster ring.`,
			derived: true,
		},
		{
			name: `linkCluster`,
			type: `boolean`,
			default: `false`,
			description: `Read from the rows, not set by a host. True when every row is link. Renders data-links and data-gap base, so the links sit apart with a separator between them.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Slotted ui-buttons. Shown when items is empty. A non-empty items list replaces this slot.`,
		},
	],
	cssVars: [
		{
			name: `--button-group-edge-size`,
			default: `--surface-header-min-block-size (bottom) or --control-size-md (a corner)`,
			description: `Block size of a cluster built into an edge. The rows stretch to it.`,
		},
	],
	events: [
		{
			name: `button-group:click`,
			data: {
				index: `number`,
				value: `any`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Works across the shadow boundary by setting the inherited \`--ui-button-radius\` custom property on each row, which its inner <button> honours, including through a ui-icon-button host. \`--ui-button-group-radius\` follows the same caps, so a circle row is the end segment rather than a second disc. data-radius on the cluster picks the cap: square is 0, rounded is \`--radius-md\`, circle is a pill. Inner joins stay square. Joins use an inset hairline (\`--button-group-seam\`) instead of an overlapping border. Every cluster drops the per-button border (\`--ui-button-border-width: 0\`), and an outline cluster draws one ring. An inset cluster is the exception: an inset face is its border ring with a core inside, so each row keeps its border, overlaps the row before by 1px, and draws no seam over the join. A link has no padding, so a cluster of links takes data-gap base and moves each seam into the middle of that gap as a muted separator (\`--button-seam-color\`). Circle rows set \`--ui-button-circle-ratio: auto\`, so a circle cluster keeps pill caps instead of a row of discs. Generated rows use the same rules as slotted rows. The slot stays the last sibling, so caps use :not(slot) rather than :first-of-type, and a mixed ui-button / ui-icon-button cluster still joins. Do not mix items and slotted buttons. Group paint (variant, tone, size, fill, iconSize, radius) written after the rows exist reaches them; a row that sets the key keeps its own. Clearing a group value back to empty leaves the rows with the paint they have.`,
		},
		{
			title: `Corners`,
			body: `The cluster's four outer corners are logical: \`--_cap-start-start\`, \`--_cap-start-end\`, \`--_cap-end-end\` and \`--_cap-end-start\`, each the cap by default. The radius shorthand is physical, so they map to the top-left, top-right, bottom-right and bottom-left corners per direction, and in a right-to-left page the first row rounds its right side. The end caps and the lone row read them, never the cap itself.`,
		},
		{
			title: `Edge`,
			body: `\`edge\` builds the cluster into its container's edge, as ui-tracker's detail panel does with its actions. The container clips its children to its radius (\`overflow: clip\`), puts the cluster last, and pads its body instead of the cluster. The host becomes a block as wide as the container. \`bottom\` drops \`data-inline\` and the rows share the width (\`flex: 1 1 0\`) on \`--strip-fill\`, under a \`--strip-rule\` hairline; ghost rows show the strip, and a solid row paints its own face. A corner squares every corner on a wall and rounds the one that faces the body, and each row's words keep a body's inline padding (\`--surface-padding-inline\`, through the row's button part; generated ui-button rows only, since a slotted row's part cannot be reached). \`--button-group-edge-size\` sets the height. The rows have no border in an edge, so an outline row reads as its words alone: use ghost or solid.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5e7797e11337f5a3b486091affc1b501e4296c4166cb5b1b6759177d060236a9`,
			'index.css': `97f66f240c7b17d93417aa11e5c079bcbae7fd6f6be357e8fc2ce38c2a022fef`,
			'index.js': `3285960d5c0e763e99ca1f0a3b073ae52cc6c6eed749e3b480502f968ccf37d9`,
			'manifest.js': `438fcfa124ce0ef134ebc4fd6e507e333c3a6a78c9d5b617f10866992c5832b4`,
		},
	},
};
export default manifest;
