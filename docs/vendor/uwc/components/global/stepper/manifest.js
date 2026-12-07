/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `stepper`,
	tag: `ui-stepper`,
	className: `UIStepper`,
	dirName: `stepper`,
	version: `1.0.8`,
	description: `ui-stepper — a multi-step progress rail. DISTINCT from ui-number-stepper (the ± amount control). Steps-only is the default. Panels and custom step content are opt-in slots. Each step is a node on a rail: a step done turns to a check and fills the line on with its tone, the step reached wears a halo (and pings with pulse), a step ahead waits hollow, and an error wins the node.`,
	category: `base>feedback>status`,
	tags: [
		`steps`,
		`wizard`,
		`progress`,
		`checkout`,
		`onboarding`,
	],
	examples: [
		{
			title: `Basic`,
			html: `  <ui-stepper>
    <p slot="panel-pay">Payment fields</p>
  </ui-stepper>`,
			js: `  import { UIStepper } from './index.js';
  const host = new UIStepper({
    label: 'Checkout',
    activeIndex: 1,
    items: [
      { id: 'plan', label: 'Plan', icon: 'pencil' },
      { id: 'pay', label: 'Pay' },
    ],
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			sample: [
				{
					id: `plan`,
					label: `Plan`,
				},
				{
					id: `build`,
					label: `Build`,
				},
			],
			description: `Steps. Each { id, label, description, optional, error, disabled, icon }. id is a token: it builds slot names and element ids, so it cannot contain spaces. An empty id falls through to the index. 0 is a valid id.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The step token. It builds the slot names and the element ids, so it cannot contain spaces. Empty keeps the index. 0 is a valid id.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The step name.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A line under the name.`,
				},
				{
					name: `optional`,
					type: `boolean`,
					optional: true,
					description: `True marks the step optional.`,
				},
				{
					name: `error`,
					type: `boolean`,
					optional: true,
					description: `True draws the step as failed.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `True blocks the step, even when it is the active one.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph while the step is waiting. Empty keeps the number.`,
				},
			],
		},
		{
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `Active step. items.length means every step is done. A direct write does not emit stepper:change.`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `vertical stacks the steps and draws a panel under each one. Any other word is a row, and the panels sit in the region after the list.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `linear`,
			type: `boolean`,
			default: `true`,
			description: `Back-only. A click cannot move past the active step. next, prev, and goTo bypass it.`,
		},
		{
			name: `clickable`,
			type: `boolean`,
			default: `true`,
			description: `false disables every step except the active one. The active step stays focusable. That is the linear mode.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `aria-label on the step list. There is no ariaLabel key.`,
		},
		{
			name: `pulse`,
			type: `boolean`,
			default: `false`,
			description: `The step reached pings: a disc of its tone grows out from behind the node and fades, faint enough that the glyph stays legible. For a run that is live.`,
		},
	],
	slots: [
		{
			name: `start`,
			description: `Leading edge. Hidden until filled.`,
		},
		{
			name: `end`,
			description: `Trailing edge. Hidden until filled.`,
		},
		{
			name: `panel-<key>`,
			description: `Opt-in step panel. key is item.id, or the index when id is missing. Steps-only stays the default until one of these is filled.`,
		},
		{
			name: `step-<key>`,
			description: `Replaces that step's label block. The button, the node, the status text, and roving stay. The content sits inside the button, so it must be non-interactive.`,
		},
	],
	cssVars: [
		{
			name: `--stepper-node-size`,
			default: `2rem`,
			description: `Node diameter. The line centres on it.`,
		},
		{
			name: `--stepper-halo-size`,
			default: `0.25rem`,
			description: `Width of the halo round the step reached.`,
		},
		{
			name: `--stepper-connector-width`,
			default: `2px`,
			description: `Thickness of the line between nodes.`,
		},
		{
			name: `--stepper-connector-color`,
			default: `color-mix(in oklab, var(--text-main) 14%, transparent)`,
			description: `The line ahead of the step reached.`,
		},
		{
			name: `--stepper-connector-done-color`,
			default: `color-mix(in oklab, var(--tone-fill) 72%, transparent)`,
			description: `The fill of the line after a step done. Unset, it takes the step's tone.`,
		},
		{
			name: `--stepper-line-gap`,
			default: `var(--space-1)`,
			description: `Room between a node and the line on either side of it.`,
		},
		{
			name: `--stepper-line-min`,
			default: `2rem`,
			description: `The shortest line between two horizontal steps. A step is never narrower than its node, both line gaps, this and --stepper-item-gap.`,
		},
		{
			name: `--stepper-cell-gap`,
			default: `var(--space-3)`,
			description: `Room between a node and its words. A vertical panel starts this far past the node.`,
		},
		{
			name: `--stepper-item-gap`,
			default: `var(--space-5)`,
			description: `Room after each step: at its inline end in a row, under it in a column.`,
		},
		{
			name: `--stepper-head-size`,
			default: `calc(var(--text-sm) * 1.45)`,
			description: `Line height of a step's label. The node's middle meets the middle of that line.`,
		},
		{
			name: `--stepper-wash-block`,
			default: `var(--row-padding-block, 0.25rem)`,
			description: `How far the hover wash reaches past a step's words, block axis.`,
		},
		{
			name: `--stepper-wash-inline`,
			default: `var(--row-padding-inline, 0.5rem)`,
			description: `How far the hover wash reaches past a step's words, inline axis.`,
		},
		{
			name: `--stepper-node-color`,
			default: `var(--tone-fill)`,
			description: `Node ink. Unset, the node takes the step's tone.`,
		},
		{
			name: `--stepper-text-color`,
			default: `var(--text-muted)`,
			description: `Step label colour.`,
		},
		{
			name: `--stepper-muted-color`,
			default: `var(--text-muted)`,
			description: `Optional and description colour.`,
		},
	],
	events: [
		{
			name: `stepper:change`,
			data: {
				index: `number`,
				previousIndex: `number`,
				item: `object | null`,
				id: `string`,
			},
		},
	],
	methods: [
		{
			name: `next`,
			description: `Move to the next step. The index is clamped to the last step, and the same index does not emit.`,
		},
		{
			name: `prev`,
			description: `Move to the previous step. The index is clamped to the first step, and the same index does not emit.`,
		},
	],
	sections: [
		{
			title: `Commands`,
			body: `\`next()\`, \`prev()\`, and \`goTo(index)\` move the active step. \`goTo\` clamps to \`0..items.length\`. Programmatic moves bypass \`linear\` and \`clickable\`. A click still respects \`linear\`, \`clickable\`, and \`item.disabled\`. The same index does not emit. A direct \`activeIndex\` write stays silent.`,
		},
		{
			title: `Keyboard`,
			body: `Arrow keys move focus only. They do not activate the step. Horizontal uses Left and Right, swapped under RTL. Vertical uses Up and Down. Home and End move to the first and last focusable step, in DOM order. Enter and Space are the button. One tab stop: the active step when it can take focus, otherwise the first focusable step.`,
		},
		{
			title: `ARIA`,
			body: `Steps-only keeps \`ol\` / \`li\`. The active button has \`aria-current="step"\`. \`label\` is the list's \`aria-label\`.

Horizontal panels, only while a panel slot is filled: the list is \`role="tablist"\` with \`aria-orientation="horizontal"\`. Each button is \`role="tab"\` with \`aria-selected\` and \`aria-controls\`. Each panel is \`role="tabpanel"\` with \`aria-labelledby\`. Arrows stay focus-only. This is the tabs manual-activation pattern.

Vertical inline panels keep \`ol\` / \`li\`. A tablist cannot own the panels. The button has \`aria-controls\` and \`aria-expanded\`. The body is \`role="region"\` with \`aria-labelledby\`. A closed body is inert. Switching orientation clears the other mode's roles.`,
		},
		{
			title: `Motion`,
			body: `Steps arrive in turn: the node springs up, the words rise in and the line draws on. What comes forward (a step done, the step reached) takes the lead clock and what steps back the trail clock, so moving on fills the line and lights the next node, and moving back drains it. The line fills from the inline start, so it runs right to left under RTL. pulse adds the ping on the step reached. Every clock is built on the duration tokens, so reduced motion lands at once. The arrival is in keyframes with animation-fill-mode backwards, and the stagger is that delay, so a later row's hover and press are not delayed. Horizontal panels leave once for a run of switches. Only the newest switch cancels that leave and plays the enter.`,
		},
		{
			title: `Parts`,
			body: `\`item\` on the row, \`step\` on the button, \`node\`, \`label\`, \`description\`, and \`panel\` on the panel body. Done and error glyphs replace \`item.icon\`. The node stays \`aria-hidden\`. Status text is Completed, Error, or Current, in a visually hidden span. The visible Optional label is not repeated there.`,
		},
		{
			title: `Controls`,
			body: `\`clickable: false\` disables every step except the active one. The active step stays focusable. \`linear: true\` is back-only. A click cannot jump ahead. Panels are \`panel-<key>\` slots. The stepper is steps-only until one is filled. \`orientation: 'vertical'\` draws the panel under the step. \`step-<key>\` replaces the step face. The stepper keeps the button. \`next\`, \`prev\`, and \`goTo\` move the active step. \`activeIndex\` is the current step. There is no value key.

Intentionally different: arrows do not activate; a direct \`activeIndex\` write does not emit; programmatic moves bypass \`linear\` and \`clickable\`; \`item.id\` is a token with no spaces; \`step-<key>\` content sits inside the button and must be non-interactive. There is no hidden form input. Parts and tokens style the nodes.`,
		},
	],
	related: [
		`ui-timeline`,
		`ui-progress`,
		`ui-tabs`,
		`ui-number-stepper`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `0c48611800959b53c9759348491a54e6bb8a328f343c92035ce67bcfe3504804`,
			'index.css': `ad2917d083a0b2e8ab3dbef25a44056a30ccd811034d182903f8df2824e74c9e`,
			'index.js': `482530f5ba7426bb4aecedd91937303cf15904599205d3384cc34baa20a8e628`,
			'manifest.js': `ced469364abff34cc242869735e9f524cca234aaa61033d4872bac3cfb244a48`,
		},
	},
};
export default manifest;
