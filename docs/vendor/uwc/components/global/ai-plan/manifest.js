/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-plan`,
	tag: `ui-ai-plan`,
	className: `UIAiPlan`,
	dirName: `ai-plan`,
	version: `2.0.4`,
	description: `The steps of a plan, on a timeline. A pending step shows its number, an active step a spinning loader, and a done or failed step a check or an x. The rail is a gradient of the steps' tones, and the step a run is on wears a halo. A head mark sits over the discs, and the count is a ring. Collapse is opt-in.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ai-plan .state.label=\${'Plan'} .state.items=\${[{ id: 's1', label: 'Fetch', status: 'done' }, { id: 's2', label: 'Route', status: 'active' }]}></ui-ai-plan>`,
			js: `  import { UIAiPlan } from './index.js';
  const host = new UIAiPlan();
  host.state.items = [{ id: 's1', label: 'Fetch', status: 'done' }];
  host.state.progress = true;
  host.state.collapsible = true;
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `'Plan'`,
			description: `Heading, beside the list-checks mark. On a plain plan an empty label hides the head unless progress is on. A collapsible plan always shows the summary.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Steps. Each is { id?, label, status, detail?, meta? }. status is pending, active, done or error, and any other token is pending. detail sits under the label. meta sits at the end of the label's line. A missing id is the step's place, as # and the index. The host maps a todo's not-started, in-progress and completed onto pending, active and done. error is the plan's own status.`,
			sample: [
				{
					id: `s1`,
					label: `Fetch balance`,
					status: `done`,
					meta: `0.4s`,
				},
				{
					id: `s2`,
					label: `Compute route`,
					status: `active`,
					detail: `Checking liquidity on the UDSP relay`,
				},
				{
					id: `s3`,
					label: `Sign payload`,
					status: `pending`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The step id. Empty uses # and the place.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the step.`,
				},
				{
					name: `status`,
					type: `string`,
					optional: true,
					description: `pending, active, done, or error. Any other token is pending.`,
				},
				{
					name: `detail`,
					type: `string`,
					optional: true,
					description: `The line under the label.`,
				},
				{
					name: `meta`,
					type: `string`,
					optional: true,
					description: `The words at the end of the label's line.`,
				},
			],
		},
		{
			name: `progress`,
			type: `boolean`,
			default: `false`,
			description: `When true, the head shows a ring and a count. The count fills the progress words with the number of steps whose status is done, then the number of steps. The ring's value is that done count and its max is the step count, or 1 when there are none. Its tone is danger when any step has status error, success when every step is done, and accent otherwise. The ring is hidden from readers; the count says what it draws.`,
		},
		{
			name: `collapsible`,
			type: `boolean`,
			default: `false`,
			description: `When true the head is a disclosure: a toggle, a chevron, and a body that is inert while closed. Absent, the same head and the same steps render with no toggle.`,
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `true`,
			description: `Opens the list when collapsible. A closed body is inert.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `String overrides for the painted words, by key: progress ('{0} of {1}'), pending (Pending), active (Working), done (Done) and error (Failed). A key the defaults do not hold, or a value that is not a string, is ignored. Active and failed steps wear their word as a badge, and every step wears its word as the marker's tooltip.`,
			fields: [
				{
					name: `progress`,
					type: `string`,
					optional: true,
					description: `The count line. {0} is how many are done and {1} is the step count.`,
				},
				{
					name: `pending`,
					type: `string`,
					optional: true,
					description: `The word for a step that has not started. It is the marker's tooltip.`,
				},
				{
					name: `active`,
					type: `string`,
					optional: true,
					description: `The word for the step under way. It is a badge and the marker's tooltip.`,
				},
				{
					name: `done`,
					type: `string`,
					optional: true,
					description: `The word for a finished step. It is the marker's tooltip.`,
				},
				{
					name: `error`,
					type: `string`,
					optional: true,
					description: `The word for a failed step. It is a badge and the marker's tooltip.`,
				},
			],
		},
		{
			name: `events`,
			type: `Array<object>`,
			default: `[]`,
			derived: true,
			description: `The timeline rows, written from items. A page does not bind them.`,
		},
		{
			name: `currentId`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The step a run is on: the first active step, else the first that failed. Empty when neither. A page does not bind it.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--ai-plan-node-size`,
			default: `1.5rem`,
			description: `The width of the head's mark column and the diameter of each step disc. The steps read it as --timeline-disc-size.`,
		},
		{
			name: `--ai-plan-cell-gap`,
			default: `var(--space-3)`,
			description: `The gap after the head's mark, and between a step disc and its label. The steps read it as --timeline-cell-gap.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Head`,
			body: `Both modes share one head: a list-checks mark, the title, and, when progress is on, a ring beside the count. The mark's column is one disc wide and the gap after it is the steps' gap, so the mark sits over the discs and the title starts where the labels do. The ring is inline, draws no value of its own, and is hidden from readers.`,
		},
		{
			title: `Steps`,
			body: `The steps are one compact timeline. Its rail is a gradient from each step's tone into the next, and its marker is an icon except where a step says otherwise. Pending is a number disc with no glyph. Active is a spinning loader-circle. Done is a check. Error is an x. Tone and spin come from the shared run-status table: pending is neutral and still, active is accent and spinning, done is success and still, error is danger and still. Active and error wear a badge of their word. The step a run is on is the first active step, or the first failed step when none is active, and that step wears the timeline's halo and wash. The timeline is not selectable. The plan emits no event of its own.`,
		},
		{
			title: `Todo`,
			body: `A todo list is this plan with progress and collapsible, not a second component. The host maps not-started to pending, in-progress to active and completed to done before the items arrive. The plan reads only pending, active, done and error, and any other token is pending. Both modes use the chat-row sheet. A plain plan is data-chat-row, data-chat-summary and data-chat-pad. A collapsible plan adds data-chat-toggle, data-chat-chevron, data-chat-body and data-chat-body-inner, and a closed body is inert. The summary's block size is at least --surface-header-min-block-size.`,
		},
	],
	related: [`ui-timeline`, `ui-progress-ring`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d85911de24623e8fa0123a5433e2d6fdbf4fe2d4698ebf522cb1d00ab9643f7c`,
			'index.css': `bff36979c0c50d1abbe9b2d21716291702e30c0bd16f34421c3975b2cacbc42a`,
			'index.js': `f6ffe2aba8ab2d747e11f194523ffe0b60d77ed24dc4224370c7347399a05886`,
			'manifest.js': `60596e631fbecabc14409dcf836b664ea925f9227f6800a48c9c2109daa987fb`,
		},
	},
};
export default manifest;
