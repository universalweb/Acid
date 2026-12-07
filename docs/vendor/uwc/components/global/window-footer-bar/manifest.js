/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `window-footer-bar`,
	tag: `ui-window-footer-bar`,
	className: `UIWindowFooterBar`,
	dirName: `window-footer-bar`,
	version: `1.1.1`,
	description: `The foot of a dialog or window: a frosted bar with start, center and end regions for its actions. Start and end share the bar evenly, so the center sits on the bar's middle line, and a region of controls keeps their width, wrapping onto another line before it overlaps. Free content, such as a composer, takes a line of its own after the regions. contentComponent puts the owner's own content in the bar instead. glass frosts the bar so content can scroll under it; clear draws only its hairline. The owner places the bar and decides when it shows.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-window-footer-bar>
  <ui-button slot="start" .state.text=\${'Back'} .state.variant=\${'ghost'}></ui-button>
  <ui-text slot="center" .state.variant=\${'caption'} .state.text=\${'Step 2 of 3'}></ui-text>
  <ui-button slot="end" .state.text=\${'Next'} .state.tone=\${'primary'}></ui-button>
</ui-window-footer-bar>`,
			js: ``,
		},
		{
			title: `Glass and clear`,
			html: `<div data-direction="column" data-gap="md">
  <!-- glass, the default: a frosted bar that content can scroll under -->
  <ui-window-footer-bar>
    <ui-button slot="end" .state.text=\${'Done'} .state.tone=\${'primary'}></ui-button>
  </ui-window-footer-bar>
  <!-- clear: no fill or frost of its own, so the bar sits on its frame's fill -->
  <ui-window-footer-bar .state.style=\${'clear'}>
    <ui-button slot="end" .state.text=\${'Done'} .state.tone=\${'primary'}></ui-button>
  </ui-window-footer-bar>
</div>`,
			js: ``,
		},
		{
			title: `Your own content`,
			html: `<ui-window-footer-bar .state.contentComponent=\${UploadProgress}></ui-window-footer-bar>`,
			js: `// app owns UploadProgress
// The bar mounts one UploadProgress and keeps it; null brings the regions back.`,
		},
	],
	attributes: [
		{
			name: `style`,
			type: `string`,
			default: `'glass'`,
			description: `glass frosts the bar, so content can scroll under it: the window bar fill, the frost and a drop. clear paints no fill, frost or drop of its own and clips nothing, so the bar sits on its frame's fill and a card's shadow or a focus ring at its edge still shows; the hairline over it stays. Anything else is glass. Reflects data-style on the host. Always write .state.style: a bare .style= is the inline style.`,
			values: [`glass`, `clear`],
		},
		{
			name: `contentComponent`,
			type: `WebComponent class | Element | null`,
			default: `null`,
			description: `The owner's own content: a registered WebComponent class, which the bar mounts one of and keeps, or an element. While it is set the bar holds it alone, inside the bar's padding, and the start, center and end regions leave. null brings the regions back as they were, and the same instance returns with its class. A class that was never defined is ignored.`,
		},
	],
	slots: [
		{
			name: `start`,
			description: `The start region. Start and end share the bar evenly, and their content keeps its width.`,
		},
		{
			name: `center`,
			description: `The center region, on the bar's middle line.`,
		},
		{
			name: `end`,
			description: `The end region, packed against the bar's end edge, for the actions that end the task.`,
		},
		{
			name: `default`,
			description: `Free content, such as a composer or a toolbar, on a line of its own after the regions. Alone it fills the bar, and beside filled regions it wraps under them, the row gap apart. Its line shows only while the slot holds something, read flattened, so an owner's forwarding slot that assigns nothing is no content. ui-drawer forwards its footer slot here.`,
		},
	],
	cssVars: [
		{
			name: `--window-footer-bar-padding-block`,
			default: `var(--surface-header-padding-block)`,
			description: `The bar's block padding, round the regions or the owner's content.`,
		},
		{
			name: `--window-footer-bar-padding-inline`,
			default: `var(--surface-padding-inline)`,
			description: `The bar's inline padding. An owner sets its body's inset here, so the bar keeps the body's text edge.`,
		},
		{
			name: `--window-footer-bar-radius`,
			default: `var(--radius-lg, 0.75rem)`,
			description: `The bar's two end corners. An owner hands in its frame's inner corner, one hairline tighter than its own curve, and zeroes it for a square frame. The corners ease to a new value.`,
		},
		{
			name: `--modal-foot-shadow`,
			default: `0 -6px 18px -8px rgb(0 0 0 / 0.45)`,
			description: `The drop the glass bar casts up over the content, the twin of the title bar's --modal-bar-shadow. The light theme sets none.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Regions`,
			body: `The start, center and end slots are the bar's three regions, laid out on a ui-region-bar. Start and end share the bar evenly, so the center region sits on the bar's middle line whatever the two sides hold, and the end region is packed against the bar's end edge. A region keeps the width of what it holds, so on a bar too narrow for all three side by side the regions wrap onto another line instead of overlapping, and the bar grows with them. An owner forwards its own slots into them: ui-modal puts footer-start, footer-center and footer-end there.`,
		},
		{
			title: `Your own content`,
			body: `contentComponent puts the owner's own content in the bar: a registered WebComponent class, mounted once and kept, or an element. While it is set the bar holds it alone, inside the bar's padding, and the regions leave, with whatever is slotted into them. null brings the regions back, as they were, and setting the class again brings back the same instance. A class that was never defined is ignored, and the regions stay. Zero the padding tokens for content that pads itself.`,
		},
		{
			title: `Placement`,
			body: `The bar is a block with its hairline along the top. Fill, frost, hairline, corner and clip all sit on the host, as on ui-window-title-bar, because a square blur under a rounded frame samples past the frame's curve. The owner places the bar and decides when it shows. ui-modal keeps it in the card's flex column, raises it by its measured height (offsetHeight, which the open animation's scale never enters) over the body, and gives the body that much room under its content, so the content scrolls under the glass and its last line clears the bar. It hides the bar while nothing is slotted and no component is set. ui-drawer keeps a clear bar at the foot of its panel's column, in the flow, hands in its surface padding and its divider as the hairline, and hides the bar while none of its footer slots holds anything.`,
		},
	],
	related: [
		`ui-window-title-bar`,
		`ui-modal`,
		`ui-drawer`,
		`ui-region-bar`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `def2ae2ebe5d42a5d59d1d7b4aa68a1baf0845a24b1f270bf81fcca5c18b1cd8`,
			'index.css': `7786b459356fd417e3cd2f536a8774d507d98767698c76cc99d51e33c9b1ba02`,
			'index.js': `c46f89899ea92fddabd412774a15931591d470cffd0221a229790e42db99e74a`,
			'manifest.js': `204ed2a97ece22e9a1a35194a2d7fce431607ce8eee5e77f1a215f21f93ce8ba`,
		},
	},
};
export default manifest;
