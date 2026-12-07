/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tracker`,
	tag: `ui-tracker`,
	className: `UITracker`,
	dirName: `tracker`,
	version: `2.0.7`,
	description: `A strip of status blocks. A press opens a detail panel under the strip.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-tracker
  .state.aria=\${this.state.names}
  .state.items=\${this.state.segments}
  .state.expandedIndex=\${this.state.openIndex}
  @tracker:select=\${this.handleSelect}
  @tracker:collapse=\${this.handleCollapse}></ui-tracker>`,
			js: `// tracker:select detail.data is index, item, tone, label, title, detail, icon, meta, actions, expanded.
// The select event can be cancelled. A cancelled select does not open.
// tracker:collapse detail.data is index. The handler clears the open key.
static state = {
  openIndex: -1,
  names: {
    label: 'Finality',
  },
  segments: [
    {
      tone: 'success',
      label: 'ok',
      detail: 'Finalized in 1s',
    },
    {
      tone: 'warning',
      label: 'slow',
      detail: 'Peer lag 400ms',
    },
    {
      tone: 'danger',
      label: 'missed',
      detail: 'Slot skipped',
    },
  ],
};
handleSelect(domEvent) {
  this.state.openIndex = domEvent.detail.data.index;
}
handleCollapse() {
  this.state.openIndex = -1;
}`,
		},
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open first</button>
<ui-tracker
  .state.items=\${this.state.segments}
  .state.expandedIndex=\${this.state.openIndex}
  @tracker:collapse=\${this.handleCollapse}></ui-tracker>`,
			js: `// tracker:collapse detail.data is index.
static state = {
  openIndex: -1,
  segments: [
    {
      tone: 'success',
      label: 'ok',
      title: 'Final',
      detail: 'Finalized in 1s',
    },
    {
      tone: 'warning',
      label: 'slow',
      detail: 'Peer lag 400ms',
    },
  ],
};
handleOpen() {
  this.state.openIndex = 0;
}
handleCollapse() {
  this.state.openIndex = -1;
}`,
		},
		{
			title: `Corner action`,
			html: `<ui-tracker
  .state.actionStyle=\${'corner'}
  .state.aria=\${this.state.names}
  .state.items=\${this.state.services}
  @tracker:action=\${this.handleAction}></ui-tracker>`,
			js: `// tracker:action detail.data is index, action and item. action is the action's id, else its label.
static state = {
  picked: '',
  names: {
    label: 'Services',
  },
  services: [
    {
      tone: 'success',
      label: 'engram',
      detail: 'Memory store answering in 12ms.',
      actions: [
        {
          id: 'open',
          label: 'Open',
          tone: 'accent',
        },
      ],
    },
    {
      tone: 'danger',
      label: 'nexus',
      detail: 'Not answering on :8412.',
      actions: [
        {
          id: 'open',
          label: 'Open',
          tone: 'accent',
        },
      ],
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.item.label;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Segments. Each is { tone?, label?, title?, detail?, icon?, meta?, actions?, empty?, display?, color?, start?, end? }. actions is { id?, label?, tone?, icon?, variant? }[]: the open segment's actions are built into the panel's bottom edge. A string item is a tone name. empty, or filled false, cannot be selected. start and end are seconds and set the width when timeGuide is on.`,
			sample: [
				{
					label: `Build`,
					title: `Build`,
					tone: `accent`,
				},
				{
					label: `Ship`,
					title: `Ship`,
					tone: `success`,
				},
			],
			fields: [
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `A segment tone. accent and info paint as the primary button. A string item is this tone and nothing else.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The short words.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `The open panel's title. Empty keeps the label.`,
				},
				{
					name: `detail`,
					type: `string`,
					optional: true,
					description: `The open panel's words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph before the words.`,
				},
				{
					name: `meta`,
					type: `string`,
					optional: true,
					description: `A second short line.`,
				},
				{
					name: `actions`,
					type: `array`,
					optional: true,
					description: `The open segment's actions: id, label, tone, icon and variant.`,
				},
				{
					name: `empty`,
					type: `boolean`,
					optional: true,
					description: `True cannot be selected.`,
				},
				{
					name: `filled`,
					type: `boolean`,
					optional: true,
					description: `False cannot be selected, the same as empty.`,
				},
				{
					name: `display`,
					type: `string`,
					optional: true,
					description: `How the segment shows its words.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `A colour the tone does not name.`,
				},
				{
					name: `start`,
					type: `number`,
					optional: true,
					description: `The start, in seconds. With end it sets the width when timeGuide is on.`,
				},
				{
					name: `end`,
					type: `number`,
					optional: true,
					description: `The end, in seconds. It must be past start.`,
				},
			],
		},
		{
			name: `tabItems`,
			type: `array`,
			default: `[]`,
			description: `The strip's rows, rebuilt from items, timeGuide and labelPlace.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The segment's place, as text.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The short words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph.`,
				},
				{
					name: `tone`,
					type: `string`,
					description: `The segment tone.`,
				},
				{
					name: `empty`,
					type: `boolean`,
					description: `True cannot be selected.`,
				},
				{
					name: `display`,
					type: `string`,
					optional: true,
					description: `How the segment shows its words.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `A colour the tone does not name.`,
				},
				{
					name: `weight`,
					type: `number`,
					description: `The share of the strip this segment takes.`,
				},
				{
					name: `labelPlace`,
					type: `string`,
					optional: true,
					description: `over or in, from the tracker's labelPlace.`,
				},
				{
					name: `tickStart`,
					type: `string`,
					optional: true,
					description: `The start time, while timeGuide is on.`,
				},
				{
					name: `tickEnd`,
					type: `string`,
					optional: true,
					description: `The end time on the last segment, while timeGuide is on.`,
				},
			],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes on the strip. An empty object leaves it unnamed. aria.label names it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The strip name. An empty object leaves it unnamed.`,
				},
			],
		},
		{
			name: `expandedIndex`,
			type: `number`,
			default: `-1`,
			description: `The open segment. -1 is closed. A press writes it when expandOnSelect is on. The parent resets it on tracker:collapse.`,
		},
		{
			name: `expandOnSelect`,
			type: `boolean`,
			default: `true`,
			description: `A press opens the detail. Off emits tracker:select and leaves the panel closed.`,
		},
		{
			name: `openOnHover`,
			type: `boolean`,
			default: `true`,
			description: `Once a segment is open, hovering another opens that one and emits tracker:hover. A press on the segment a hover opened picks it: it stays open and emits tracker:select, and the next press closes it. A touch is no hover.`,
		},
		{
			name: `join`,
			type: `string`,
			default: `'detached'`,
			description: `Forwarded to the strip. detached is a clip-path of the open block's face, so a hover splits it the moment it opens. Any other word is detached.`,
			values: [`detached`, `attached`],
		},
		{
			name: `actionStyle`,
			type: `string`,
			default: `'fill'`,
			description: `fill shares the panel's bottom edge: ghost buttons, one taking all of it and two taking half each. corner is solid buttons as wide as their words, in the corner actionAlign names. Any other word is fill.`,
			values: [`fill`, `corner`],
		},
		{
			name: `actionAlign`,
			type: `string`,
			default: `'end'`,
			description: `The corner of the corner style. Any other word is end.`,
			values: [`end`, `start`],
		},
		{
			name: `actionRadius`,
			type: `string`,
			default: `''`,
			description: `The corner that faces the body. Empty is the slight corner, and rounded is that same corner. square and circle are the other two. Any other word is the slight corner. The corners on the panel's walls stay square.`,
			values: [
				``,
				`square`,
				`circle`,
			],
		},
		{
			name: `actionItems`,
			type: `array`,
			default: `[]`,
			description: `ui-button-group rows rebuilt from the open segment's actions.`,
			derived: true,
			fields: [
				{
					name: `key`,
					type: `number`,
					description: `The action's place. Two actions with the same label stay two rows.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `What tracker:action reports: the id, else the label.`,
				},
				{
					name: `text`,
					type: `string`,
					description: `The button words.`,
				},
				{
					name: `tone`,
					type: `string`,
					description: `The button tone. accent and info paint as primary.`,
				},
				{
					name: `leadicon`,
					type: `string`,
					optional: true,
					description: `The glyph before the words.`,
				},
				{
					name: `variant`,
					type: `string`,
					optional: true,
					description: `The button variant. Empty keeps the action style.`,
				},
			],
		},
		{
			name: `slideDir`,
			type: `string`,
			default: `'none'`,
			description: `The body's slide when the open segment changes. none is closed. in is the first open, next a later segment, prev an earlier one. Any other word does not play a slide.`,
			values: [
				`none`,
				`in`,
				`next`,
				`prev`,
			],
		},
		{
			name: `slideRun`,
			type: `string`,
			default: `''`,
			description: `a and b name two copies of the same slide, so a repeated direction plays again. Empty has not opened.`,
			values: [
				``,
				`a`,
				`b`,
			],
		},
		{
			name: `navStyle`,
			type: `string`,
			default: `'fixed'`,
			description: `Forwarded to the strip. fixed gives the arrows a track beside the blocks. float lays a round arrow over the edges. float-rounded, float-square and float-open are the other arrow faces. default and float-circle are float. Any other word is float.`,
			values: [
				`fixed`,
				`float`,
				`float-rounded`,
				`float-square`,
				`float-open`,
			],
		},
		{
			name: `timeGuide`,
			type: `boolean`,
			default: `false`,
			description: `Weights each block by its duration and prints clock ticks. start and end are seconds.`,
		},
		{
			name: `labelPlace`,
			type: `string`,
			default: `'in'`,
			description: `in paints the label inside the block. over paints it above. Any other word is in.`,
			values: [`in`, `over`],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `tracker:select`,
			data: {
				index: `number`,
				item: `object`,
				tone: `string`,
				label: `string`,
				title: `string`,
				detail: `string`,
				icon: `string`,
				meta: `string`,
				actions: `array`,
				expanded: `boolean`,
			},
		},
		{
			name: `tracker:hover`,
			data: {
				index: `number`,
				item: `object`,
				tone: `string`,
				label: `string`,
				title: `string`,
				detail: `string`,
				icon: `string`,
				meta: `string`,
			},
		},
		{
			name: `tracker:collapse`,
			data: {
				index: `number`,
			},
		},
		{
			name: `tracker:action`,
			data: {
				index: `number`,
				action: `string`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `Expand + hover`,
			body: `Selecting a block expands the detail via \`grid-template-rows: 0fr → 1fr\` (same pattern as \`ui-fieldset\`), which animates in every engine. \`display: none\` is not used — it would snap.

Hover on a status block keeps the tone fill and mixes in the wash recipe (\`color-mix(in oklab, var(--text-main) 8%, …)\`). \`[data-hover='wash']\` is rejected here: its util \`background\` shorthand would replace the fill with a near-transparent wash.

Every visual change uses an explicit transition list, not \`transition: all\` (that would animate \`display\` / \`z-index\`). \`prefers-reduced-motion: reduce\` snaps.`,
		},
		{
			title: `Notes`,
			body: `Emits cancelable tracker:select so a parent can hijack via event.preventDefault(). A press on another block while one is open switches to it. toggleActive on the strip collapses on a second click of the open block. openOnHover (default true): once a block is open, hovering another activates it. A press on that block picks it rather than closing it: the tracker cancels the strip's tabs:toggle, emits tracker:select with expanded true, and the next press closes it. While the pointer rests on the strip nothing moves under it: the open size stays on the block that had it, and the strip settles, sizing and scrolling to the open block, when the pointer leaves. A touch is no hover, so a tap switches straight to the block. Overflow buttons live on the ui-tabs strip. \`navStyle\` is forwarded to that strip: \`fixed\`, the default, gives the arrows a track beside the blocks, and \`float\` lays them over the strip's edges. A press scrolls one view of the strip and lands so that only blocks that were not fully shown come in. \`timeGuide\` weights each block by its duration and prints clock ticks under it. It COMPOSES with \`join\` rather than overriding it: detached splits the open block apart, attached expands it in place. The split is painted inside the block, a clip of its face, so no box moves: a hover or a press splits a block at once, and under the guide every box and its ticks stay on the clock.`,
		},
		{
			title: `Detail panel`,
			body: `The panel is one framed object that clips what it holds to its radius: a \`ui-surface-edge\` tone bar along its top, a header strip in a faint wash of the segment's tone (the tone dot, or the segment's icon in that tone, the title, and the close), the body, then the actions. The frame, the header and the actions stay still; only the body slides when the open segment changes. Each open flips \`slideRun\`, and the two runs name two copies of the slide, so a direction that repeats plays it again with no style written from script. A label that is the title in another case is not repeated in the caption. The panel is a region named by the title; only the body is a live region, so moving between segments reads the new caption and body, not the close or the actions. The action group is named after the title.`,
		},
		{
			title: `Actions`,
			body: `A segment's \`actions\` render as a \`ui-button-group\` built into the panel's bottom edge (its \`edge\` option), outside the body's padding. \`actionStyle: 'fill'\` (the default) spans the edge: the rows share its width on a strip with a hairline toward the body. \`'corner'\` keeps each row as wide as its words in the bottom end corner, or the start corner with \`actionAlign: 'start'\`. The corners on the panel's walls are square and the panel rounds its own; only the corner that faces the body takes \`actionRadius\`. A segment with no actions folds the strip away on the collapse grid. A press emits \`tracker:action\` with the action's id, else its label.`,
		},
		{
			title: `Composition`,
			body: `Composes \`ui-tabs\` (\`variant:'blocks'\`, \`toggleActive\`, \`contentMode:'remote'\`); no private \`::after\` indicator. Forwards \`join\` and \`navStyle\`. The strip is the tabs strip, which a \`ui-scroll-area\` scrolls. The detail panel composes \`ui-surface-edge\` and \`ui-button-group\`.`,
		},
	],
	related: [
		`ui-tabs`,
		`ui-button-group`,
		`ui-surface-edge`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `de6d2bc8a9c480e02556454203144e4cca5da9dce47c378721b56e6045720f1c`,
			'index.css': `74418f571a53e778cf9bb6e2dd18968b9a389a87863d7c8b8e39fdd42765469d`,
			'index.js': `861946942f4fe31e8081f72fa70f6f072cd8814bb4f094f828e9bf63bbb0c844`,
			'manifest.js': `747e6f8c9cfe76c0967c5402523ed9162c6d579ab428f6a041862e25442d7207`,
		},
	},
};
export default manifest;
