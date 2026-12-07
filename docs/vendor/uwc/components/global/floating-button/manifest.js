/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `floating-button`,
	tag: `ui-floating-button`,
	className: `UIFloatingButton`,
	dirName: `floating-button`,
	version: `1.2.4`,
	description: `ui-floating-button — A button that floats in a corner of the screen: an icon disc, or an icon and text pill when extended. It is composed over ui-button and parked in a viewport corner by an inner position: fixed wrapper while the host stays display: contents. position static keeps it inline. text is the words. The default slot is those words too and wins when it has words. An icon-only disc keeps the words as its tooltip, which is its accessible name. aria forwards to ui-button and overrides that name. There is no caption.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-floating-button .state.icon=\${'plus'} .state.text=\${'New'} @floating-button:click=\${this.create}></ui-floating-button>
  <ui-floating-button .state.icon=\${'edit'} .state.extended=\${true} .state.position=\${'bottom-start'}>Compose</ui-floating-button>
  <ui-floating-button .state.icon=\${'plus'} .state.position=\${'static'}></ui-floating-button>`,
			js: `  import { UIFloatingButton } from './index.js';
  const host = new UIFloatingButton({ icon: 'plus', text: 'New' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name on the button. An icon-only disc uses it as the face.`,
			sample: `plus`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The words. An extended pill shows them. An icon-only disc keeps them as the tooltip, and the default slot wins when it has words.`,
			sample: `Add`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'primary'`,
			description: `Passed to the ui-button. Empty is neutral. Any other word is set on the face and draws the variant's base.`,
			values: [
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
			default: `'lg'`,
			description: `Passed to the ui-button. Empty is md. Any other word is set on the face.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `extended`,
			type: `boolean`,
			default: `false`,
			description: `An icon and the words in a pill. Off is an icon disc, and the words stay the tooltip.`,
		},
		{
			name: `position`,
			type: `string`,
			default: `'bottom-end'`,
			description: `The corner the button floats in. static keeps it inline.`,
			values: [
				`bottom-end`,
				`bottom-start`,
				`top-end`,
				`top-start`,
				`static`,
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Passed to the ui-button.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Forwarded to ui-button. aria.label overrides the computed name. Empty values are omitted.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name. It overrides the computed name.`,
				},
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Words. Wins when it has words. An extended pill shows them. An icon-only disc uses them as the tooltip.`,
		},
	],
	cssVars: [
		{
			name: `--floating-inset-block-end`,
			default: `--floating-inset plus the bottom safe area`,
			description: `:root. The seat from the bottom edge for a bottom corner. Shared with ui-speed-dial. An app whose dock or status bar sits there sets it to clear that bar.`,
		},
		{
			name: `--floating-inset-block-start`,
			default: `--floating-inset plus the top safe area`,
			description: `:root. The seat from the top edge for a top corner. An app with a top bar sets it to --top-bar-clearance.`,
		},
		{
			name: `--floating-inset-inline-start`,
			default: `--floating-inset plus the left safe area`,
			description: `:root. The seat from the start edge for a start corner.`,
		},
		{
			name: `--floating-inset-inline-end`,
			default: `--floating-inset plus the right safe area`,
			description: `:root. The seat from the end edge for an end corner.`,
		},
	],
	events: [
		{
			name: `floating-button:click`,
		},
	],
	sections: [
		{
			title: `Placement`,
			body: `position is bottom-end (default), bottom-start, top-end, top-start, or static for an inline button. tone and size forward to ui-button; the default size is lg. text is the words. The default slot wins when it has words. An extended pill shows them. An icon-only disc uses them as the tooltip, which is the accessible name.`,
		},
	],
	related: [`ui-button`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `cc37b8d232b1e541324bbf6111e7448062333ef72f0b1bcfc444077318b8eb8b`,
			'index.css': `1c2b609dd9d1defa78636df1559c2f340b9a27819c366ee487f676fc0da819fc`,
			'index.js': `ab3316ae8eaa063f95ddaded6eb51e9190bea84a276692ace9899fca9d6bf138`,
			'manifest.js': `e12aed1b90a2e1c417be24855a2df3708936d089583cce16e622d6b16945cd62`,
		},
	},
};
export default manifest;
