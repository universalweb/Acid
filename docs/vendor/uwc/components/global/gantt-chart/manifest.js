/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `gantt-chart`,
	tag: `ui-gantt-chart`,
	className: `UIGanttChart`,
	dirName: `gantt-chart`,
	version: `1.2.3`,
	description: `A Gantt chart: tasks on a timeline with progress, milestones, dependency arrows and a today line. The time axis runs on local dates, rows group under summary spans, and dependency arrows run finish-to-start. The finished share inside a bar is 11px. Live updates tween every bar.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-gantt-chart .state.tasks=\${[
    { id: 'design', label: 'Design', group: 'Plan', start: '2026-10-01', end: '2026-10-09', progress: 60 },
    { id: 'build', label: 'Build', group: 'Make', start: '2026-10-08', end: '2026-10-24', dependsOn: ['design'] },
    { id: 'ship', label: 'Ship', group: 'Make', start: '2026-10-27', milestone: true, dependsOn: ['build'] },
  ]} .state.today=\${'2026-10-05'}></ui-gantt-chart>`,
			js: `  import { UIGanttChart } from './index.js';
  const host = new UIGanttChart({ tasks, today: new Date() });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `tasks`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, start, end?, group?, progress?, milestone?, dependsOn?, color? }] — progress 0–1 or a percent; a task with no end is a milestone.`,
			sample: [
				{
					id: `plan`,
					label: `Plan`,
					start: `2026-08-03`,
					end: `2026-08-07`,
				},
				{
					id: `build`,
					label: `Build`,
					start: `2026-08-08`,
					end: `2026-08-18`,
					dependsOn: [`plan`],
				},
				{
					id: `ship`,
					label: `Ship`,
					start: `2026-08-19`,
					end: `2026-08-21`,
					dependsOn: [`build`],
					progress: 0.4,
				},
			],
		},
		{
			name: `today`,
			type: `string`,
			default: `null`,
			description: `Date for the today line; null hides it. A date-only string is local midnight. A number is milliseconds since the epoch, and a Date is read the same way.`,
			values: [
				null,
				`2026-08-05`,
				`2026-08-12`,
				`2026-08-19`,
			],
		},
		{
			name: `showProgress`,
			type: `boolean`,
			default: `true`,
			description: `Solid fill for the finished part and its percent.`,
		},
		{
			name: `showDependencies`,
			type: `boolean`,
			default: `true`,
			description: `Elbow arrows from each dependency's finish to the task's start.`,
		},
		{
			name: `legendPosition`,
			type: `string`,
			default: `'bottom'`,
			description: `A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.`,
			values: [
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.`,
			values: [
				``,
				`plan`,
				`build`,
				`ship`,
			],
		},
		{
			name: `legendSelect`,
			type: `boolean`,
			default: `true`,
			description: `Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key.`,
		},
		{
			name: `legendSelection`,
			type: `array`,
			default: `[]`,
			description: `The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside.`,
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the task under the pointer.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The colour key. It stays hidden until there are two legend rows.`,
		},
		{
			name: `legendOrientation`,
			type: `string`,
			default: `'auto'`,
			description: `auto is vertical beside the plot and horizontal above or below it. Any other word is auto.`,
			values: [
				`auto`,
				`horizontal`,
				`vertical`,
			],
		},
		{
			name: `layout`,
			type: `string`,
			default: `'auto'`,
			description: `auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.`,
			values: [`auto`, `fixed`],
		},
		{
			name: `animate`,
			type: `boolean`,
			default: `true`,
			description: `Tweens a data change. false paints the next frame at once.`,
		},
		{
			name: `motionMs`,
			type: `number`,
			default: `480`,
			description: `Tween length in milliseconds.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Heading. Empty hides it.`,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'No data'`,
			description: `Shown when there is nothing to plot.`,
		},
		{
			name: `keyboard`,
			type: `boolean`,
			default: `true`,
			description: `false leaves the plot an image (role img) with no Tab stop.`,
		},
	],
	slots: [
		{
			name: `legend-actions`,
			description: `Controls for the legend toolbar, after its Clear button.`,
		},
	],
	cssVars: [
		{
			name: `--chart-today`,
			default: `var(--text-main)`,
			description: `Today line colour.`,
		},
	],
	events: [
		{
			name: `gantt-chart:select`,
			data: {
				id: `string`,
				item: `object`,
				label: `string`,
				group: `string`,
				start: `number (ms)`,
				end: `number (ms)`,
				progress: `number`,
				index: `number`,
				mark: `'task'|'milestone'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Dates are local`,
			body: `A 'YYYY-MM-DD' string is local midnight (core/time/format.js parseIsoDate), never Date.parse, which reads it as UTC and shifts every bar by the offset. Ticks step with local setDate/setMonth, so they stay on day, week and month boundaries across DST.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring.`,
		},
	],
	related: [`ui-timeline`, `ui-schedule-board`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1ce73906b8828349265690f1ddf4cf594fa52ae2195f67a67c2a42db3ba88c85`,
			'index.css': `763237b28c9886ceccb251909f44f93c7b7592bf9afaca680023f9a789ef9249`,
			'index.js': `5df3105b24b51d47c2d5dda2766a0461f2e05105da7081c1875eebd3281a7d32`,
			'manifest.js': `033792469625dc0b0893435e75a22a359f02df3acef2647363d68f0cfa580fac`,
		},
	},
};
export default manifest;
