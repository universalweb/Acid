/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `multi-select`,
	tag: `ui-multi-select`,
	className: `UIMultiSelect`,
	dirName: `multi-select`,
	version: `1.3.4`,
	description: `ui-multi-select — A menu for picking several options, each shown as a chip. It is ui-menu with selection multiple and display chip. selectionChips() paints removable chips before the trigger button. maxSelectedLabels defaults to auto: the chips show while they fit on one line, and selectedItemsText shows once two or more would wrap. A number collapses past that count. null always shows the chips. crunched is read-only and is true while auto shows the summary. While chips show, the caret keeps its cell. An icon face carries the pick count on its badge, so the multi-select paints no chips. Backspace on the focused trigger removes the last chip. A pick emits multi-select:change { values, items }. The panel, the rows and the open flag are ui-menu.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-multi-select
  .state.items=\${this.state.items}
  .state.values=\${this.state.values}
  @multi-select:change=\${this.handlePick}></ui-multi-select>`,
			js: `// multi-select:change detail.data is values, items.
// values is the seed. A pick writes liveValues. The same seed does not revert a pick.
static state = {
  values: [
    'solo',
  ],
  items: [
    {
      label: 'Solo',
      value: 'solo',
    },
    {
      label: 'Team',
      value: 'team',
    },
  ],
};
handlePick(domEvent) {
  this.state.values = domEvent.detail.data.values;
}`,
		},
	],
	attributes: [
		{
			name: `clearText`,
			type: `string`,
			default: `'Clear'`,
			description: `Accessible name of the clear control. Empty is Clear. The button shows clearIcon.`,
		},
		{
			name: `maxSelectedLabels`,
			type: `string | number | null`,
			default: `'auto'`,
			description: `auto shows the chips while they fit on one line and selectedItemsText once two or more would wrap. null always shows the chips. A count collapses past that number, and 0 collapses any pick. Any other word is read as that count.`,
			values: [`auto`, null],
		},
		{
			name: `crunched`,
			type: `boolean`,
			default: `false`,
			description: `Read-only. True while auto shows selectedItemsText. The field sets it when two or more chips wrap, and clears it when the row fits on one line again.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Trigger words. They win when the slot has words, and they name the trigger.`,
		},
		{
			name: `trigger`,
			description: `Trigger content. A slotted invert arrow turns while the panel is open.`,
		},
		{
			name: `header`,
			description: `Panel content above the search.`,
		},
		{
			name: `footer`,
			description: `Panel content below the rows.`,
		},
		{
			name: `empty`,
			description: `Replaces the empty message when no option is showing.`,
		},
		{
			name: `value`,
			description: `Replaces the selected label in the trigger.`,
		},
	],
	cssVars: [
		{
			name: `--menu-trigger-hit`,
			default: `unset`,
			description: `The block size of the text trigger at every size. Unset, the trigger reads --control-size for its size. The preset inherits the menu sheet.`,
		},
	],
	events: [
		{
			name: `multi-select:change`,
		},
		{
			name: `multi-select:select`,
		},
		{
			name: `multi-select:open`,
		},
		{
			name: `multi-select:close`,
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `values is the inbound seed. Picks write liveValues and emit multi-select:change { values, items }. Chips bind liveValues. Re-applying the same seed does not revert a pick. A different values array is adopted and does not emit.`,
		},
		{
			title: `Surface`,
			body: `The panel is ui-menu and anchors on the chip-field shell, so its width matches the field. state.open shows it, false hides it, and the popover toggle writes it back. A disabled control forces it false. The field is the menu's chip rail: chips sit inside the bordered shell, the caret is the menu invert arrow at the trigger's inline end, and the clear control is the trail. While chips show, the caret keeps its cell and the chips wrap instead of pushing it. A click on the chip row itself opens the panel. A chip and its remove control do not. A chip remove that held focus hands it to the remove of the chip now in its place, else the one before it, else the trigger (FocusAfterRemove, core/dom/focus.js).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9d9dc37605e8aa63b7bc7e6a238887c1894e2c3b1f49dcc9548eaff12d92c2d8`,
			'index.css': `9f8dba5913f4c22c2de2ddbeb5b6115e18f201ec78791ea161ce71b52e1d5ec5`,
			'index.js': `f8c010e180bf9c214a02a95332187c83f7ebea64e1ee39225f445142cc6748f1`,
			'manifest.js': `23d94826a42e2f263181c807882070024b726f42b26f0bffdb2d71dbd09af6bd`,
		},
	},
};
export default manifest;
