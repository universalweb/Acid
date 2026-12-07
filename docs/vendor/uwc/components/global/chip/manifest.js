/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `chip`,
	tag: `ui-chip`,
	className: `UIChip`,
	dirName: `chip`,
	version: `1.6.0`,
	description: `ui-chip — an interactive pill. Distinct from ui-badge (a passive status pill): a chip can be CLICKED to toggle selected (filter chips) and/or REMOVED via a trailing control (input/token chips), and carries a leading slot for an avatar/icon. The remove is a ui-icon-button in the chip's own ink. removeText names that control. Empty is Remove and the chip's words. Shares badge's tone/size vocabulary but owns its own behavior. A chip is never wider than the box it sits in: text longer than that is cut with an ellipsis and the remove control stays inside the pill. A chip that fits keeps its full width. The check is built only while the chip is selected and interactive, and kept for the next selection. A chip joins a form only while it is interactive, a selected chip submits its value the way a checkbox does, and its HTML default attribute is selected.`,
	examples: [
		{
			title: `Removable`,
			html: `  <ui-chip .state.text=\${'Red'} .state.value=\${'red'} .state.removable=\${true}
    @chip:remove=\${this.handleRemove}></ui-chip>`,
			js: `  import { UIChip } from './index.js';
  const chip = new UIChip({ text: 'Red', value: 'red', removable: true });
  document.body.append(chip);`,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The words on the pill. Words in the default slot replace them. Whitespace around a child is not words.`,
			sample: `Label`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Carried by chip:click and chip:remove.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Any other word uses the base tone.`,
			values: [
				`neutral`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `removable`,
			type: `boolean`,
			default: `false`,
			description: `Shows the remove button. On paper it stays on the screen and the chip prints plain.`,
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `A press toggles selected and emits chip:click. The chip joins a form only while this is set. The interactive attribute sets it from plain HTML, and removing the attribute clears it.`,
		},
		{
			name: `selected`,
			type: `boolean`,
			default: `false`,
			description: `The pressed state of an interactive chip. The check is built only while the chip is selected and interactive, and kept for the next selection.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Dims the chip. It answers no press and no key. A disabled fieldset does the same through formDisabled.`,
		},
		{
			name: `removeText`,
			type: `string`,
			default: `''`,
			description: `Accessible name of the remove control. Empty is Remove and the chip's words.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named interactive chip submits its value while selected, and nothing while it is clear or not interactive.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects a chip that is not selected.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Words on the pill. They replace the state text. Whitespace is not words.`,
		},
		{
			name: `leading`,
			description: `An avatar or icon before the text, drawn as a disc. A selected interactive chip adds a check beside the disc; the disc stays.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `chip:click`,
			data: {
				value: `string`,
				selected: `boolean`,
			},
		},
		{
			name: `chip:remove`,
			data: {
				value: `string`,
			},
		},
	],
	methods: [
		{
			name: `focusRemove`,
			returns: `boolean`,
			description: `Move focus to the remove control. True when focus landed inside this chip.`,
		},
	],
	sections: [
		{
			title: `Remove`,
			body: `removable shows a ui-icon-button at the end of the pill, in the ghost inherit tone, so it takes the chip tone as its ink. A press emits chip:remove with the value and never toggles the chip. The remove clears its rim (--ui-button-border-width: 0). It is a disc in the pill's end cap and does not make a removable chip taller. On a plain chip the remove is the chip's tab stop. On an interactive chip the remove stays out of the tab order, and Delete or Backspace on the focused chip removes it. A disabled chip answers neither. focusRemove() moves focus to the remove and returns whether focus landed. An interactive removable chip's face announces Delete and Backspace through aria-keyshortcuts; a disabled one does not.`,
		},
		{
			title: `Notes`,
			body: `Tone/size are data-* ATTRIBUTES so the uwc.util \`.tone-*\` text utilities can't override the chip's full-tone color (the badge/surface doctrine).`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1c78938d76cf6996c65436c62a31d1bb8e32279aee7f1be1db9b0173cc5d8c66`,
			'index.css': `c9cecdae2534d6d49a4b1924432fe24671b7d094b5c312740f0a2cca0c29cee4`,
			'index.js': `b4b265fa6b693a973ebfa5b231ad25d84ae98342ee68f05efe15507b05dd2e7f`,
			'manifest.js': `d82dbc7f73524bc5ec1b5db0ed672af9fe92fe995b50799d615cea6d2309464c`,
		},
	},
};
export default manifest;
