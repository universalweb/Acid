/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `page-slide`,
	tag: `ui-page-slide`,
	className: `UIPageSlide`,
	dirName: `page-slide`,
	version: `3.2.3`,
	description: `A full page that slides in over the current one and locks the page behind it. It is the page preset of ui-drawer: variant page with blockScroll on. The slot is the document. Every page option is the drawer's: the entrances (edge, diagonal, swing, tilt, iris, rise), size and the rail it leaves, the close tab, the page grab, resize, and the floor plan. rise comes up from the bottom, covers the screen, the tab sits inside it, and its content follows it up. floorPlan opens the page with no fill, rail or tab: a compact glass bar and the content over the dimmed, blurred page. A press on the open floor closes a dismissable page.`,
	category: `overlays>drawers`,
	tags: [
		`page`,
		`slide`,
		`overlay`,
		`diagonal`,
		`drawer`,
		`entrance`,
	],
	examples: [
		{
			title: `Edge`,
			html: `<ui-page-slide .state.heading=\${'Design'} .state.side=\${'end'}>
  <h1>Design</h1>
</ui-page-slide>`,
			js: `import { UIPageSlide } from './index.js';
const host = new UIPageSlide({ heading: 'Design', side: 'end' });
document.body.append(host);
host.open();`,
		},
		{
			title: `Diagonal`,
			html: `<ui-page-slide .state.entrance=\${'diagonal'} .state.from=\${'top-end'} .state.angle=\${45} .state.heading=\${'Design'}>
  <h1>Design</h1>
</ui-page-slide>`,
			js: `import { UIPageSlide } from './index.js';
const host = new UIPageSlide({
  entrance: 'diagonal',
  from: 'top-end',
  angle: 45,
  heading: 'Design',
});
document.body.append(host);
host.open();`,
		},
		{
			title: `Swing`,
			html: `<ui-page-slide .state.entrance=\${'swing'} .state.from=\${'top-end'} .state.angle=\${45} .state.heading=\${'Design'}>
  <h1>Design</h1>
</ui-page-slide>`,
			js: `import { UIPageSlide } from './index.js';
const host = new UIPageSlide({
  entrance: 'swing',
  from: 'top-end',
  angle: 45,
  heading: 'Design',
});
document.body.append(host);
host.open();`,
		},
		{
			title: `Center`,
			html: `<ui-page-slide .state.heading=\${'Design'} .state.centerContent=\${true}>
  <h1>Design</h1>
</ui-page-slide>`,
			js: `import { UIPageSlide } from './index.js';
const host = new UIPageSlide({ heading: 'Design', centerContent: true });
document.body.append(host);
host.open();`,
		},
		{
			title: `Floor plan`,
			html: `<ui-page-slide .state.floorPlan=\${true} .state.heading=\${'Share'}>
  <ui-panel .state.heading=\${'Who can see this board'}>…</ui-panel>
</ui-page-slide>
<!-- No fill, rail or tab: a glass bar and one component over the dimmed, blurred page. A press on the open floor closes it. -->`,
			js: `import { UIPageSlide } from './index.js';
const host = new UIPageSlide({ floorPlan: true, heading: 'Share' });
document.body.append(host);
host.open();`,
		},
	],
	attributes: [
		{
			name: `variant`,
			type: `string`,
			default: `'page'`,
			values: [`page`],
			description: `Always page. Any other variant written to it reverts to page.`,
		},
		{
			name: `blockScroll`,
			type: `boolean`,
			default: `true`,
			description: `Lock the page behind the slide while it is open. On here; ui-drawer leaves it off.`,
		},
	],
	slots: [
		{
			name: `(default)`,
			description: `The page. It scrolls inside the panel. Pad it yourself; the sheet adds none. The slot is the page, so a ui-section in it is a page band with the gutter and the measure, wherever the slide sits. A floor plan pins the section inside, so the body is the content column at the page's measure and the content brings its own fill.`,
			sample: `<ui-text .state.text=\${'A page that slides over the one under it, and back out.'}></ui-text>`,
		},
		{
			name: `footer`,
			description: `Optional footer. It is not given a bar of its own.`,
		},
	],
	cssVars: [],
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
	],
	methods: [
		{
			name: `open`,
			description: `Open the page slide and emit drawer:open. It shows the page before it returns, so the caller can move focus inside. An open page stays as it is.`,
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
			description: `Close the page slide and emit drawer:close. A closed page stays as it is.`,
		},
		{
			name: `toggle`,
			description: `Close the page slide when it is open, else open it.`,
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
			description: `Open the page slide growing out of an element's box, whatever its entrance. True when this call opened it; false when it was already open.`,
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
			description: `The reader closed the page slide from its chrome: Escape, the scrim, a press outside, or the close tab. This calls close.`,
		},
	],
	sections: [
		{
			title: `Preset`,
			body: `UIPageSlide extends UIDrawer and keeps two defaults: \`variant\` page, which it holds (any other variant written to it reverts), and \`blockScroll\` on. Everything else is ui-drawer's, and a ui-drawer with variant page does the same: the entrances (\`entrance\`, \`from\`, \`angle\`), \`size\` and the rail it leaves, the close tab (\`closePlacement\`, \`closeAlign\`), \`grabPage\`, \`centerContent\`, \`resizable\`, the floor plan, and drag-to-close along the entrance's path. See ui-drawer's Page, Floor plan, Entrances, and Size and resize sections. Its CSS variables are the drawer's page set, \`--drawer-page\`, \`--drawer-page-rail\`, \`--drawer-page-tab\`, \`--drawer-page-room\` and \`--drawer-page-close\`, with \`--drawer-size\` for the run, and a floor plan also reads \`--section-measure\` and \`--section-gutter\`.

\`rise\` comes up from the bottom, covers the screen, the tab sits inside it, and its content follows it up. \`floorPlan\` opens the page as an open floor plan: no fill, rail or tab, a glass bar and one component over the blurred backdrop. The panel takes no hits, so a press on the open floor reaches the backdrop.`,
		},
	],
	related: [
		`ui-drawer`,
		`ui-close-button`,
		`ui-backdrop`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3d5e09fdd97e50a13f98e01606f43a4621a9e6e6fb0d595eb00ee7b322ff32a7`,
			'index.js': `3cf0268103993261365d267bf1616e51f9324e007e3320be810e060540ade5a2`,
			'manifest.js': `9aaace459819caec3427a49c90f80f566e914640d9b0da02c7f72529a981ef87`,
		},
	},
};
export default manifest;
