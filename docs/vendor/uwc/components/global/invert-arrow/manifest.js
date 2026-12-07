/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `invert-arrow`,
	tag: `ui-invert-arrow`,
	className: `UIInvertArrow`,
	dirName: `invert-arrow`,
	version: `1.0.2`,
	quickDemo: `true`,
	description: `A caret that folds to the opposite point when its parent marks it inverted. The parent owns that flag, and the glyph turns rather than swapping.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-invert-arrow .state.name=\${'chevron-down'}></ui-invert-arrow>`,
			js: ``,
		},
		{
			title: `Flip`,
			html: `<button type="button" @click=\${this.handleFlip}>Flip</button>
<ui-invert-arrow .state.inverted=\${this.state.inverted}></ui-invert-arrow>`,
			js: `static state = {
  inverted: false,
};
handleFlip(domEvent) {
  this.state.inverted = true;
}`,
		},
	],
	attributes: [
		{
			name: `name`,
			type: `string`,
			default: `'chevron-down'`,
			description: `Glyph name. Empty uses chevron-down.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'sm'`,
			description: `Forwarded to the icon. Empty is sm. Any other word is set on the icon and draws no step.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `inverted`,
			type: `boolean`,
			default: `false`,
			description: `Folds the caret to the opposite point. The parent owns this.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--ui-invert-arrow-turn`,
			description: `A parent sets 180deg on itself while its panel is open and the caret folds with it; the property inherits into the shadow and drives the turn.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `Inverts on \`.state.inverted\` or an ancestor's \`--ui-invert-arrow-turn: 180deg\`, never on hover. The fold is a rotateX turn, so the two strokes flatten into a line and open into the opposite caret in every engine; a CSS \`d\` morph is not drawn by WebKit, so every iOS browser showed a still caret.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4b4c81021bd14df4e65f8a523efee75bcb8052f8cf3276a8b6a8e369f5d4df89`,
			'index.css': `5b6bd14653a5d13230dda08dd27c440cd3c589a942671a8fb7ac7462d76a44c8`,
			'index.js': `3818e4fd6dd3b0924219769aa8a07890303b620acc9b7ae3af757218b85773d4`,
			'manifest.js': `2cc438131736c756bba5a06f018e496d53bb8d6fc624f79bc7ce4ce906039fa6`,
		},
	},
};
export default manifest;
