/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `content-gate`,
	tag: `ui-content-gate`,
	className: `UIContentGate`,
	dirName: `content-gate`,
	version: `1.0.5`,
	description: `ui-content-gate — age and graphic-content confirmations over any content: a ui-video-player, a ui-youtube-video-player, an iframe embed, an image. Until every warning it asks for is confirmed, the content is blurred and inert under a card with Cancel and the confirm action. Age comes first, then graphic. Cancel puts the card away and keeps the content covered, with a button that shows the warning again.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-content-gate
  .state.ageConfirm=\${true}
  .state.graphicConfirm=\${true}
  @content-gate:confirm=\${this.handleConfirm}
  @content-gate:cancel=\${this.handleCancel}>
  <ui-video-player .state.src=\${this.state.src} .state.lazy=\${false}></ui-video-player>
</ui-content-gate>`,
			js: `// content-gate:confirm detail.data is gate, and minAge when the gate is age.
// content-gate:cancel detail.data is gate.
static state = {
  src: '/media/clip.mp4',
  gate: '',
};
handleConfirm(domEvent) {
  this.state.gate = domEvent.detail.data.gate;
}
handleCancel(domEvent) {
  this.state.gate = domEvent.detail.data.gate;
}`,
		},
	],
	attributes: [
		{
			name: `ageConfirm`,
			type: `boolean`,
			default: `false`,
			description: `Ask the viewer to confirm their age before the content shows.`,
		},
		{
			name: `minAge`,
			type: `number`,
			default: `18`,
			description: `The age the badge, the words and the confirm action name. Anything that is not a positive number is 18.`,
		},
		{
			name: `ageConfirmed`,
			type: `boolean`,
			default: `false`,
			description: `The age warning has been confirmed. The gate writes it; a host that remembers the answer may set it.`,
		},
		{
			name: `graphicConfirm`,
			type: `boolean`,
			default: `false`,
			description: `Warn that the content is graphic or disturbing before it shows.`,
		},
		{
			name: `graphicConfirmed`,
			type: `boolean`,
			default: `false`,
			description: `The graphic warning has been confirmed. The gate writes it; a host may set it.`,
		},
		{
			name: `dismissed`,
			type: `boolean`,
			default: `false`,
			description: `Cancel put the warning away. The content stays covered and the cover offers Show warning, which clears it.`,
		},
	],
	slots: [
		{
			name: ``,
			description: `The content the warnings cover: a player, an embed, an image.`,
			sample: `<ui-text .state.text=\${'The piece plays once you confirm.'}></ui-text>`,
		},
	],
	cssVars: [
		{
			name: `--content-gate-radius`,
			default: `var(--radius-lg)`,
			description: `The corner the blurred content is clipped to. Match the content's own radius.`,
		},
	],
	events: [
		{
			name: `content-gate:confirm`,
		},
		{
			name: `content-gate:cancel`,
		},
	],
	sections: [
		{
			title: `Covering`,
			body: `While a warning is owed the content is blurred, dimmed and inert, so neither a pointer nor the keyboard reaches it, and a contained ui-backdrop frosts it behind the card. The card is a non-modal dialog named by its heading: the rest of the page stays usable. Its answer row is ui-dialog-actions; that row's events stop at the gate, which reports content-gate:confirm and content-gate:cancel. Confirming the last warning eases the blur away and moves focus to the content, so the next Tab reaches its first control. Cancel moves focus to Show warning. The card is in flow over the content: when it needs more height than the content has (a 16/9 player at phone width), the gate is as tall as the card until the warning is answered.`,
		},
		{
			title: `Any player`,
			body: `The gate holds what it covers in its default slot and knows nothing about it, so a ui-video-player, a ui-youtube-video-player, a plain iframe embed or an image all take the same warnings. The players draw no confirmation of their own.`,
		},
	],
	related: [
		`ui-video-player`,
		`ui-youtube-video-player`,
		`ui-dialog-actions`,
		`ui-backdrop`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `82ec390a3f01cb3fc60e6c58bb4e03a08238966895d940ff1676fa7fe42edba6`,
			'index.css': `8660c951717b7adf4eaaaa4d63d82aff7ad4dcaef9b1992bc0b73c307c8644a5`,
			'index.js': `496bf1be9027b6227df7f3a818cd4ba8a495120fb8991da49cbb21cd96aa5d49`,
			'manifest.js': `11e911806b67949a8dcd259b145b67e32a94257d01fe16f599c60d518caf830e`,
		},
	},
};
export default manifest;
