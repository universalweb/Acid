/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `code-block`,
	tag: `ui-code-block`,
	className: `UICodeBlock`,
	dirName: `code-block`,
	version: `1.10.6`,
	description: `Read-only example code. Dedented text, a language glyph, and Copy. Several sources put a tab strip in the bar, and a tab change moves only the code. compact draws one line: a shaded language mark, the source folded onto one line under an adaptive inline fade, and Copy at the end. expandable adds an unfold button past Copy that shows every line under the one line. output shows what the code printed, under the code, with outputStatus on its bar. Run stays hidden until run is true or a pass is set. A linter, a speller, and a styler are optional host functions. Their results merge into one line index, then the template paints that index.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-code-block
  .state.code=\${this.state.source}
  .state.language=\${'js'}></ui-code-block>`,
			js: `static state = {
  source: 'const total = 12;',
};`,
		},
		{
			title: `Wrapped`,
			html: `<ui-code-block
  .state.code=\${this.state.source}
  .state.language=\${'js'}
  .state.wrap=\${true}>
  <span slot="actions">Pinned</span>
</ui-code-block>`,
			js: `static state = {
  source: "const label = 'Ada';",
};`,
		},
		{
			title: `Syntax highlight`,
			html: `<ui-code-block
  .state.highlight=\${true}
  .state.language=\${'js'}
  .state.code=\${this.state.source}></ui-code-block>`,
			js: `static state = {
  source: 'const total = 12;',
};`,
		},
		{
			title: `Tabs`,
			html: `<ui-code-block
  .state.sources=\${this.state.files}
  .state.activeSource=\${this.state.shown}
  @code-block:change=\${this.handleFileChange}></ui-code-block>`,
			js: `// code-block:change detail.data is id and previousId.
static state = {
  shown: 'html',
  files: [
    {
      id: 'html',
      label: 'HTML',
      language: 'html',
      code: '<hello-card></hello-card>',
    },
    {
      id: 'js',
      label: 'JS',
      language: 'js',
      code: 'const total = 12;',
    },
  ],
};
handleFileChange(domEvent) {
  this.state.shown = domEvent.detail.data.id;
}`,
		},
		{
			title: `Run output`,
			html: `<ui-code-block
  .state.compact=\${true}
  .state.expandable=\${true}
  .state.language=\${'js'}
  .state.code=\${this.state.source}
  .state.output=\${this.state.printed}
  .state.outputStatus=\${this.state.runStatus}
  @code-block:toggle=\${this.handleToggle}></ui-code-block>`,
			js: `// code-block:toggle detail.data is expanded.
static state = {
  source: 'const page = await context.newPage();\\nreturn page.title();',
  printed: '"Dashboard"',
  runStatus: 'done',
  linesShown: false,
};
handleToggle(domEvent) {
  this.state.linesShown = domEvent.detail.data.expanded;
}`,
		},
	],
	attributes: [
		{
			name: `code`,
			type: `string`,
			default: ``,
			description: `Source text. Dedented. Rendered as text.`,
			sample: `const total = 12;`,
		},
		{
			name: `language`,
			type: `string`,
			default: ``,
			description: `Language label. Empty shows code. A filename replaces this text in the title.`,
		},
		{
			name: `filename`,
			type: `string`,
			default: ``,
			description: `File name in the title, in place of the language. Empty keeps the language. A filepath with no filename sets this to the path's last segment, extension included. A source may carry its own filename, and that name is the one on screen.`,
		},
		{
			name: `filepath`,
			type: `string`,
			default: ``,
			description: `Full path on a thin bar under the title. When filename is empty, the bar's name is taken from this path. A source may carry its own filepath, and the bar shows the file on screen.`,
		},
		{
			name: `sources`,
			type: `array`,
			default: `[]`,
			description: `Files of one example: { id, label, code, language }. Two or more put an open pill tab strip in the bar, a tab each, named by label, else language. Copy, the glyph, Run and the passes follow the file shown. One source shows like code and language. Empty uses code and language.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The file. The block shows the source with this id, else the first.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The tab name. Empty uses the language, else code.`,
				},
				{
					name: `code`,
					type: `string`,
					description: `The file text.`,
				},
				{
					name: `language`,
					type: `string`,
					optional: true,
					description: `The language of this file. Empty shows as code.`,
				},
			],
		},
		{
			name: `activeSource`,
			type: `string`,
			default: `''`,
			description: `Id of the source to show. Empty or an unknown id shows the first. A write swaps the code the way a press does, without code-block:change.`,
		},
		{
			name: `wrap`,
			type: `boolean`,
			default: `false`,
			description: `false keeps a horizontal scroller. true sets data-wrap and soft-wraps long lines.`,
		},
		{
			name: `compact`,
			type: `boolean`,
			default: `false`,
			description: `Off, the block is a bar, the source, and a summary when a pass is set. On, it is one line: a shaded mark with the language glyph, or the language name when it has no glyph, then the source folded onto that line. Each line is trimmed, blank lines drop, and the rest join with a space, so the line holds no line break. The source scrolls, and both edges fade with the adaptive inline scroll fade. Copy sits at the end, and with expandable the unfold button past it. The copied text is still the full source.`,
		},
		{
			name: `expandable`,
			type: `boolean`,
			default: `false`,
			description: `compact only. Off, the line ends at Copy. On, an unfold button ends the line, past Copy. A press shows every line under the one line, as written, and a second press folds them away. The one line steps back while the lines show and keeps its room, so the button stays under the pointer. Each press emits code-block:toggle { expanded }.`,
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `compact only. On, every line shows under the one line: the area folds open as one box on the collapse grid, its hairline inside the fold, and the rows skip their intro. Off folds it shut, and the lines leave the page when the fold ends. The unfold button writes it, and a host may too. A host that re-merges a state object without this key leaves it as the reader set it.`,
		},
		{
			name: `output`,
			type: `string`,
			default: `''`,
			description: `What the source printed when it ran, rendered as text, never markup. It shows under the code, compact or not: a hairline, a bar named Output, then the printout, which wraps and scrolls inside sixteen lines. A printout that arrives while the block is on the page folds open under the bar. Empty, with no outputStatus, the block has no output region.`,
		},
		{
			name: `outputStatus`,
			type: `string`,
			default: `''`,
			description: `The run's status on the output bar. running and active spin. pending, done, ok, error, approval and cancelled each have their own mark. Any other word shows that word with a neutral mark. Empty shows no status.`,
			values: [
				`running`,
				`active`,
				`pending`,
				`done`,
				`ok`,
				`error`,
				`approval`,
				`cancelled`,
			],
		},
		{
			name: `collapsed`,
			type: `boolean`,
			default: `false`,
			description: `Off, the source paints at once. On, the bar shows Show and no pass runs until that opens the source. A click anywhere on the bar, or on Show, opens and closes the source. A click on a tab, an action, Run or Copy stays with that control. The Show/Hide button stays the keyboard control. The second click of a double-click is dropped. The bar wears data-interactive, a pointer cursor, and a hover that mixes a little ink into its fill. The source area folds open and shut as one box. The lines inside it do not play their intro.`,
		},
		{
			name: `toggleIcon`,
			type: `boolean`,
			default: `false`,
			description: `Off, the fold control reads Show or Hide. On, it is only the code icon, and the tooltip says Show or Hide.`,
		},
		{
			name: `highlight`,
			type: `boolean`,
			default: `false`,
			description: `Off, and with no plugins, the code is one text node. On, JavaScript, HTML, CSS and JSON paint one span per token. Any other language becomes uncolored lines. Copy still copies the dedented source.`,
		},
		{
			name: `run`,
			type: `boolean`,
			default: `false`,
			description: `Off, Run is hidden. A linter, a speller or a styler does not show it. On, Run sits in the bar unless the block is collapsed. It repeats the passes and emits code-block:run with the dedented source. It does not evaluate that source.`,
		},
		{
			name: `linter`,
			type: `function|null`,
			default: `null`,
			description: `Optional (source, context) => ({ issues }). Issues use kind info, warning, error, comment, recommendation, or spelling.`,
		},
		{
			name: `speller`,
			type: `function|null`,
			default: `null`,
			description: `Optional spelling pass. Same issue shape as linter. Runs with the linter and the styler. Merge order is lint, then spelling.`,
		},
		{
			name: `styler`,
			type: `function|null`,
			default: `null`,
			description: `Optional styler. Return Shiki { tokens, fg, bg } or { lines: [{ spans }], fg, bg }. A safe fg and bg paint the code well. When unset, highlight uses the in-house tokens.`,
		},
		{
			name: `spellcheck`,
			type: `boolean`,
			default: `false`,
			description: `Off, the code stays as painted. On, identifiers and standalone words are their own tags with spellcheck true, and the line is editable only so the browser can mark a misspelling. Typing is ignored. ::spelling-error uses the warning underline.`,
		},
		{
			name: `annotationPlace`,
			type: `string`,
			default: `'mix'`,
			description: `mix puts comments above the line and the other kinds after it. before or after forces every note except spelling. Empty and any other word are mix. Spelling stays a squiggle and a tooltip.`,
			values: [
				`mix`,
				`before`,
				`after`,
			],
		},
		{
			name: `languageColor`,
			type: `boolean`,
			default: `true`,
			description: `On, the language glyph uses the colour usual for that language. Off, the glyph stays with the label colour.`,
		},
		{
			name: `editable`,
			type: `boolean`,
			default: `false`,
			description: `The source is a field. Edits emit code-block:input with the code. Off, the source stays text.`,
		},
		{
			name: `canvas`,
			type: `string`,
			default: `''`,
			description: `night paints a dark well with a soft violet and cyan wash. Empty and any other word use the theme fill. A styler bg still replaces that fill.`,
			values: [``, `night`],
		},
	],
	slots: [
		{
			name: `actions`,
			description: `Buttons beside Copy. Run, when it is shown, sits between this slot and Copy.`,
		},
	],
	cssVars: [
		{
			name: `--code-bg`,
			default: `color-mix(in oklch, var(--background-body) 70%, var(--background-panel))`,
			description: `Fill of the block.`,
		},
		{
			name: `--popup-border`,
			default: `color-mix(in oklab, var(--cyan) 18%, transparent)`,
			description: `Stroke of the block.`,
		},
		{
			name: `--code-keyword`,
			default: `var(--color-info)`,
			description: `Keyword text. --color-info, so it stays off the danger hue the regex token uses.`,
		},
		{
			name: `--code-string`,
			default: `var(--color-success)`,
			description: `String text.`,
		},
		{
			name: `--code-number`,
			default: `var(--color-warning)`,
			description: `Number text.`,
		},
		{
			name: `--code-comment`,
			default: `var(--text-muted)`,
			description: `Comment text.`,
		},
		{
			name: `--code-regex`,
			default: `var(--color-danger)`,
			description: `Regex literal text.`,
		},
		{
			name: `--code-template`,
			default: `color-mix(in oklab, var(--color-success) 45%, var(--magenta, var(--color-warning)))`,
			description: `Template literal text.`,
		},
		{
			name: `--code-name`,
			default: `var(--text-main)`,
			description: `Identifier text.`,
		},
		{
			name: `--code-punctuation`,
			default: `var(--text-main)`,
			description: `Punctuation text.`,
		},
		{
			name: `--code-gutter-ink-dark`,
			default: `oklch(0 0 0)`,
			description: `Gutter plate ink when the block background is not near-black.`,
		},
		{
			name: `--code-gutter-ink-light`,
			default: `oklch(1 0 0)`,
			description: `Gutter plate ink when the block background luminance is below 0.18.`,
		},
		{
			name: `--code-chrome-fill`,
			default: `color-mix(in oklab, var(--cyan) 5%, transparent)`,
			description: `Fill of the language bar and the summary bar.`,
		},
		{
			name: `--code-chrome-rule`,
			default: `color-mix(in oklab, var(--cyan) 12%, transparent)`,
			description: `Hairline under the language bar and above the summary bar.`,
		},
		{
			name: `--code-line-height`,
			default: `1.618`,
			description: `Line box of the code, plain or numbered: the golden ratio times the code size.`,
		},
		{
			name: `--code-padding-block`,
			default: `1lh`,
			description: `Room above the first line and below the last, plain or numbered: one code line.`,
		},
	],
	events: [
		{
			name: `code-block:run`,
			data: {
				value: `string`,
			},
		},
		{
			name: `code-block:ready`,
			data: {
				summary: `object`,
			},
		},
		{
			name: `code-block:error`,
			data: {
				pass: `string`,
				message: `string`,
			},
		},
		{
			name: `code-block:change`,
			data: {
				id: `string`,
				previousId: `string`,
			},
		},
		{
			name: `code-block:toggle`,
			data: {
				expanded: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Syntax highlight`,
			body: `highlight defaults off. With no linter, speller, or styler, the code is one text node. On, JavaScript, HTML, CSS and JSON each paint one span per token with class code-token and data-kind. Any other language becomes uncolored lines. A styler that returns Shiki tokens replaces that paint. Dedent still runs first. Copy still copies that dedented text. The colours are --code-keyword, --code-string, --code-number, --code-comment, --code-regex, --code-template, --code-name and --code-punctuation. Keyword falls back to --color-info. The summary bar counts errors, warnings, spelling, and lines. An icon turns red or yellow when its count is above zero.`,
		},
		{
			title: `Bars`,
			body: `The language bar is the block's header. It takes the header padding over the header floor (--surface-header-padding-block, --surface-header-min-block-size), so a bar of tabs stands as tall as a bar with only a name. A filename replaces the language in that title. A filepath sits on a thin bar under the title, and when no filename was given the title becomes the path's last segment, extension included. The bars and the plain code share --surface-padding-inline, so the language glyph, the code's first column and the summary's first icon line up. Numbered rows start at their gutter instead. The gutter column uses the line gutter's plate, including through the room above the first line and below the last. The glyph sits a small gap from its name or its tabs.`,
		},
		{
			title: `Tabs`,
			body: `sources holds several files of one example. Two or more put a pill tab strip where the language name sits, and its pill stretches to the tab pressed: the edge it travels toward leads and the other catches up. The strip is open (ui-tabs frame false): no outline or fill round it, only the tabs and the pill. The strip is a remote ui-tabs, and its tabs:change and tabs:hover stay inside the block. The block's body is the tab panel, named by the file shown, and it takes focus. A press sets activeSource and emits code-block:change { id, previousId }. A press while the source is hidden also opens it, the same way Show does, and paints the tab just chosen. A press while the source is open only switches the file. A tab change moves only the body. It leaves on the panel switch's blur motion, the pass paints the next file, then the body enters while its height glides from the old file's to the new on the enter's clock. The frame and the bar stay put, and the rows' intro does not replay. Presses made while the code leaves become one change to the last of them, and a press made later runs when the change is done. A pass that has not painted after 180ms (a linter still loading) lets the body enter with the file as plain text, and the rows replace it when the pass lands. New sources that move the active source, by a reorder or an asked id that arrives late, bring the body with them. A disconnect stops a change in flight, and a reconnect shows the active source at once. Reduced motion fades the body and swaps the height at once.`,
		},
		{
			title: `Run output`,
			body: `A block for code an agent ran (run_code, run_playwright_code) is compact with expandable, the run's printout in output and its status in outputStatus. The line shows the source folded onto one line, so a long script reads as one row. The unfold button at the end of the line opens every line under it, indents and all, and folds them back. The output region sits under the code in both: a hairline, a bar with Output and the status mark, then the printout as text. It stops at sixteen lines and the rest scrolls under the adaptive fade. A printout that lands while the block is on the page folds open; a block that mounts with one shows it at once.`,
		},
		{
			title: `Long lines`,
			body: `Without wrap, a line wider than the block scrolls inside it and runs under a fade at the end edge while more of it can scroll. The fade stays full until the last rem of scrolling, then clears, and a block with nothing to scroll has none. It rides the scroller's scroll timeline, so an engine without scroll timelines draws no fade. Wrapped code has nothing to scroll and takes no fade. The rows' intro and the fade share the animation property, so highlighted rows take the fade once their intro ends.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5a1f13701f531a157d4be3972d8f103a979b7e11d255c070fe5567f9a51b7ff3`,
			'index.css': `b96f67a4d509654f2ee3f4c6df0c9604b1179bfe431c612ea867010c31ab3dc7`,
			'index.js': `36370ead2a4eb26930ff8a0a92ba1fac0323b4a904c9cc57f704267241e8386a`,
			'manifest.js': `2e97d5a70f18f77a1c6e662943fc3e36e8840404ff56a669703ae565eba0db38`,
		},
	},
};
export default manifest;
