/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `maximize-button`,
	tag: `ui-maximize-button`,
	className: `UIMaximizeButton`,
	dirName: `maximize-button`,
	version: `1.1.2`,
	quickDemo: `true`,
	description: `ui-maximize-button — the one maximize and restore toggle. An icon button whose glyph turns into its other shape when maximized changes: maximize-2 into minimize-2, or for kind fullscreen maximize into minimize. The owner writes maximized; a press asks for the other state with maximize-button:toggle and the button never flips itself. The tooltip names the press it offers (Maximize or Restore, Fullscreen or Exit fullscreen) and also names the button. An owner gives both names in its own words with growTooltip and shrinkTooltip. Size, variant, tone and radius are ui-icon-button's.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-maximize-button .state.maximized=\${this.state.maximized} @maximize-button:toggle=\${this.handleMaximize}></ui-maximize-button>`,
			js: `  import { UIMaximizeButton } from './index.js';
  const host = new UIMaximizeButton({ maximized: false });
  host.addEventListener('maximize-button:toggle', (event) => {
    host.state.maximized = event.detail.data.maximized;
  });
  document.body.append(host);`,
		},
		{
			title: `Fullscreen`,
			html: `  <ui-maximize-button .state.kind=\${'fullscreen'} .state.maximized=\${this.state.fullscreen} .state.size=\${'sm'} .state.radius=\${'circle'}></ui-maximize-button>`,
			js: `  import { UIMaximizeButton } from './index.js';
  const host = new UIMaximizeButton({ kind: 'fullscreen', size: 'sm', radius: 'circle' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `maximized`,
			type: `boolean`,
			default: `false`,
			description: `Which glyph shows and which name the tooltip gives. The owner writes it. The button only asks for the other state, so a refused request (a fullscreen the page did not grant) keeps the right glyph.`,
		},
		{
			name: `kind`,
			type: `string`,
			default: `'maximize'`,
			description: `maximize: maximize-2 and minimize-2, named Maximize and Restore. fullscreen: maximize and minimize, named Fullscreen and Exit fullscreen. Any other word is maximize.`,
			values: [`maximize`, `fullscreen`],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `The button writes it. maximize uses maximize-2 and minimize-2. fullscreen uses maximize and minimize. maximized picks the restore glyph.`,
			derived: true,
		},
		{
			name: `growTooltip`,
			type: `string`,
			default: `''`,
			description: `The owner's name for the press that maximizes, in its own words: the tooltip and the button's name while maximized is false. Empty keeps the kind's name (Maximize or Fullscreen).`,
		},
		{
			name: `shrinkTooltip`,
			type: `string`,
			default: `''`,
			description: `The owner's name for the press that restores, while maximized is true. Empty keeps the kind's name (Restore or Exit fullscreen).`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The ui-button steps. Empty is md. Any other word is set on the face.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'ghost'`,
			description: `The face, as on ui-icon-button. Empty and icon are ghost. Any other word is set on the face.`,
			values: [
				`ghost`,
				`solid`,
				`outline`,
				`link`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `''`,
			description: `square is no corner. circle is a disc. Empty and rounded are the slight corner. Any other word is the slight corner.`,
			values: [
				``,
				`square`,
				`circle`,
			],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The tooltip already names the button; aria.label overrides that name.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The button name. Empty keeps the tooltip.`,
				},
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks the press. A disabled button sends no toggle.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--icon-swap-duration`,
			default: `0.34s`,
			description: `Length of the turn from one glyph to the other. Set on the host to change it.`,
		},
		{
			name: `--icon-swap-ease`,
			default: `cubic-bezier(0.34, 1.56, 0.64, 1)`,
			description: `Curve of the turn: a spring that overshoots a little.`,
		},
		{
			name: `--icon-swap-enter-from`,
			default: `rotate(-90deg) scale(0.5)`,
			description: `Where the incoming glyph starts.`,
		},
		{
			name: `--icon-swap-exit-to`,
			default: `rotate(90deg) scale(0.5)`,
			description: `Where the outgoing glyph ends.`,
		},
	],
	events: [
		{
			name: `maximize-button:toggle`,
			data: {
				maximized: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Owner writes the state`,
			body: `A press emits maximize-button:toggle with maximized set to the state it asks for. The owner writes its own state and binds it back (.state.maximized=\${this.state.maximized}), then stops the toggle event and emits its own (modal:maximize, panel:maximize, expandable-card:maximize). The button does not flip maximized itself, as ui-button never flips pressed. The label changes with the state, so the button sets no aria-pressed.`,
		},
		{
			title: `The turn`,
			body: `One ui-icon whose name changes; its swap cross-fade draws the morph. The outgoing glyph turns a quarter and halves while the incoming one arrives from a quarter the other way, so the pair reads as one icon turning over. The four --icon-swap-* properties on the host set it, and the first paint draws the right glyph without a swap.`,
		},
		{
			title: `Users`,
			body: `ui-modal's window strip, ui-panel's maximizable header, ui-expandable-card's maximizable head (and ui-ai-worker and ui-ai-memory), ui-video-player's fullscreen control and ui-media-toolbar's fullscreen tool. A new grow and shrink control uses this rather than swapping an icon name by hand.`,
		},
	],
	related: [
		`ui-icon-button`,
		`ui-close-button`,
		`ui-modal`,
		`ui-panel`,
		`ui-expandable-card`,
		`ui-video-player`,
		`ui-media-toolbar`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `ff1b9d5eaa40e6d6c049496a13c70a087a8bd6cc8ef58555d189ca11c41ee823`,
			'index.css': `fcde3bbee8127c2bcef71635cb10e9bac4eb09dc79d46c8a80f515439434a388`,
			'index.js': `a6412ad1e39e2b0fbc035dd6c8b04495e38d2817e42f59e102a57f3cd58babe5`,
			'manifest.js': `8ac710561b1593fa907fd8335a5c7f6e7b7988c3663435fdf2a7a8c7105286cc`,
		},
	},
};
export default manifest;
