/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `theme-toggle`,
	tag: `ui-theme-toggle`,
	className: `UIThemeToggle`,
	dirName: `theme-toggle`,
	version: `1.2.0`,
	description: `ui-theme-toggle — flips between two themes, a light side and a dark side. The icon menu face shows the current side's icon and lists both themes. The switch face sets a sun and a moon around a switch. Both read and write the one theme store (global.theme, setTheme). A pick or a flip cross-fades the whole page into the theme.`,
	examples: [
		{
			title: `Icon menu`,
			html: `<ui-theme-toggle @theme-toggle:change=\${this.handleThemeChange}></ui-theme-toggle>`,
			js: `// detail.data is { value }: the theme id the toggle applied.
static state = {
  theme: '',
};
handleThemeChange(domEvent) {
  this.state.theme = domEvent.detail.data.value;
}`,
		},
		{
			title: `Switch`,
			html: `<ui-theme-toggle .state.face=\${this.state.face}></ui-theme-toggle>`,
			js: `static state = {
  face: 'switch',
};`,
		},
		{
			title: `Another pair`,
			html: `<ui-theme-toggle .state.themes=\${this.state.themes} .state.icons=\${this.state.icons}></ui-theme-toggle>`,
			js: `// The light side comes first.
static state = {
  themes: ['light', 'midnight'],
  icons: ['sun', 'moon-star'],
};`,
		},
	],
	attributes: [
		{
			name: `themes`,
			type: `Array<string>`,
			default: `['light', 'dark']`,
			description: `Two registered theme ids. The first is the light side, the second the dark side.`,
		},
		{
			name: `icons`,
			type: `Array<string>`,
			default: `['sun', 'moon']`,
			description: `Each side's icon, in the same order as themes.`,
		},
		{
			name: `face`,
			type: `string`,
			default: `'menu'`,
			description: `menu is an icon menu. Its face shows the current side's icon and its panel lists both themes. switch is the two icons around a ui-switch, on for the dark side. Any other word is the menu.`,
			values: [`menu`, `switch`],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Sizes the menu's trigger, or the switch and its two icons. md reaches the menu as empty, which is its md step. Any other word is passed to the face.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `shape`,
			type: `string`,
			default: `'pill'`,
			description: `Passed to the inner switch. pill is the stadium. pinch is two round lobes. Any other word is passed to the switch. The toggle does not paint it.`,
			values: [`pill`, `pinch`],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `Passed to the inner switch. vertical turns the track a quarter turn. Any other word is passed to the switch.`,
			values: [`horizontal`, `vertical`],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `palette`,
			type: `string`,
			default: `'classic'`,
			description: `Passed to the inner switch. classic is grey off and green on. accent paints the on track in the accent. mono paints it in the text colour. Any other word is passed to the switch.`,
			values: [
				`classic`,
				`accent`,
				`mono`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `emptyColor`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. Paints the off track.`,
			values: [
				``,
				`var(--color-success)`,
				`var(--color-danger)`,
				`var(--color-accent)`,
				`oklch(0.78 0.12 230)`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `checkedColor`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. Paints the on track.`,
			values: [
				``,
				`var(--color-success)`,
				`var(--color-danger)`,
				`var(--color-accent)`,
				`oklch(0.78 0.12 230)`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `thumbColor`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. Paints the thumb.`,
			values: [
				``,
				`var(--color-success)`,
				`var(--color-danger)`,
				`var(--color-accent)`,
				`oklch(0.78 0.12 230)`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `checkedThumbColor`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. Paints the thumb while the switch is on.`,
			values: [
				``,
				`var(--color-success)`,
				`var(--color-danger)`,
				`var(--color-accent)`,
				`oklch(0.78 0.12 230)`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{ label: 'Theme' }`,
			description: `The menu face's name prefix. The face reads "Theme: Dark".`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The menu face's name prefix. Empty keeps Theme.`,
				},
			],
		},
		{
			name: `switchAria`,
			type: `object`,
			default: `{ label: 'Dark mode' }`,
			description: `The switch face's name. The switch is on for the dark side.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The switch face's name. Empty keeps Dark mode.`,
				},
			],
		},
		{
			name: `offText`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. The word in the track while it is off.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `onText`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. The word in the track while it is on.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `offLabel`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. What the off position means, at its start end.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `onLabel`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. What the on position means, at its far end.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `sidePlacement`,
			type: `string`,
			default: `'beside'`,
			description: `Passed to the inner switch. beside puts the side words at the ends. above or below centres each over or under its end. Empty is beside. Any other word is passed to the switch.`,
			values: [
				`beside`,
				`above`,
				`below`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. A glyph on the face. Empty draws none.`,
			values: [
				``,
				`sun`,
				`moon`,
				`palette`,
				`circle`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `checkedIcon`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. A named mark for the on face.`,
			values: [
				``,
				`sun`,
				`moon`,
				`palette`,
				`circle`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `indeterminateIcon`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. A named mark for the indeterminate face.`,
			values: [
				``,
				`sun`,
				`moon`,
				`palette`,
				`circle`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `negativeIcon`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. A named mark for the off face.`,
			values: [
				``,
				`sun`,
				`moon`,
				`palette`,
				`circle`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `layout`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. Empty is the row. item stretches that row across its line. tile floats the box as a metro part. Any other word is passed to the switch.`,
			values: [
				``,
				`item`,
				`tile`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `indeterminateColor`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. Writes the partial colour.`,
			values: [
				``,
				`var(--color-success)`,
				`var(--color-danger)`,
				`var(--color-accent)`,
				`oklch(0.78 0.12 230)`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `negativeColor`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. Writes the negative colour.`,
			values: [
				``,
				`var(--color-success)`,
				`var(--color-danger)`,
				`var(--color-accent)`,
				`oklch(0.78 0.12 230)`,
			],
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Passed to the inner switch. Presses are ignored.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `invalid`,
			type: `boolean`,
			default: `false`,
			description: `Passed to the inner switch. An on switch turns its track the danger colour.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `Passed to the inner switch.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. The words beside it.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. A second line.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Passed to the inner switch. The form name.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `'on'`,
			description: `Passed to the inner switch. The token it submits while on.`,
			off: [
				{
					when: {
						face: [`menu`],
					},
					reason: `Only on the switch face.`,
				},
			],
		},
		{
			name: `side`,
			type: `number`,
			default: `0`,
			description: `Written by the toggle from global.theme: 0 is the light side, 1 the dark side. A page does not bind it.`,
			derived: true,
		},
		{
			name: `items`,
			type: `Array<object>`,
			default: `[]`,
			description: `Written by the toggle from themes and icons: the menu's two rows. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The theme id.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The theme name.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The side's icon.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `theme-toggle:change`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `The theme store`,
			body: `The toggle keeps no theme of its own. It reads global.theme, which theme-manager publishes, and a pick, a flip or toggle() calls setTheme, which stores the choice. Every theme control on the page follows the same store, so ui-theme-select and the toggle never disagree.`,
		},
		{
			title: `A theme outside the pair`,
			body: `A current theme that is neither of the two takes the side of its mode: with light and dark, midnight and hypr read as the dark side. A flip moves to the other side's theme.`,
		},
		{
			title: `Methods`,
			body: `toggle() flips to the other side's theme and emits theme-toggle:change, the same as a pick in the menu or a press on the switch. A keyboard shortcut calls it.`,
		},
	],
	related: [
		`ui-theme-select`,
		`ui-icon-menu`,
		`ui-switch`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7e7e1d2babe59c48cbb0c4f9cab16ca96e9e3a02feede3e0914d6dcbdaae967d`,
			'index.css': `6430c10ffc60e9a811b37b5b2d1a4428d6eb80faeae7e1366025007514a402f9`,
			'index.js': `ce726bd6dd7604e5b73f0c6555d1350f48cea361064574cf672db32c8a45ac28`,
			'manifest.js': `0b2c4495ac283165619454c348f0ceaabde3fc35d6aa0e93ff90180c328d8d33`,
		},
	},
};
export default manifest;
