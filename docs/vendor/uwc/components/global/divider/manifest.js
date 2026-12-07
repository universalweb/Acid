/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `divider`,
	tag: `ui-divider`,
	className: `UIDivider`,
	dirName: `divider`,
	version: `1.0.3`,
	description: `ui-divider — a separator rule with a built-in gap. Horizontal or vertical, solid/dashed, optional inset, and an optional centred LABEL ("… OR …"). The label/line structure is always rendered; CSS collapses it to a bare rule when there's no label, so the same element serves both modes without a \`^html\` branch.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-divider .state.orientation=\${this.state.orientation}></ui-divider>`,
			js: `static state = {
  orientation: 'horizontal',
};`,
		},
		{
			title: `With a label`,
			html: `<ui-divider
  .state.label=\${this.state.label}
  .state.variant=\${'dashed'}></ui-divider>`,
			js: `static state = {
  label: 'OR',
};`,
		},
	],
	attributes: [
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `horizontal or vertical. A label lays out only on the horizontal axis. A vertical divider is a bare rule. Any other word draws no rule.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'solid'`,
			description: `solid or dashed. Any other word is solid.`,
			values: [`solid`, `dashed`],
		},
		{
			name: `inset`,
			type: `string`,
			default: `'none'`,
			description: `none, start, end or both. Pulls the rule in from that side. Any other word is none.`,
			values: [
				`none`,
				`start`,
				`end`,
				`both`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Centred text on a horizontal rule, such as OR. Empty is a bare rule. The text is escaped.`,
		},
		{
			name: `decorative`,
			type: `boolean`,
			default: `false`,
			description: `Hides the rule from the accessibility tree. Otherwise the role is separator.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--divider-color`,
			default: `var(--surface-border, var(--dark-divider))`,
			description: `The rule colour. Its default sits on the host, so a value set on the divider from its parent's sheet or the page overrides the surface border.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `\`label\` is text-interpolated (escaped) — no raw injection. The inner element is class \`rule\`. \`divider\` is a util-surface name (a top border only) and would hide a vertical rule.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d8c0df1e87e141892c32870723761fec4d538062f4a59e9bda0835af6697713c`,
			'index.css': `1c42e147abd1cac0eedaaf77481cd8cd15f554d53e6043e39b40cdbfa8117612`,
			'index.js': `c997fffd1f767a5b05e8abb94bf6c0c12fb74968863f8cde786c92fd315e1021`,
			'manifest.js': `70dbdb09029ced707bb2b4396a9cc3f8e9c3771f54eee63fd2711924d7e81990`,
		},
	},
};
export default manifest;
