/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `pick-list`,
	tag: `ui-pick-list`,
	className: `UIPickList`,
	dirName: `pick-list`,
	version: `1.2.3`,
	description: `Two lists. Move rows from Available to Selected with the transfer buttons, a per-row arrow, or a drag. Dropping on the other pane inserts at the mark; dragging within a pane reorders it. A pane with a sort comparator stays sorted: a drop anywhere lights the whole pane and sorts the row in. Escape or a cancelled pointer puts the row back.`,
	examples: [
		{
			title: `Two panes`,
			html: `<ui-pick-list
  .state.items=\${this.state.available}
  .state.target=\${this.state.chosen}
  .state.moveButtons=\${true}
  .state.reorderTarget=\${true}
  @pick-list:change=\${this.handleChange}></ui-pick-list>`,
			js: `// pick-list:change detail.data is items, target.
// pick-list:add and pick-list:remove detail.data is items, item.
// pick-list:reorder detail.data is pane, items, target, from, to, count.
static state = {
  available: [
    {
      id: 'eth',
      label: 'Ethereum',
    },
  ],
  chosen: [
    {
      id: 'viat',
      label: 'Viat',
    },
  ],
};
handleChange(domEvent) {
  this.state.available = domEvent.detail.data.items;
  this.state.chosen = domEvent.detail.data.target;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Source pane rows. Each row is { id, value, label, selected, disabled }.`,
			sample: [
				{
					id: `ada`,
					label: `Ada`,
				},
				{
					id: `grace`,
					label: `Grace`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Row id. Empty falls through to the value, then the label.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `A name kept when the id is empty.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The row text.`,
				},
				{
					name: `selected`,
					type: `boolean`,
					optional: true,
					description: `The row is selected.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be moved.`,
				},
			],
		},
		{
			name: `target`,
			type: `array`,
			default: `[]`,
			description: `Target pane rows. Same shape as items.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Row id. Empty falls through to the value, then the label.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `A name kept when the id is empty.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The row text.`,
				},
				{
					name: `selected`,
					type: `boolean`,
					optional: true,
					description: `The row is selected.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be moved.`,
				},
			],
		},
		{
			name: `sourceHeading`,
			type: `string`,
			default: `Available`,
			description: `Heading above the source pane. Move-button labels use it as the destination name.`,
		},
		{
			name: `targetHeading`,
			type: `string`,
			default: `Selected`,
			description: `Heading above the target pane.`,
		},
		{
			name: `reorderTarget`,
			type: `boolean`,
			default: `true`,
			description: `Shows the target up/down/top/bottom buttons and allows a same-pane drop to reorder that pane.`,
		},
		{
			name: `reorderSource`,
			type: `boolean`,
			default: `true`,
			description: `Allows a same-pane drop to reorder the source pane.`,
		},
		{
			name: `sourceSort`,
			type: `string|function|null`,
			default: `null`,
			description: `label keeps the source pane sorted by its row text: every arrival is sorted in, and the pane never reorders by drag. A function (left, right) => number does the same from JS. compareByLabel is that function, exported. A template cannot pass a bare function, because a function in a binding is called. null, and any other word, keeps the given order.`,
		},
		{
			name: `targetSort`,
			type: `string|function|null`,
			default: `null`,
			description: `Same as sourceSort, for the target pane. A sorted target also leaves the reorder buttons out.`,
		},
		{
			name: `moveButtons`,
			type: `boolean`,
			default: `false`,
			description: `Each row gets an arrow that moves that one row to the other pane, appended. Off by default.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. One entry per Selected row, in order. A row's name is its id, else its value, else its label.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `Empty fails with Please select at least one item. The check focuses Available.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Transfers, reordering and drags are ignored. A disabled fieldset does the same. The face dims and is inert, and nothing submits. A write to the value still lays the rows out.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--pick-list-row-gap`,
			default: `var(--space-3, 0.5rem)`,
			description: `Space between rows in each pane. The static-list step of the spacing standard: persistent selections must read as separate rows.`,
		},
		{
			name: `--pick-list-icon-size`,
			default: `1.12em`,
			description: `Glyph size inside a row's drag grip. An em of the grip, not a rem icon step. The transfer, reorder and row arrows are ui-icon-button and follow its size steps.`,
		},
		{
			name: `--pick-list-move-rotate`,
			default: `0deg`,
			description: `Rotation inherited by the per-row arrow. The stacked container sets 90deg.`,
		},
	],
	events: [
		{
			name: `pick-list:add`,
			data: {
				items: `array`,
				item: `object`,
			},
		},
		{
			name: `pick-list:remove`,
			data: {
				items: `array`,
				item: `object`,
			},
		},
		{
			name: `pick-list:reorder`,
			data: {
				pane: `string`,
				items: `array`,
				target: `array`,
				from: `number`,
				to: `number`,
				count: `number`,
			},
		},
		{
			name: `pick-list:change`,
			data: {
				items: `array`,
				target: `array`,
			},
		},
	],
	sections: [
		{
			title: `Transfer`,
			body: `addSelected, removeSelected, addAll, removeAll, a per-row arrow, and a cross-pane drop all call transfer(fromKey, toKey, rows, atIndex). atIndex is the slot after the moved rows have been removed; omit it to append. Moved rows clear selected. Disabled rows stay. pick-list:add fires when rows enter the target pane, pick-list:remove when they leave it, then pick-list:change. The payload is { items, item } with item the first moved row.`,
		},
		{
			title: `Drag`,
			body: `The grip starts a DragReorder; the label click still toggles selection. InsertMark paints the landing slot. A drop on the other pane moves that one row (not the rest of the selection) to the painted index. A drop on the same pane reorders it while that pane reorders (reorderSource, reorderTarget). pick-list:reorder names the pane and carries both lists, so a listener that persisted target keeps working. Escape or pointercancel restores the row. The hit test uses each pane's box, so it still resolves when the panes stack under 32rem. Every drop lands from where it was let go: the dropped row glides from the pointer into its slot, in either pane, and the rows the mark moved stay where it put them.`,
		},
		{
			title: `Sorted panes`,
			body: `sourceSort / targetSort keep a pane sorted with a stable sort. A drag over a sorted destination draws no insert bar and opens no slot: the whole pane lights up (data-drop-target), the source still closes the vacated slot (InsertMark bar:false), and the drop sorts the row in. The transfer buttons and the per-row arrow sort in the same way. A sorted pane has no manual order, so a drag inside it restores, and a sorted target leaves its reorder buttons out. New rows or a new comparator re-sort in place without an event.`,
		},
		{
			title: `Move buttons`,
			body: `moveButtons is off until set. The glyph is arrow-right on a source row and arrow-left on a target row. RTL mirrors it, and the stacked container sets --pick-list-move-rotate to 90deg so the same glyphs point down and up. The accessible name is "Move <label> to <other heading>". The click does not toggle selection. A disabled row's button is disabled. Pane, heading, and the flag live on the row component, not on the caller's item. The row's click handler is handleMoveClick: handleMove is the framework's connectedMoveCallback entry, and shadowing it sent every keyed-moved row to the other pane.`,
		},
		{
			title: `Form`,
			body: `The pick list is a form control. name submits one entry per Selected row, in order, and each entry is that row's name: its id, else its value, else its label. No Selected rows send nothing. required fails when nothing is chosen, with Please select at least one item, and the check focuses Available. disabled blocks transfers, reordering and drags, and a disabled fieldset does the same: the face dims and is inert, and nothing submits. A write still lays the rows out while it is disabled. The value is the Selected rows' names. A write takes those names in order, drops a name no row has, and a write that is not a list empties Selected. Rows that leave Selected go to the end of Available, the rows that were already there first, then the ones Selected let go, each in the order they held. It ignores a row's disabled flag, clears selected on a row that changes panes, re-sorts a sorted pane, and sends no pick-list:add, pick-list:remove, pick-list:change or pick-list:reorder. Reset puts both panes back in the order they held when the element connected. A platform restore lays out Selected only.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5280514341e9875b8d5989ab65690c02e2c0bbd1689ec996283d42f8e82dc656`,
			'index.css': `f599b8b9992982bc15fa6795f783971954b4285a13ebdba0ad2d8805e0786f7f`,
			'index.js': `9060224e5c5300a86fa66a604c0be912afeec32dad6175419959a0f8d96b3749`,
			'manifest.js': `7425f084f1dd764928a3479ef842f8e431cb8c65903665da115cec256e1a5347`,
		},
	},
};
export default manifest;
