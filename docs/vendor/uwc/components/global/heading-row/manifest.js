/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `heading-row`,
	tag: `ui-heading-row`,
	className: `UIHeadingRow`,
	dirName: `heading-row`,
	version: `1.1.6`,
	description: `ui-heading-row — closable heading row. Heading is uppercase and centered. Optional start/end slots for controls; \`showClose\` mounts a trailing \`<ui-close-button>\`. The strip is a ui-region-bar.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-heading-row .state.heading=\${'Notifications'} .state.showClose=\${true}>
    <button slot="end" type="button">Clear all</button>
  </ui-heading-row>`,
			js: `  import { UIHeadingRow } from './index.js';
  const host = new UIHeadingRow({ heading: 'Notifications', showClose: true });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Centered title. Empty leaves it out of the DOM, and the start region takes the free space.`,
			sample: `Notifications`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'center'`,
			description: `Where the heading sits: center, or start on the strip's start edge, after any start controls. Anything else is center. The header carries it as data-heading-align.`,
			values: [`center`, `start`],
		},
		{
			name: `showClose`,
			type: `boolean`,
			default: `false`,
			description: `Shows the trailing ui-close-button, which is in the DOM only while this is true. The centered heading keeps its place either way.`,
		},
		{
			name: `closeLabel`,
			type: `string`,
			default: `'Close'`,
			description: `Accessible name of the close button (its aria.label).`,
		},
		{
			name: `closeIcon`,
			type: `string`,
			default: `'x'`,
			description: `Lucide icon of the close button.`,
		},
	],
	slots: [
		{
			name: `start`,
			description: `Controls before the heading.`,
		},
		{
			name: `end`,
			description: `Controls after the heading, before the close button.`,
		},
	],
	cssVars: [
		{
			name: `--panel-header-padding`,
			default: `var(--space-4) var(--space-4) var(--space-3)`,
			description: `Padding of the title strip. Column heads set this to 0.`,
		},
		{
			name: `--panel-header-border`,
			default: `1px solid color-mix(in oklab, var(--dark-divider, rgb(255 255 255 / 0.1)) 100%, transparent)`,
			description: `Block-end border of the title strip. Column heads set this to none.`,
		},
		{
			name: `--panel-header-font-family`,
			default: `var(--font-display, inherit)`,
			description: `Face of the heading.`,
		},
	],
	events: [
		{
			name: `heading-row:close`,
		},
	],
	sections: [
		{
			title: `Layout`,
			body: `A ui-region-bar inside a <header>. The start and end regions are equal, so the heading stays centred however wide the controls are. Each side keeps the width of its controls, so a heading too long for the row is cut with an ellipsis and the close button stays in the row. With no heading, the start region takes the free space and the end region hugs its controls. align start puts the heading on the start edge, the body's text edge, so it drops its start margin; start controls before it keep that margin from it. The host carries data-has-start while the start slot shows anything, read flattened, so a forwarding slot that assigns nothing is no control. ui-panel draws its own header on the same bar, and a dialog's head (ui-modal, ui-drawer) is ui-window-title-bar. A close click emits heading-row:close; the host decides what closing means.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `248582bb54b4f56cab009af3eeec3851070803b3d603e4af58ae4821000c649d`,
			'index.css': `70ae1c12db4e5c0e32d68ab20ffd37b59e3c1faff497ba6f1b9f53483f18cb80`,
			'index.js': `75421c43d925cd7dafe5f959404c3cfb13ec1bc7732c296f8ced68919b807050`,
			'manifest.js': `f08d34485f52e16387560e5631b3a7cb7926b297c51f6b69f5a05f6069abe129`,
		},
	},
};
export default manifest;
