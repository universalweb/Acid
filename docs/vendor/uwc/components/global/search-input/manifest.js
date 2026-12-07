/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `search-input`,
	tag: `ui-search-input`,
	className: `UISearchInput`,
	dirName: `search-input`,
	version: `2.0.0`,
	description: `ui-search-input — A search field. It is a ui-input wrapper pinned to type=search. Leading search glyph, a trailing clear (a ui-icon-button) when non-empty, optional loading spinner. Debounced \`search-input:search\` (default 250ms) plus live \`search-input:input\`. Enter → \`search-input:submit\`. Escape clears the query unless escapeClears is false. iconFace replaces the field with a search icon that opens it in a ui-popover, and an accent dot sits on that icon while a query is set.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-search-input
  .state.value=\${this.state.query}
  .state.placeholder=\${'Filter'}
  @search-input:input=\${this.handleQuery}></ui-search-input>`,
			js: `// search-input:input detail.data is value.
static state = {
  query: '',
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}`,
		},
		{
			title: `Submit`,
			html: `<ui-search-input
  .state.value=\${this.state.query}
  .state.placeholder=\${'Filter'}
  @search-input:input=\${this.handleQuery}
  @search-input:submit=\${this.handleSubmit}></ui-search-input>`,
			js: `// search-input:input detail.data is value.
// search-input:submit detail.data is value. Enter sends it.
static state = {
  query: '',
  sent: '',
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}
handleSubmit(domEvent) {
  this.state.sent = domEvent.detail.data.value;
}`,
		},
		{
			title: `Icon face`,
			html: `<ui-search-input
  .state.iconFace=\${this.state.iconFace}
  .state.value=\${this.state.query}
  .state.placeholder=\${'Search cards'}
  @search-input:input=\${this.handleQuery}></ui-search-input>`,
			js: `// search-input:input detail.data is value.
static state = {
  iconFace: true,
  query: '',
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}`,
		},
		{
			title: `Growing face`,
			html: `<ui-search-input
  .state.expandable=\${this.state.expandable}
  .state.value=\${this.state.query}
  .state.placeholder=\${'Search cards'}
  @search-input:input=\${this.handleQuery}></ui-search-input>`,
			js: `// search-input:input detail.data is value. A press on the icon grows the field; an empty field folds back once focus leaves it.
static state = {
  expandable: true,
  query: '',
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The query. Input, change, clear, and submit carry it.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Search…'`,
			description: `Hint when the field is empty.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg, passed to the field.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			description: `default is the resting field. error marks it.`,
			values: [`default`, `error`],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The field and the clear button ignore input.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `Shows a spinner in the trailing slot.`,
		},
		{
			name: `debounce`,
			type: `number`,
			default: `250`,
			description: `Wait before search-input:search, in milliseconds. 0 sends it on each input.`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover hint on the field. On an icon face it names the icon, and an empty tooltip uses the placeholder.`,
		},
		{
			name: `iconFace`,
			type: `boolean`,
			default: `false`,
			description: `A search icon that opens the field in a ui-popover, for a toolbar with no room for the field. The icon is a ghost trigger. The placeholder is its tooltip and its name. The field takes focus when the popover opens. An accent dot in the icon's top corner shows while a query is set and leaves when it is cleared.`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			description: `Where the iconFace popover lines up under the icon.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			off: [
				{
					when: {
						iconFace: [false],
					},
					reason: `Only the icon face opens a popover.`,
				},
			],
		},
		{
			name: `expandable`,
			type: `boolean`,
			default: `false`,
			description: `A search icon that grows into the field in place, for a toolbar that shows the field only while it is in use. The field stays open while it has focus or holds a query, and folds back to the icon once it is empty and focus leaves it, or on Escape. iconFace wins when both are set.`,
			off: [
				{
					when: {
						iconFace: [true],
					},
					reason: `The icon face wins while it is on.`,
				},
			],
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `True from a press on the growing face's icon, or focus reaching its field, until focus leaves the search. The search writes it.`,
			derived: true,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name on the inner field.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form refuses to submit while the query is empty: the submit, or reportValidity(), shows the validity note on the field. Once the user empties the field and leaves it, its rim takes the error tone.`,
		},
		{
			name: `autocomplete`,
			type: `string`,
			default: `''`,
			description: `The inner field's autocomplete token, which the autocomplete attribute sets. off keeps the browser's own list of past searches closed.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
		{
			name: `escapeClears`,
			type: `boolean`,
			default: `true`,
			description: `Escape clears a query first. false leaves Escape to whatever holds the field, such as a palette that closes on it.`,
		},
		{
			name: `clearing`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `True while the clear motion plays. The search writes it.`,
		},
	],
	slots: [
		{
			name: `trailing`,
			description: `An addon after the clear, such as a ui-input-addon menu that narrows what the search covers. A ui-input-addon takes the field's height and draws a rule on its start side.`,
		},
	],
	cssVars: [
		{
			name: `--search-input-expand-size`,
			default: `14rem`,
			description: `The width the growing face's field opens to.`,
		},
	],
	events: [
		{
			name: `search-input:input`,
			data: {
				value: `string`,
			},
		},
		{
			name: `search-input:change`,
			data: {
				value: `string`,
			},
		},
		{
			name: `search-input:search`,
			data: {
				value: `string`,
			},
		},
		{
			name: `search-input:submit`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl and publishes itself. The inner ui-input is not the form owner. The wrapper holds it by ref: nestedControl() returns this.refs.field ?? null, never a search of its tree, and it is null before the first render. validityFlags() reads that ref on every validity sync, the one at mount included, and validityAnchor() reads it when that sync has a report. The wrapper passes controlDisabled(), name, required and autocomplete through. The validity report and the anchor are the inner input's.`,
		},
		{
			title: `Icon face`,
			body: `iconFace, default false, draws a search icon instead of the field. The field lives in a ui-popover under that icon and takes focus when the popover opens. The host is then only as wide as the icon. An accent dot scales into the icon's empty top corner while value is non-empty, and scales away when the query is cleared, so a closed search still reads as on. align places the popover: start, center, or end.`,
		},
		{
			title: `Growing face`,
			body: `expandable, default false, draws the search icon with the field folded to nothing beside it. The two share one cell: a press on the icon, or focus reaching the field however it came, grows the field out from under the icon on the core inline collapse while the icon fades, so the row beside it slides along with the field's edge, and the field's glyph lands where the icon's stood. The field stays open while it has focus or holds a query, so a query written from code shows. It folds back once it is empty and focus leaves the search. Escape on an open field clears a query first, unless escapeClears is false; on an empty one it moves focus to the icon and folds the field. focus() on a folded face opens it and puts the caret in the field a frame later. While the field is open the icon leaves the tab order, and the clear keeps the caret in the field. --search-input-expand-size sets the open width. ui-task-board's column tools drawer opens its search this way.`,
		},
		{
			title: `Clear motion`,
			body: `A press on the clear, or an Escape that clears, sweeps the text out toward the clear while the clear turns away. The field then empties, and search-input:input, search-input:change and search-input:search carry the empty value. A second press while that plays does nothing. prefers-reduced-motion lands it at once.`,
		},
	],
	related: [`ui-popover`],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `685e741cd7ee0cd390fd49739e48d7c55692b39463f560e95340ef6abebf80c3`,
			'index.css': `d27142757e362eca48483e429c12b6a212fdbeb941e9886d0fd340301e142987`,
			'index.js': `dcb6cff3eb617a7037b06dfa22c8c015b2bf94d5e4d1f566f4ecf4141eb691c7`,
			'manifest.js': `8859cd84d6106f330405cc12af1f0b60965533c9a4c8f2b3ec888b9e57670907`,
		},
	},
};
export default manifest;
