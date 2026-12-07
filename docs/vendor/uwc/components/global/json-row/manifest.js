/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `json-row`,
	tag: `ui-json-row`,
	className: `UIJsonRow`,
	dirName: `json-row`,
	version: `1.2.3`,
	description: `ui-json-row — one flat row of a ui-json-inspector tree. It carries only primitive display fields (key label, preview, value type, value text, depth, path), never the live subtree, and owns its caret, its three copy buttons (the path, the value, or both) and their copied flash; a click asks for the opposite state through json-row:toggle.`,
	examples: [
		{
			title: `Inside the inspector`,
			html: `<ui-json-inspector .data=\${this.state.payload} .state.expandDepth=\${1}></ui-json-inspector>`,
			js: `// The inspector renders one ui-json-row per visible node.
// json-row:toggle detail.data is path, expanded. The inspector owns the toggle.
static state = {
  payload: {
    block: {
      height: 4182907,
    },
  },
};`,
		},
	],
	attributes: [
		{
			name: `keyLabel`,
			type: `string`,
			default: `''`,
			description: `The key, or the index of an array item.`,
			sample: `name`,
		},
		{
			name: `isIndex`,
			type: `boolean`,
			default: `false`,
			description: `The key is an array index; it paints muted.`,
		},
		{
			name: `preview`,
			type: `string`,
			default: `''`,
			description: `Display text of the value. A string longer than 60 characters ends in an ellipsis.`,
			sample: `"Ada"`,
		},
		{
			name: `valueType`,
			type: `string`,
			default: `'string'`,
			description: `string, number, boolean, null, undefined, object, array or function. Tints the value through data-type. Any other word is set and keeps the row colour.`,
			values: [
				`string`,
				`number`,
				`boolean`,
				`null`,
				`undefined`,
				`object`,
				`array`,
				`function`,
			],
		},
		{
			name: `valueText`,
			type: `string`,
			default: `''`,
			description: `The whole value as text: a string's JSON, a container's pretty JSON. The copy before the value copies it; the copy at the end appends it to the path.`,
			sample: `"Ada"`,
		},
		{
			name: `depth`,
			type: `number`,
			default: `0`,
			description: `Nesting level. Indents the row (--depth) and sets aria-level.`,
		},
		{
			name: `expandable`,
			type: `boolean`,
			default: `false`,
			description: `The value has children. Only an expandable row answers a click, and only it shows a pointer.`,
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `The children are showing. The inspector writes it.`,
		},
		{
			name: `path`,
			type: `string`,
			default: `''`,
			description: `Accessor path from the root, such as root.block["gas price"]. The copy before the key copies it.`,
			sample: `root.name`,
		},
		{
			name: `childCount`,
			type: `number`,
			default: `0`,
			description: `Number of children.`,
		},
		{
			name: `matched`,
			type: `boolean`,
			default: `false`,
			description: `The row matches the search and is highlighted.`,
		},
		{
			name: `copyPath`,
			type: `boolean`,
			default: `true`,
			description: `Shows the three copy buttons.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--json-row-hover`,
			default: `color-mix(in oklab, currentColor 7%, transparent)`,
			description: `Row fill under the pointer.`,
		},
		{
			name: `--json-match-bg`,
			default: `color-mix(in oklab, gold 24%, transparent)`,
			description: `Fill of a row that matches the search.`,
		},
		{
			name: `--json-indent`,
			default: `1.05rem`,
			description: `Indent per level of depth.`,
		},
	],
	events: [
		{
			name: `json-row:toggle`,
			data: {
				path: `string`,
				expanded: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Row`,
			body: `A click anywhere on an expandable row asks for the opposite state: json-row:toggle carries the path and the requested expanded value, and the inspector decides what shows. The row never selects text, because a click toggles it and the copy buttons carry the text. The caret is a ui-button in the ghost muted tone that holds a ui-disclosure-arrow. It is the keyboard toggle and is named Expand <key> or Collapse <key>. A leaf keeps the caret's box, hidden, so keys line up down the tree.`,
		},
		{
			title: `Copy`,
			body: `The button before the key copies the path. The button before the value copies the value alone. The button at the end copies \`path: value\`. Both value copies read valueText, so a long string is copied whole. All three appear on hover or focus and keep their box while hidden, so keys and values line up across rows. A click on any of them never toggles the row.`,
		},
	],
	related: [
		`ui-json-inspector`,
		`ui-copy-button`,
		`ui-button`,
		`ui-disclosure-arrow`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `0c2fc0e6d4297d93e0d677cdaadeeeb4c76920ea72a1c41b9fb849a5376b09dc`,
			'index.css': `8097f7d98289554a9d8694dd562097ebbba72768919829bc847ef986d448a0b9`,
			'index.js': `6eafc003fb7eb7a596852001fefbc53418f1fb425fd929039ea705339fdc5173`,
			'manifest.js': `d9673f8fb54ead2da72aab760409cb1a221321fbf0ad20dc2651ecc3db4d1a53`,
		},
	},
};
export default manifest;
