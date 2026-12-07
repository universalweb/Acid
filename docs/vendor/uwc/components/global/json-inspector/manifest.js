/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `json-inspector`,
	tag: `ui-json-inspector`,
	className: `UIJsonInspector`,
	dirName: `json-inspector`,
	version: `1.3.7`,
	description: `ui-json-inspector — A collapsible tree view of any value or JSON text, with search and copy. It takes any JS value or a JSON string, such as raw tx/block payloads or agent tool I/O. Type-tinted values, a per-row copy of the path, the value, or both, live search/filter, and a starting depth limit. The toolbar never sets the inspector's minimum width: the filter field takes a 12rem basis and grows into the row, and the buttons wrap under it in a narrow container. ARCHITECTURE — FLAT ROWS, PARENT OWNS THE DATA.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-json-inspector
  .data=\${this.state.payload}
  .state.expandDepth=\${1}
  .state.filter=\${'signer'}></ui-json-inspector>`,
			js: `static state = {
  payload: {
    signer: 'ada',
    block: {
      height: 4182907,
    },
  },
};`,
		},
	],
	attributes: [
		{
			name: `rootLabel`,
			type: `string`,
			default: `'root'`,
			description: `Label of the top row and the first segment of every path. A change re-reads the data.`,
		},
		{
			name: `expandDepth`,
			type: `number`,
			default: `1`,
			description: `Levels open on load. A change re-reads the data.`,
		},
		{
			name: `filter`,
			type: `string`,
			default: `''`,
			description: `Search text, matched case-insensitively against keys and primitive values. Matching rows show with their ancestors.`,
		},
		{
			name: `copyPath`,
			type: `boolean`,
			default: `true`,
			description: `Shows each row's three copy buttons and builds the copy text.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The visible rows the inspector derives, one ui-json-row each. Read it; do not write it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The row. It is the path.`,
				},
				{
					name: `path`,
					type: `string`,
					description: `The path from the root.`,
				},
				{
					name: `keyLabel`,
					type: `string`,
					description: `The key, or the index of an array entry.`,
				},
				{
					name: `isIndex`,
					type: `boolean`,
					description: `True when the key is an array index.`,
				},
				{
					name: `depth`,
					type: `number`,
					description: `How deep the row sits. The root is 0.`,
				},
				{
					name: `valueType`,
					type: `string`,
					description: `The kind of value, such as string, number, array, or object.`,
				},
				{
					name: `expandable`,
					type: `boolean`,
					description: `True when the row has children under the depth cap.`,
				},
				{
					name: `expanded`,
					type: `boolean`,
					description: `True when those children are in the list.`,
				},
				{
					name: `childCount`,
					type: `number`,
					description: `How many children the value has.`,
				},
				{
					name: `preview`,
					type: `string`,
					description: `The short reading of the value.`,
				},
				{
					name: `valueText`,
					type: `string`,
					description: `The copy text. Empty when copy is off.`,
				},
				{
					name: `matched`,
					type: `boolean`,
					description: `True when the row itself matches the filter.`,
				},
				{
					name: `copyPath`,
					type: `boolean`,
					description: `True when a row copies its path.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--json-string`,
			default: `var(--color-success, oklch(0.74 0.15 150))`,
			description: `Colour of a string. It reads --color-success and keeps the oklch fallback.`,
		},
		{
			name: `--json-number`,
			default: `var(--teal, oklch(0.72 0.13 220))`,
			description: `Colour of a number.`,
		},
		{
			name: `--json-boolean`,
			default: `light-dark(oklch(0.52 0.2 300), oklch(0.68 0.2 300))`,
			description: `Colour of a boolean. A light-dark() pair, because no theme carries a purple.`,
		},
		{
			name: `--json-null`,
			default: `var(--text-muted)`,
			description: `Colour of null and undefined.`,
		},
		{
			name: `--json-key`,
			default: `currentColor`,
			description: `Colour of a key. It is currentColor.`,
		},
		{
			name: `--json-index`,
			default: `var(--text-muted)`,
			description: `Colour of an array index.`,
		},
		{
			name: `--json-match-bg`,
			default: `color-mix(in oklab, var(--color-warning, oklch(0.8 0.16 85)) 24%, transparent)`,
			description: `Fill of a row that matches the search. A 24% mix of --color-warning, keeping the oklch fallback.`,
		},
		{
			name: `--json-row-hover`,
			default: `color-mix(in oklab, currentColor 7%, transparent)`,
			description: `Fill of a row under the pointer.`,
		},
		{
			name: `--json-indent`,
			default: `1.05rem`,
			description: `Indent of a row per level. The row multiplies it by --depth.`,
		},
		{
			name: `--json-max-height`,
			default: `24rem`,
			description: `Block size cap of the tree. A row does not read it.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Data`,
			body: `\`.data\` is a plain property, not state: \`.data=\${payload}\` keeps the object's identity, so a cycle shows [Circular] instead of hanging. A JSON string is parsed; any other string stays a string. A new value resets the expansion to expandDepth.`,
		},
		{
			title: `Search`,
			body: `The filter keeps matching rows and their ancestors. Ancestors open on their own; a match with no matching children stays closed. Every row still toggles under a filter: a click opens a closed match to all of its children, unfiltered, and closes an ancestor the search opened. Expand all and Collapse all act on the filtered tree. Those toggles last until the filter text changes. Clearing the filter returns the tree to the expansion it had before the search.`,
		},
		{
			title: `Copy`,
			body: `Each row has three copy buttons. Before the key, the path: \`root.block.transactions[0].hash\` (a key that is not an identifier is bracketed and quoted). Before the value, the value alone. At the end of the row, the path and the value: \`root.block.height: 4182907\`. A string is copied whole as JSON, even when the preview is cut short. A container is pretty JSON with [Circular] where the tree shows a cycle; BigInt keeps its n. The text is built once per row for each data value, and only while copyPath is true.`,
		},
		{
			title: `Methods`,
			body: `expandAll() opens every container; collapseAll() closes them; clearFilter() empties the search.`,
		},
		{
			title: `Notes`,
			body: `The component holds the value + the expand-set and re-flattens the *visible* nodes into \`items\`; each row is a <ui-json-row> carrying only primitive display fields (a string preview, value type, value text, depth, path) — NEVER the live subtree. That keeps the keyed-list diff cheap and sidesteps deep-cloning a payload into every node (the wrong fit for recursive child-nesting on large inputs). BOUNDED — every walk stops at MAX_DEPTH, so a pathologically deep (or cyclic) payload can't overrun the stack / hang the tab. THAT cap is the guarantee. A cycle assigned RAW (identity intact) is additionally labelled \`[Circular]\` by an ancestor-scoped \`seen\` set — but data arriving through another component's reactive state is a lazy clone that mints infinite distinct wrappers, defeating identity, so there MAX_DEPTH alone holds the line. (\`data\` is held as a plain field, not reactive state, precisely so a raw assignment keeps real identity.)`,
		},
	],
	related: [`ui-json-row`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e68afe66ab95953d43ad4614daf3f5b6f0f0c4e90e44879c9141da7207fd326c`,
			'index.css': `41a987f03924e12005725eff7efb7eafbd9e9cadb70eaa29f0b1eb0a7278963c`,
			'index.js': `9006ea9722c183c50875ca4e107f0f0b098367fa4958202086be7ec6d166aa41`,
			'manifest.js': `d1ca41019ed7ccaaafc6b3ed3b4bb4bbfaf6afe0a07ced30713f9e1af64ed958`,
		},
	},
};
export default manifest;
