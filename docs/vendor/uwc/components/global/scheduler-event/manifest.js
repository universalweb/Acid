/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `scheduler-event`,
	tag: `ui-scheduler-event`,
	className: `UISchedulerEvent`,
	dirName: `scheduler-event`,
	version: `1.0.8`,
	description: `ui-scheduler-event — one timed block: a job on a ui-schedule-board lane, or a row on its own. Receives the event as-is ({ id, label, date, start, end, tone }). On ui-schedule-board, startAt and endAt (minutes on the board's axis, which counts from its first day) place it; elsewhere its clocks do. Emits scheduler-event:select { item, additive, range } on a click anywhere on the host, where a board that drags on pointerdown captures the pointer. additive = ctrl/cmd, range = shift. Space, Enter, Escape and the arrows on the block emit a cancelable scheduler-event:key; only a key the board cancels loses its default. focus() focuses the block's button. data-grabbed on the host draws a dashed ring. Narrower than 7.5rem it shows its label without the time. A locked event, or one in a series (a recurrence rule or an occurrenceOf clone), shows a lock or repeat glyph with a tooltip. The class is-refused on the host plays a short shake. Each edge emits scheduler-event:resize { id, edge, phase, clientX, clientY }: begin on the press, move, then end on the release, or cancel on a pointer cancel or a window blur. An edge drag starts no move, and the click it ends with selects nothing. A locked or repeating block leaves out its edges.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-scheduler-event
    .state.label=\${'HVAC service'}
    .state.start=\${'09:00'}
    .state.end=\${'10:30'}
    .state.tone=\${'accent'}></ui-scheduler-event>`,
			js: `  import { UISchedulerEvent } from './index.js';
  const host = new UISchedulerEvent({
    id: 'hvac',
    label: 'HVAC service',
    start: '09:00',
    end: '10:30',
    tone: 'accent',
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The block's key. The select, key and resize events carry it.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The words on the block.`,
			sample: `Event`,
		},
		{
			name: `date`,
			type: `string`,
			default: `''`,
			description: `The ISO day. A recurrence with no start of its own uses it.`,
		},
		{
			name: `start`,
			type: `string`,
			default: `''`,
			description: `The start clock, such as 09:00. With end it is the time line. On a board, startAt wins when it is a number.`,
		},
		{
			name: `end`,
			type: `string`,
			default: `''`,
			description: `The end clock. On a board, endAt wins when it is a number.`,
		},
		{
			name: `startAt`,
			type: `number|null`,
			default: `null`,
			description: `Minutes from the board's first day. null places the start by the clock.`,
		},
		{
			name: `endAt`,
			type: `number|null`,
			default: `null`,
			description: `Minutes from the board's first day. null places the end by the clock.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `Written as data-tone. Empty is accent. The theme paints the fill.`,
			values: [
				`accent`,
				`danger`,
				`info`,
				`muted`,
				`neutral`,
				`primary`,
				`subtle`,
				`success`,
				`warning`,
			],
		},
		{
			name: `track`,
			type: `number`,
			default: `0`,
			description: `The lane row, written as --event-track. Anything that is not a number is 0.`,
		},
		{
			name: `conflict`,
			type: `boolean`,
			default: `false`,
			description: `Draws the conflict mark.`,
		},
		{
			name: `selected`,
			type: `boolean`,
			default: `false`,
			description: `aria-selected on the button.`,
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `A block that holds its place. It shows a lock and leaves out its edges. A series shows a repeat glyph instead.`,
		},
		{
			name: `recurrence`,
			type: `object|null`,
			default: `null`,
			description: `A series rule. null is a single block. The expander reads freq, and uses date when start is empty.`,
			fields: [
				{
					name: `freq`,
					type: `string`,
					description: `daily, weekly or monthly. Anything else is not a series.`,
					values: [
						`daily`,
						`weekly`,
						`monthly`,
					],
				},
				{
					name: `interval`,
					type: `number`,
					optional: true,
					description: `How many of freq between occurrences. Empty, and anything that is not above 0, is 1.`,
				},
				{
					name: `byDay`,
					type: `Array<string>`,
					optional: true,
					description: `Weekdays to keep: su, mo, tu, we, th, fr, sa.`,
				},
				{
					name: `start`,
					type: `string`,
					optional: true,
					description: `The ISO day the series starts. Empty uses date.`,
				},
				{
					name: `until`,
					type: `string`,
					optional: true,
					description: `An exclusive ISO end.`,
				},
				{
					name: `count`,
					type: `number`,
					optional: true,
					description: `How many occurrences from the start, not the size of the window.`,
				},
			],
		},
		{
			name: `occurrenceOf`,
			type: `string`,
			default: `''`,
			description: `The id of the series this block was cloned from. Set, the block holds its place like a locked one.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `scheduler-event:select`,
			data: {
				item: `object`,
				additive: `boolean`,
				range: `boolean`,
			},
		},
		{
			name: `scheduler-event:resize`,
			data: {
				id: `string`,
				edge: `string`,
				phase: `string`,
				clientX: `number`,
				clientY: `number`,
			},
		},
		{
			name: `scheduler-event:key`,
			data: {
				id: `string`,
				key: `string`,
				additive: `boolean`,
				range: `boolean`,
				alt: `boolean`,
				repeat: `boolean`,
			},
		},
	],
	methods: [
		{
			name: `focus`,
			description: `Focuses the block's button. ui-schedule-board calls it after a keyboard move, once the block has painted.`,
		},
	],
	sections: [
		{
			title: `Keys`,
			body: `A keydown of Space, Enter, Escape or an arrow on the block emits scheduler-event:key { id, key, additive, range, alt, repeat }, cancelable. A listener that calls preventDefault() claims the key and the block cancels the keydown. An unclaimed Escape is left for the layer stack: that is how a grab is cancelled. Any other unclaimed key keeps its default: Enter clicks the button, which selects the block, and an arrow scrolls the lanes. In Chromium a cancelled Space keydown also stops the click on keyup. ui-schedule-board claims the keys it acts on and sets data-grabbed on a block grabbed from the keyboard. With no grab, Escape clears the selection. With neither a grab nor a selection, the key is left for the surface around the board.`,
		},
	],
	related: [`ui-schedule-board`, `ui-schedule-lane`],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5c1d1d02bbcb9aff829e1be36d1ac90026efee7ea9885a771c7a41cb6cad4381`,
			'index.css': `4492993d45db595b542de1fa63a8bb7dd9a37e29e302091097740bb84427ab23`,
			'index.js': `351028c37af69ea158995b05b7b87eb4cec3d2acba2982a87a2cd184d2a7ac18`,
			'manifest.js': `2c7a1011e5970f3f0256a45f5e942802ec4a0a70e47fa6e86f253f59e7ac9f65`,
		},
	},
};
export default manifest;
