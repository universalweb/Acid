/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `region-bar`,
	tag: `ui-region-bar`,
	className: `UIRegionBar`,
	dirName: `region-bar`,
	version: `1.3.0`,
	description: `ui-region-bar — The bar every named bar is built on, with start, center and end regions. It is a themed flex container, with a default slot beside the regions. Pure layout with no placement or behaviour; every named bar (app bar, toolbar, dock, status bar) composes it and adds its own role.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-region-bar>
    <span slot="start">Title</span>
    <span slot="end">Actions</span>
  </ui-region-bar>
  <ui-region-bar .state.orientation=\${'vertical'} .state.cap=\${'start'}></ui-region-bar>`,
			js: `  import { UIRegionBar } from './index.js';
  const host = new UIRegionBar({ orientation: 'horizontal' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `The bar's axis. vertical stacks the regions. Anything else, including empty, is a row.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `cap`,
			type: `string`,
			default: `''`,
			description: `Which end is rounded. Empty is square. start rounds the block-start end. end rounds the block-end end. Anything else is square.`,
			values: [
				``,
				`start`,
				`end`,
			],
		},
	],
	slots: [
		{
			name: `start`,
			description: `Leading region.`,
			sample: `<ui-text .state.text=\${'Library'}></ui-text>`,
		},
		{
			name: `center`,
			description: `Middle region.`,
			sample: `<ui-text .state.text=\${'Catalog'}></ui-text>`,
		},
		{
			name: `end`,
			description: `Trailing region.`,
			sample: `<ui-button .state.text=\${'Add'}></ui-button>`,
		},
		{
			name: `default`,
			description: `Content after the three regions.`,
			sample: `<ui-text .state.text=\${'Notes'}></ui-text>`,
		},
	],
	cssVars: [
		{
			name: `--bar-height`,
			default: `auto`,
			description: `Block size of a horizontal bar.`,
		},
		{
			name: `--bar-width`,
			default: `auto`,
			description: `Inline size of a vertical bar.`,
		},
		{
			name: `--bar-bg`,
			default: `transparent`,
			description: `Bar background.`,
		},
		{
			name: `--bar-glass-filter`,
			default: `none`,
			description: `The bar's frost. A composer that gives the bar the strip fill (--strip-fill) gives it the strip glass too (--strip-glass-filter), once the bar carries its corners.`,
		},
		{
			name: `--bar-border`,
			default: `none`,
			description: `Bar border.`,
		},
		{
			name: `--bar-padding`,
			default: `0`,
			description: `Bar padding.`,
		},
		{
			name: `--bar-gap`,
			default: `0.5rem`,
			description: `Gap between the items inside each region. The regions have no gap between them, so an empty region adds no space.`,
		},
		{
			name: `--bar-wrap`,
			default: `nowrap`,
			description: `wrap lets the regions run onto another line when they do not fit side by side. A composer opts in; every bar that sets nothing stays on one line.`,
		},
		{
			name: `--bar-row-gap`,
			default: `0px`,
			description: `The gap between the lines of a bar whose regions wrap.`,
		},
		{
			name: `--bar-start-flex`,
			default: `0 1 auto`,
			description: `flex of the start region.`,
		},
		{
			name: `--bar-center-flex`,
			default: `1 1 auto`,
			description: `flex of the center region, the spacer by default.`,
		},
		{
			name: `--bar-end-flex`,
			default: `0 1 auto`,
			description: `flex of the end region.`,
		},
		{
			name: `--bar-start-min`,
			default: `0`,
			description: `Smallest inline size of the start region. max-content keeps it as wide as its controls.`,
		},
		{
			name: `--bar-center-min`,
			default: `0`,
			description: `Smallest inline size of the center region.`,
		},
		{
			name: `--bar-end-min`,
			default: `0`,
			description: `Smallest inline size of the end region. max-content keeps it as wide as its controls.`,
		},
		{
			name: `--bar-start-justify`,
			default: `flex-start`,
			description: `justify-content inside the start region.`,
		},
		{
			name: `--bar-center-justify`,
			default: `center`,
			description: `justify-content inside the center region.`,
		},
		{
			name: `--bar-end-justify`,
			default: `flex-start`,
			description: `justify-content inside the end region.`,
		},
		{
			name: `--bar-radius`,
			default: `var(--radius-lg, 0.75rem)`,
			description: `Corner radius on the capped side.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Corner cap`,
			body: `cap is '' (square), 'start' (block-start corners rounded, block-end square) or 'end' (the inverse).`,
		},
		{
			title: `Reweighting the regions`,
			body: `A composer sets the flex and justify properties instead of writing a second layout. Equal start and end regions (\`1 1 0\`) with an intrinsic center (\`0 1 auto\`) keep a title centred while there is room: ui-window-title-bar, ui-heading-row. Every region can be squeezed to nothing by default. A bar with a title sets the floor of each region that holds controls to max-content (\`--bar-start-min\`, \`--bar-end-min\`), so the controls keep their width and a title too long for the bar is the part that is cut. The --bar-* properties inherit, so a bar nested inside another bar pins the ones it does not want.`,
		},
	],
	related: [
		`ui-app-bar`,
		`ui-toolbar`,
		`ui-dock`,
		`ui-status-bar`,
		`ui-window-title-bar`,
		`ui-panel`,
		`ui-heading-row`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7b32cadd402db26e604166490e789e8263f7b59f3eb89b290e0bcb5907980682`,
			'index.css': `92b48379bc198396e58d59b93970f9661be2f77fef5f7ef4ada16f77a3480172`,
			'index.js': `c2180122369045f7064f0077b8a2b8529287980a16e6d0c51449bb215e24c33e`,
			'manifest.js': `88616caf113dbf666e3dd1d167b12adfba2c5cbf3bca480612c329e95c5431aa`,
		},
	},
};
export default manifest;
