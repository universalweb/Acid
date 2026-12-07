/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `toolbar`,
	tag: `ui-toolbar`,
	className: `UIToolbar`,
	dirName: `toolbar`,
	version: `1.5.3`,
	description: `ui-toolbar — an in-place action bar, dropped inside page content. Composes \`<ui-region-bar>\` and renders its \`items\` config as \`renderItem\` rows in the centre region. The default row is \`<ui-icon-button>\`. \`variant\` \`metro\` floats each action as a \`ui-toolbar-tile\`. Maps to ARIA role="toolbar". Pure chrome — no app content baked in. Per-action \`hidden\` drops an action reactively.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-toolbar
  .state.items=\${this.state.tools}
  @icon-button:click=\${this.handleTool}></ui-toolbar>`,
			js: `// icon-button:click detail.data is id, icon, active, pressed.
static state = {
  tools: [
    {
      id: 'bold',
      icon: 'bold',
      tooltip: 'Bold',
    },
    {
      id: 'italic',
      icon: 'italic',
      tooltip: 'Italic',
    },
  ],
  tool: '',
};
handleTool(domEvent) {
  this.state.tool = domEvent.detail.data.id;
}`,
		},
		{
			title: `Metro`,
			html: `<ui-toolbar
  .state.variant=\${'metro'}
  .state.items=\${this.state.tools}
  @icon-button:click=\${this.handleTool}></ui-toolbar>`,
			js: `// icon-button:click detail.data is id, icon, active, pressed.
// A tile's hue names a palette slot. Empty takes the item's place.
static state = {
  tools: [
    {
      id: 'pin',
      icon: 'pin',
      tooltip: 'Pin',
      hue: 'amber',
      pressed: true,
    },
    {
      id: 'lock',
      icon: 'lock',
      tooltip: 'Lock',
    },
  ],
};
handleTool(domEvent) {
  this.state.tool = domEvent.detail.data.id;
}`,
		},
		{
			title: `Size`,
			html: `<ui-toolbar
  .state.size=\${'sm'}
  .state.items=\${this.state.tools}></ui-toolbar>
<ui-toolbar
  .state.items=\${this.state.tools}></ui-toolbar>
<ui-toolbar
  .state.size=\${'lg'}
  .state.items=\${this.state.tools}></ui-toolbar>`,
			js: `// An action that names its own size, '' included, keeps it.
// With no size the bar is md.
static state = {
  tools: [
    {
      id: 'bold',
      icon: 'bold',
      tooltip: 'Bold',
    },
    {
      id: 'italic',
      icon: 'italic',
      tooltip: 'Italic',
      size: 'lg',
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
			description: `Actions. Each becomes one control. A hidden flag drops that action. The default control is an icon button: { id, icon, tooltip, pressed, hue? }. An item with pressed true fills its own segment. On the metro variant that fill is the tile's palette hue.`,
			sample: [
				{
					id: `bold`,
					icon: `bold`,
					tooltip: `Bold`,
				},
				{
					id: `italic`,
					icon: `italic`,
					tooltip: `Italic`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The action id.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The ui-icon name.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `The hover words.`,
				},
				{
					name: `pressed`,
					type: `boolean`,
					optional: true,
					description: `True fills the action's own segment.`,
				},
				{
					name: `hue`,
					type: `string`,
					optional: true,
					description: `The metro tile's palette hue. Empty keeps the tile's place.`,
				},
				{
					name: `hidden`,
					type: `boolean`,
					optional: true,
					description: `True drops the action.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `The control size. Empty keeps the bar's.`,
				},
			],
		},
		{
			name: `renderItem`,
			type: `function|null`,
			default: `null`,
			description: `The app's own element class for each item. null uses the icon button, or the toolbar tile when variant is metro.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `''`,
			description: `Empty is a bar of icon buttons. metro floats each shown action as its own tile, and the host carries data-metro. Any other word is the bar.`,
			values: [``, `metro`],
		},
		{
			name: `size`,
			type: `string`,
			default: `''`,
			description: `sm, md or lg. The step sizes every action whose size is unset. An item that names a size, empty included, keeps it. Empty leaves data-size off and the bar on md. Any other word is empty. See Size.`,
			values: [
				``,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tabIndex`,
			type: `number`,
			default: `0`,
			description: `Every action's tab index, laid over each action as it renders and reaching a shown action in place when it changes. -1 takes the bar out of the Tab order and leaves it to the pointer.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Extra controls beside the generated actions.`,
		},
	],
	cssVars: [
		{
			name: `--toolbar-padding`,
			default: `var(--space-3) var(--space-5)`,
			description: `The bar's padding, block then inline. The step sets it: sm is --space-2 --space-3, md is --space-3 --space-5, lg is --space-4 --space-7. A caller wins over the step. A metro bar uses the step's block size and no inline padding.`,
		},
		{
			name: `--toolbar-gap`,
			default: `var(--space-2)`,
			description: `The gap between the actions. The step sets it: sm is --space-1, md is --space-2, lg is --space-3. A metro bar uses --space-3 at every step. A caller wins over the step.`,
		},
		{
			name: `--bar-center-justify`,
			default: `center`,
			description: `Where the actions sit in the bar. flex-end puts them at the end. ui-region-bar reads it.`,
		},
		{
			name: `--toolbar-pressed-fill`,
			default: `color-mix(in oklab, var(--text-main) 12%, transparent)`,
			description: `The fill of a pressed action's segment on the icon-button bar. The framework button has no pressed look of its own, and a global one would light native toggles too, so the toolbar paints it. A metro tile paints its own pressed fill.`,
		},
		{
			name: `--toolbar-tile-count`,
			default: `1`,
			description: `How many actions are showing. The toolbar writes it on the action row, and never below 1. The metro sheet sizes the tiles from it.`,
		},
		{
			name: `--toolbar-tile-min`,
			default: `2.25rem`,
			description: `The smallest a metro tile shrinks to when the bar runs short. The step sets it: sm 2rem, md 2.25rem, lg 2.75rem. A caller wins over the step.`,
		},
		{
			name: `--toolbar-tile-max`,
			default: `3rem`,
			description: `The size a metro tile keeps while the bar has room. The step sets it: sm 2.5rem, md 3rem, lg 3.5rem. A caller wins over the step.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Size`,
			body: `size is sm, md or lg. With none, the bar is md and each action keeps its own size. The step sizes every action that names no size, and an item that names one, '' included, keeps it. Padding is sm --space-2 --space-3, md --space-3 --space-5, lg --space-4 --space-7. The gap between actions is sm --space-1, md --space-2, lg --space-3. A metro tile's range is sm 2rem to 2.5rem, md 2.25rem to 3rem, lg 2.75rem to 3.5rem, and a metro bar keeps --space-3 between tiles at every step. A caller's --toolbar-padding, --toolbar-gap, --toolbar-tile-min and --toolbar-tile-max win over the step.`,
		},
		{
			title: `Metro`,
			body: `variant metro sets data-metro on the host. The host takes inline-size 100% and container-type inline-size, so the tiles size from the width the bar is given. The action row sets --toolbar-tile-room to 100cqi minus one action gap for each action after the first, and --toolbar-tile-size to clamp(--toolbar-tile-min, that room divided by --toolbar-tile-count, --toolbar-tile-max). A tile keeps its step's largest size while there is room, md 3rem, and shrinks toward its smallest, md 2.25rem: sm is 2rem to 2.5rem and lg is 2.75rem to 3.5rem. The row stays inside the bar. Tiles sit one --space-3 apart at every step, unless a caller sets --toolbar-gap. The tiles float with no bar fill behind them, so a metro bar keeps no inline padding and no gap between its regions: --bar-padding is the step's block size and 0, and --bar-gap is 0. The toolbar lays hueIndex and glideHover over every tile. It does not write them onto the item. renderItem still replaces the tile.`,
		},
		{
			title: `Ring`,
			body: `A metro bar draws one .metro-ring (core/metro/metro.css) on a glide pill in the action box. The pill follows the pointer and the keys. The item under the pointer wins. When the pointer leaves, the item the keys placed focus on stays lit, and with none the pill hides. A disabled action is never lit. The ring takes the tile's layout box, which a transform does not move, so a tile still expanding or pressed in keeps the ring on its mark. While a pointer holds a tile the ring scales to --press-scale with it. The pill runs at data-pace fast. It is left out unless variant is metro.`,
		},
		{
			title: `Motion`,
			body: `When a metro toolbar first shows, its actions play the expand intro: they grow out from the centre of the action row and fade in. After that, the action list moves only while variant is metro. An action that arrives plays pop-in. An action that leaves plays zoom-out, shrinking where it stood. The actions that stay glide to their new places. The default bar patches at once.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c9b7676e379833b6e4e37a70ca9aae13310d794493769aa5225784694817d824`,
			'index.css': `af81ed5cd1233b0ece3bab2882f00204042e931fc88ca57628d631644d792bd2`,
			'index.js': `a99cd67986ef90a2f325588af2994aa4b1e299f43083e2a00bfd30448e2729f7`,
			'manifest.js': `bf3108d5ba4fb69938eb18e481728a7790cc7afb61bee774cb89f6e8798c1100`,
		},
	},
};
export default manifest;
