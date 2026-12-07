/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `pagination`,
	tag: `ui-pagination`,
	className: `UIPagination`,
	dirName: `pagination`,
	version: `1.1.5`,
	description: `ui-pagination — Numbered page links with first, previous, next and last, that shorten a long run with an ellipsis. ui-collection only has prev/next. Slots rebuild into \`state.items\` and render via \`list('items', this.slotRow)\` (light html — no \`^html\` string builder). Every control is a house button: previous and next are ui-arrow-button, first and last ui-icon-button, each page a ui-button. Controlled: clicking clamps and emits; the consumer owns \`page\`.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-pagination .state.page=\${this.state.page} .state.count=\${42}
    @pagination:change=\${this.handlePage}></ui-pagination>`,
			js: `  import { UIPagination } from './index.js';
  const pager = new UIPagination({ page: 3, count: 42 });
  document.body.append(pager);`,
		},
	],
	attributes: [
		{
			name: `page`,
			type: `number`,
			default: `1`,
			description: `The current page, from 1. A control writes it.`,
			sample: 3,
		},
		{
			name: `count`,
			type: `number`,
			default: `1`,
			description: `How many pages there are.`,
			sample: 12,
		},
		{
			name: `siblings`,
			type: `number`,
			default: `1`,
			description: `Pages shown on each side of the current one.`,
		},
		{
			name: `boundaries`,
			type: `number`,
			default: `1`,
			description: `Pages always shown at each end.`,
		},
		{
			name: `showEdges`,
			type: `boolean`,
			default: `true`,
			description: `Shows the first and last controls.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--pagination-hit`,
			default: `var(--hit-minimum, max(2.75rem, 44px))`,
			description: `Width and height of every control. A page with a long number grows wider.`,
		},
	],
	events: [
		{
			name: `pagination:change`,
			data: {
				page: `number`,
			},
		},
	],
	sections: [
		{
			title: `Controls`,
			body: `Previous and next are ui-arrow-button, so they hop on a step and turn where text runs right to left. First and last are ui-icon-button with a double chevron, turned the same way. Each page is a ui-button: outline neutral, and solid primary with aria-current="page" when it is the current one. A control at its bound is disabled. Each of the four fixed controls is named by its tooltip.`,
		},
		{
			title: `Parts`,
			body: `\`::part(nav)\` reaches the button inside first, previous, next and last. \`::part(page)\` reaches the button inside each page. Set only custom properties there.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f01cdb37754c8f4f8d7239852d8dec2d26506b868fc8c6138b4763355c5255eb`,
			'index.css': `182c92ccc45000db54e71ec600ab6423c848755198acda3cab95aea944167348`,
			'index.js': `a7e25a65975cd3e7639d879474500e58542354d9e4f4582a7a49bcaf9f388ce4`,
			'manifest.js': `3715b8e195b607b0d2e01b86665d438ea3f5c2c9cc2c88c864eb3acc2909a1ff`,
		},
	},
};
export default manifest;
