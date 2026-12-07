/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `schedule-lane`,
	tag: `ui-schedule-lane`,
	className: `UIScheduleLane`,
	dirName: `schedule-lane`,
	version: `1.0.5`,
	description: `One resource row on a schedule board. Assignments paint as blocks on a clock. Ghosts outline where a drag would land. With showAdd the rail's plus emits schedule-lane:add { id }.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-schedule-lane
  .state.id=\${'ada'}
  .state.label=\${'Ada'}
  .state.items=\${this.state.blocks}></ui-schedule-lane>`,
			js: `// The board holds this row and sets the clock.
static state = {
  blocks: [
    {
      id: 'job-1',
      label: 'North',
      start: '09:00',
      end: '10:00',
    },
  ],
};`,
		},
		{
			title: `A landing ghost`,
			html: `<ui-schedule-lane
  .state.id=\${'ada'}
  .state.label=\${'Ada'}
  .state.ghosts=\${this.state.ghosts}></ui-schedule-lane>`,
			js: `static state = {
  ghosts: [
    {
      id: 'job-2',
      start: 600,
      end: 660,
      refused: false,
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			sample: `ada`,
			description: `The resource id. Written on the row.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			sample: `Ada`,
			description: `The rail label.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
			description: `The row tone, set on the row. Empty is accent. Any other word is set on the row.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Assignments, passed through to the block. Each needs an id.`,
			sample: [
				{
					id: `job-1`,
					label: `North`,
					start: `09:00`,
					end: `10:00`,
				},
				{
					id: `job-2`,
					label: `West`,
					start: `10:30`,
					end: `12:00`,
				},
				{
					id: `job-3`,
					label: `Close`,
					start: `13:00`,
					end: `14:00`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The assignment id. The lane keys its event by it.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the block.`,
				},
				{
					name: `date`,
					type: `string`,
					optional: true,
					description: `The ISO day.`,
				},
				{
					name: `start`,
					type: `string`,
					optional: true,
					description: `The start clock, such as 09:00.`,
				},
				{
					name: `end`,
					type: `string`,
					optional: true,
					description: `The end clock, such as 10:30.`,
				},
				{
					name: `startAt`,
					type: `number|null`,
					optional: true,
					description: `Minutes of the start on the board axis. Empty places it by the clock.`,
				},
				{
					name: `endAt`,
					type: `number|null`,
					optional: true,
					description: `Minutes of the end on the board axis. Empty places it by the clock.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The block tone. Empty keeps accent.`,
				},
				{
					name: `track`,
					type: `number`,
					optional: true,
					description: `The track in the lane. Empty keeps 0.`,
				},
				{
					name: `conflict`,
					type: `boolean`,
					optional: true,
					description: `True draws the block as overlapping.`,
				},
				{
					name: `selected`,
					type: `boolean`,
					optional: true,
					description: `True marks the block selected.`,
				},
				{
					name: `locked`,
					type: `boolean`,
					optional: true,
					description: `True holds the block in place.`,
				},
				{
					name: `recurrence`,
					type: `object`,
					optional: true,
					description: `A repeat rule. freq names how often it repeats.`,
				},
				{
					name: `occurrenceOf`,
					type: `string`,
					optional: true,
					description: `The id of the series this block was copied from. Empty is not a copy.`,
				},
			],
		},
		{
			name: `trackCount`,
			type: `number`,
			default: `1`,
			description: `How many stacked tracks the canvas is tall enough for.`,
		},
		{
			name: `ghosts`,
			type: `array`,
			default: `[]`,
			description: `Landing outlines { id, start, end, refused }. start and end are minutes on the board clock.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The outline id.`,
				},
				{
					name: `start`,
					type: `number`,
					description: `The start, in minutes on the board clock.`,
				},
				{
					name: `end`,
					type: `number`,
					description: `The end, in minutes on the board clock.`,
				},
				{
					name: `refused`,
					type: `boolean`,
					optional: true,
					description: `True draws the outline as refused.`,
				},
			],
		},
		{
			name: `showAdd`,
			type: `boolean`,
			default: `false`,
			description: `Shows the plus on the rail. The plus emits schedule-lane:add { id }.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--schedule-board-rail`,
			default: `9rem`,
			description: `The rail width. The board sets it.`,
		},
		{
			name: `--schedule-board-canvas-min`,
			default: `0px`,
			description: `The canvas minimum. The board sets it.`,
		},
		{
			name: `--schedule-board-grid`,
			default: `none`,
			description: `The clock grid painted on the canvas.`,
		},
		{
			name: `--schedule-board-start`,
			default: `0`,
			description: `First minute of the board clock. minutesAt reads it.`,
		},
		{
			name: `--schedule-board-span`,
			default: `1440`,
			description: `Length of the board clock in minutes. minutesAt reads it.`,
		},
		{
			name: `--schedule-board-min-span`,
			default: `15`,
			description: `The shortest block or ghost, in minutes.`,
		},
		{
			name: `--event-track-height`,
			default: `2.35rem`,
			description: `The height of one track.`,
		},
		{
			name: `--event-track-gap`,
			default: `0.3rem`,
			description: `The gap between tracks.`,
		},
	],
	events: [
		{
			name: `schedule-lane:add`,
			data: {
				id: `string`,
			},
		},
	],
	methods: [
		{
			name: `eventFor`,
			params: [
				{
					name: `id`,
					type: `*`,
					description: `The assignment's id, as the lane keys its events.`,
				},
			],
			returns: `Element|null`,
			description: `The painted event of one assignment, or null while this lane does not paint it.`,
		},
		{
			name: `minutesAt`,
			params: [
				{
					name: `clientX`,
					type: `number`,
					description: `Pointer x in viewport pixels.`,
				},
			],
			returns: `number`,
			description: `Minutes on the lane window at clientX, from the canvas width and the board start and span. No canvas, or a canvas with no width, returns NaN.`,
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `92518e688471ece1ba8c98dacbcd1ff7acf7c755d0d73855e24cb75257814047`,
			'index.css': `f31fba41dcf5903a8844f7d938ffca2d4e7fe8278cc2c9d325720bc714ce0d59`,
			'index.js': `49cae4b15e680de9662cfa3ecdc613a38315f090808490fb4dd56ba1b7aeec13`,
			'manifest.js': `692d0d32c0e46408a8d8263aeb3356b6996911b02058bd2dd24abe9fb94b9ad7`,
		},
	},
};
export default manifest;
