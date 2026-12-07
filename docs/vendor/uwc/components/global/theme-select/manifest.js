/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `theme-select`,
	tag: `ui-theme-select`,
	className: `UIThemeSelect`,
	dirName: `theme-select`,
	version: `1.9.0`,
	description: `The theme picker: a menu of every theme, with the active one checked. It is a preset of ui-menu in selection mode, with the compact chip trigger, rows from the live THEMES registry, and the active theme's dashed ring springing into a check ring. iconFace turns the trigger into a single theme icon for slim spaces. A pick cross-fades the whole page into the theme.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-theme-select
  @theme-select:change=\${this.handleTheme}></ui-theme-select>`,
			js: `// theme-select:change detail.data is value, item.
// The rows and the picked id follow the theme list. A pick calls setTheme.
static state = {
  theme: '',
};
handleTheme(domEvent) {
  this.state.theme = domEvent.detail.data.value;
}`,
		},
		{
			title: `Compact icon face`,
			html: `<ui-theme-select .state.iconFace=\${true}></ui-theme-select>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rebuilt from the theme list on connect and whenever the theme changes. A page does not seed it.`,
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
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `syncThemes writes it from the active theme. A page does not bind it. A pick calls setTheme, and that write lands here.`,
			derived: true,
		},
		{
			name: `selection`,
			type: `string`,
			default: `'single'`,
			description: `Starts at single. none is a command menu. multiple toggles a set. Any other word is none.`,
			values: [
				`none`,
				`single`,
				`multiple`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'compact'`,
			description: `Starts at compact, the chip face. Empty is the resting face. text stays quiet until hover or open. filled paints a filled trigger. Any other word is empty.`,
			values: [
				``,
				`compact`,
				`text`,
				`filled`,
			],
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Theme'`,
			description: `Trigger text when nothing is picked.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `Empty so the chip does not say Menu.`,
		},
		{
			name: `checkIcon`,
			type: `string`,
			default: `'circle-dashed'`,
			description: `Glyph on a row that is not the active theme.`,
		},
		{
			name: `activeCheckIcon`,
			type: `string`,
			default: `'circle-check'`,
			description: `Glyph on the active theme's row.`,
		},
		{
			name: `feature`,
			type: `string`,
			default: `'theme-select'`,
			description: `Event prefix. The panel and the rows are ui-menu.`,
		},
		{
			name: `iconFace`,
			type: `boolean`,
			default: `false`,
			description: `The compact icon face: the trigger is one icon button showing faceIcon, and the panel lists the themes with the check on the active one.`,
		},
		{
			name: `faceIcon`,
			type: `string`,
			default: `''`,
			description: `The icon face's glyph. Empty picks by the theme count: contrast (the light-and-dark mark) for two themes, swatch-book for more, since a two-tone mark would name only two. Theme rows carry no icon, so the face falls back to it. The chip never shows it. A menu icon the page sets wins on both faces.`,
		},
		{
			name: `iconAnimated`,
			type: `string`,
			default: `''`,
			description: `The face glyph's motion (ui-menu iconAnimated). These hover recipes play under the pointer and ease back as the pointer leaves. Empty with an empty faceIcon follows the glyph: daynight turns the contrast mark half over so its drawn half swaps sides, palette tips the swatch book on its hinge and walks its stroke round the colour wheel. With a faceIcon set, empty keeps it still.`,
			values: [
				``,
				`rainbow`,
				`bob`,
				`settings`,
				`sidebar`,
				`flip`,
				`compass`,
				`hop`,
				`daynight`,
				`palette`,
			],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{ label: 'Theme' }`,
			description: `The name's prefix: either face reads "Theme: " and the current theme, such as Theme: Dark. A page that names it differently replaces the label.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name prefix. Empty keeps Theme, so the face reads Theme: Dark.`,
				},
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Trigger words. They win when the slot has words.`,
		},
		{
			name: `trigger`,
			description: `Trigger content.`,
		},
		{
			name: `header`,
			description: `Panel content above the rows.`,
		},
		{
			name: `footer`,
			description: `Panel content below the rows.`,
		},
		{
			name: `empty`,
			description: `Replaces the empty message when no theme is showing.`,
		},
		{
			name: `value`,
			description: `Replaces the selected label in the trigger.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `theme-select:change`,
			data: {
				value: `string`,
				item: `object`,
			},
		},
		{
			name: `theme-select:select`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
				path: `array`,
			},
		},
		{
			name: `theme-select:open`,
		},
		{
			name: `theme-select:close`,
		},
	],
	sections: [
		{
			title: `On the dropdown select core`,
			body: `The theme select was a third hand-rolled popover picker. It is now a preset of ui-menu in selection mode: variant compact (the chip, painted by the menu), rows rebuilt from THEMES on every global.theme change so a runtime registerTheme() shows up, and a pick that calls setTheme. theme-manager.js stays at this path, since apps import it directly.`,
		},
		{
			title: `Compact icon face`,
			body: `For a phone, a slim window or a crowded bar, iconFace true replaces the chip with one icon button: the contrast mark when there are two themes, which turns half over under a pointer so its drawn half swaps sides, or a swatch book when there are more, which tips on its hinge and cycles its colour. faceIcon and iconAnimated set any other glyph and motion, such as palette with palette or sun-moon with daynight. It opens the same panel, which shows every theme and the check on the active one, so the face stays small and the choice stays visible. The hover tip names the current theme, and the button is named Theme and the current theme, so a screen reader hears the choice the icon does not show.`,
		},
		{
			title: `The active-theme lead`,
			body: `Each row leads with circle-dashed; the active theme's is circle-check. When the active theme changes, the old ring spins away 150deg while shrinking into a blur and the new one springs in from the other side (cubic-bezier(0.34, 1.56, 0.64, 1), 2.5 × --duration-fast, about 0.45s). The row icons carry ui-icon's spring swap, so the motion is the icon's --icon-swap-preset-* properties. A parent can still set the public --icon-swap-* tokens to override it. The menu holds its close until the swap lands, and reduced motion makes it instant.`,
		},
		{
			title: `The stored choice`,
			body: `theme-manager.js keeps the picked id in localStorage under theme.mode. Only an explicit setTheme writes it, and clearThemeChoice removes it. With no choice the page shows globalState.defaultTheme when that id is a registered theme, and the default theme, dark (DEFAULT_THEME), otherwise, whatever the system or the hour. setDefaultTheme writes that id. A stored choice still wins. An id the registry does not hold is not a choice: the page shows the app default or the default theme, and the stored value is left alone. setTheme of an id the registry does not hold applies that same default and writes it, unless persist is false. registerTheme adds a theme and leaves the built-ins in place. unregisterTheme removes one. An id a theme used to have reads as that theme's id now, so codex is light, both as a stored choice and as an argument to setTheme. The same rename applies to globalState.defaultTheme.`,
		},
	],
	related: [
		`ui-theme-toggle`,
		`ui-menu`,
		`ui-icon-menu`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3c406c925b859aeaa5f790df4f1ef42cd37d7a75f04e222f10ffaa161c822fff`,
			'index.css': `5a557b3ee95e030c538d938ce6cbf362284b03f3e9302719ea1300313047cea1`,
			'index.js': `fc09a1f07aeede20d51fe9301cbe3e35105cd6cc2711ff89b64d939a8ef6a220`,
			'manifest.js': `48808ec43b17086b2a780dd1b3c63625313b2b43a4919c41bae2a9c0c02ce531`,
		},
	},
};
export default manifest;
