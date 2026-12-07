/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `scroll-indicator`,
	tag: `ui-scroll-indicator`,
	className: `UIScrollIndicator`,
	dirName: `scroll-indicator`,
	version: `1.0.3`,
	description: `Floating indicator of the active scroll direction in a container. Presentation only — direction comes from ScrollDirection.watch.`,
	examples: [
		{
			title: `Basic`,
			html: `<div style="position:relative;overflow:auto;max-block-size:12rem">
  <ui-scroll-indicator @scroll-indicator:change=\${this.handleScroll}></ui-scroll-indicator>
  <p>The first note sits above the fold.</p>
  <p>The second note is the one a short pane still holds.</p>
  <p>The third note is what the pane scrolls to.</p>
</div>`,
			js: `// scroll-indicator:change detail.data is vertical, horizontal, active.
// The indicator watches the nearest ancestor that scrolls.
static state = {
  active: false,
};
handleScroll(domEvent) {
  this.state.active = domEvent.detail.data.active;
}`,
		},
	],
	attributes: [
		{
			name: `axis`,
			type: `string`,
			default: `'both'`,
			description: `Which axes to present. data-axis on the host. Any other word is both.`,
			values: [
				`both`,
				`x`,
				`y`,
			],
		},
		{
			name: `position`,
			type: `string`,
			default: `'bottom-end'`,
			description: `Placement against the scroller. data-position on the host. Any other word is bottom-end.`,
			values: [
				`top-start`,
				`top-end`,
				`bottom-start`,
				`bottom-end`,
				`center`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Compass size, forwarded to ui-icon. data-size on the host. Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			description: `Compass tone. data-tone on the host. Any other word is default.`,
			values: [
				`default`,
				`accent`,
				`muted`,
			],
		},
		{
			name: `hideWhenIdle`,
			type: `boolean`,
			default: `true`,
			description: `Fade the compass out when scrolling settles. Honours prefers-reduced-motion (no fade).`,
		},
		{
			name: `scroller`,
			type: `string|Element`,
			default: `'nearest'`,
			description: `The box ScrollDirection watches. nearest is the nearest ancestor that scrolls. An element is that box.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `scroll-indicator:change`,
			data: {
				vertical: `string|null`,
				horizontal: `string|null`,
				active: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Presentation only`,
			body: `The component does not read scrollTop or attach a scroll listener. ScrollDirection.watch in onConnect is the mechanic; detach in onDisconnect. hideOnScroll and scrollDock are future consumers of the same module — they are not rebased here.`,
		},
		{
			title: `Placement`,
			body: `The host is position:absolute. Put it inside a position:relative overflow scroller (or any positioned containing block that is the watched scroller).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `23e6bef01fd938445e979a1233171ce8cf5c34ab0976e6585760887d853e8d4a`,
			'index.css': `98aa911c23de1448f68837ac85eca061516b2d3c8e0e28806811ef53ac3e918a`,
			'index.js': `3ac9d89f6cd1cfcb890b5ee5503d4cc72f9bad00247e291f5cd7024e7210a215`,
			'manifest.js': `57217148a1a11fe501bf4818ee837168665fa81a80f9f25b61761169e4430df7`,
		},
	},
};
export default manifest;
