/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `step-slider`,
	tag: `ui-step-slider`,
	className: `UIStepSlider`,
	dirName: `step-slider`,
	version: `1.1.8`,
	description: `ui-step-slider — a ui-slider over named stops. The thumb snaps to a stop, and the value is that stop's.`,
	category: `base>forms>pickers`,
	tags: [
		`slider`,
		`discrete`,
		`stepped`,
		`snap`,
		`levels`,
		`positions`,
		`stops`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-step-slider
  .state.items=\${this.state.stops}
  .state.value=\${this.state.speed}
  @step-slider:change=\${this.handleSpeed}></ui-step-slider>`,
			js: `// step-slider:change detail.data is value, item, index.
static state = {
  stops: [
    { value: 'slow', label: 'Slow' },
    { value: 'steady', label: 'Steady' },
    { value: 'fast', label: 'Fast' },
  ],
  speed: 'steady',
};
handleSpeed(domEvent) {
  this.state.speed = domEvent.detail.data.value;
}`,
		},
		{
			title: `Labels and colour`,
			html: `<ui-step-slider
  .state.items=\${this.state.stops}
  .state.value=\${this.state.pace}
  .state.colorShift=\${true}
  .state.showIcon=\${true}
  .state.showValue=\${true}
  .state.showLabels=\${true}
  @step-slider:input=\${this.handlePace}></ui-step-slider>`,
			js: `// step-slider:input detail.data is value, item, index. It fires while the thumb moves.
static state = {
  stops: [
    { value: 'low', label: 'Low', icon: 'signal-low', color: 'var(--text-main)' },
    { value: 'mid', label: 'Mid', icon: 'signal-medium', color: 'oklch(0.80 0.24 145)' },
    { value: 'high', label: 'High', icon: 'signal-high', color: 'oklch(0.76 0.19 55)' },
  ],
  pace: 'mid',
};
handlePace(domEvent) {
  this.state.pace = domEvent.detail.data.value;
}`,
		},
		{
			title: `Mini`,
			html: `<ui-step-slider
  .state.items=\${this.state.stops}
  .state.value=\${this.state.speed}
  .state.size=\${'xs'}
  @step-slider:change=\${this.handleSpeed}></ui-step-slider>`,
			js: `// step-slider:change detail.data is value, item, index. xs names the stop in a tooltip.
static state = {
  stops: [
    { value: 'slow', label: 'Slow' },
    { value: 'steady', label: 'Steady' },
    { value: 'fast', label: 'Fast' },
  ],
  speed: 'steady',
};
handleSpeed(domEvent) {
  this.state.speed = domEvent.detail.data.value;
}`,
		},
		{
			title: `Unibody`,
			html: `<ui-step-slider
  .state.items=\${this.state.stops}
  .state.value=\${this.state.level}
  .state.shape=\${'unibody'}
  .state.colorShift=\${true}
  @step-slider:change=\${this.handleLevel}></ui-step-slider>`,
			js: `// step-slider:change detail.data is value, item, index.
static state = {
  stops: [
    { value: 'off', label: 'Off', icon: 'wifi-off' },
    { value: 'low', label: 'Low', icon: 'wifi-level-2' },
    { value: 'full', label: 'Full', icon: 'wifi-level-4' },
  ],
  level: 'low',
};
handleLevel(domEvent) {
  this.state.level = domEvent.detail.data.value;
}`,
		},
		{
			title: `Knob`,
			html: `<ui-step-slider
  .state.items=\${this.state.stops}
  .state.value=\${this.state.level}
  .state.shape=\${'knob'}
  .state.colorShift=\${true}
  @step-slider:change=\${this.handleLevel}></ui-step-slider>`,
			js: `// The thumb carries the picked stop's icon from stop to stop.
static state = {
  stops: [
    { value: 'calm', label: 'Calm', icon: 'snowflake' },
    { value: 'warm', label: 'Warm', icon: 'sun' },
    { value: 'hot', label: 'Hot', icon: 'flame' },
  ],
  level: 'warm',
};
handleLevel(domEvent) {
  this.state.level = domEvent.detail.data.value;
}`,
		},
		{
			title: `Unibody, solid disc and names`,
			html: `<ui-step-slider
  .state.items=\${this.state.stops}
  .state.value=\${this.state.reach}
  .state.shape=\${'unibody'}
  .state.iconDisc=\${'solid'}
  .state.colorShift=\${true}
  .state.showLabels=\${true}
  @step-slider:change=\${this.handleReach}></ui-step-slider>`,
			js: `// iconDisc solid: a surface disc under the icon, in the ink that reads on it. showLabels names each stop under the stem.
static state = {
  stops: [
    { value: 'private', label: 'Private', icon: 'lock', color: 'var(--color-success)' },
    { value: 'team', label: 'Team', icon: 'users-round', color: 'var(--color-warning)' },
    { value: 'public', label: 'Public', icon: 'globe', color: 'var(--color-danger)' },
  ],
  reach: 'team',
};
handleReach(domEvent) {
  this.state.reach = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Stops, lowest first. A row is { value or id, label?, icon?, iconBase?, color?, description? }. iconBase is the icon's ui-icon base: a glyph drawn faint under the icon, for an icon that is a part of a whole. It shows only when the icon shows. A ui-icon level name, such as wifi-level-2, brings its own.`,
			sample: [
				{
					value: `slow`,
					label: `Slow`,
				},
				{
					value: `steady`,
					label: `Steady`,
				},
				{
					value: `fast`,
					label: `Fast`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string|number`,
					optional: true,
					description: `The stop's value. A number is kept as its digits. A row with no value uses id. A row with neither is dropped, and a second row with a value already taken is dropped.`,
				},
				{
					name: `id`,
					type: `string|number`,
					optional: true,
					description: `The stop's value when the row has no value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the stop. When empty, the value is the label.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name for the stop.`,
				},
				{
					name: `iconBase`,
					type: `string`,
					optional: true,
					description: `A ui-icon base drawn faint under the icon. It shows only when the icon shows.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The stop's colour. With colorShift, the fill, the thumb and the icon take it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `Kept on the stop. The face does not paint it.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked stop's value. A value no stop carries lands on the fallback stop, with no event.`,
			sample: `steady`,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `The first stop's index. The stops set it to 0.`,
			derived: true,
		},
		{
			name: `max`,
			type: `number`,
			default: `0`,
			description: `The last stop's index. The stops set it to one less than the stop count.`,
			derived: true,
		},
		{
			name: `step`,
			type: `number`,
			default: `1`,
			description: `One step per stop. The stops set it to 1.`,
			derived: true,
		},
		{
			name: `colorShift`,
			type: `boolean`,
			default: `false`,
			description: `The fill, the thumb and the icon take the stop's colour, or the heat ramp when the stop has none.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `xs, sm or md. xs is the mini slider for a toolbar: a fixed 5.5rem track with a 0.875rem thumb, large enough to pick in a thin strip, and the stop's name in a tooltip while showLabel is auto. Each size has its own unibody pod and stem. Any other word is drawn at the md size.`,
			values: [
				`xs`,
				`sm`,
				`md`,
			],
		},
		{
			name: `shape`,
			type: `string`,
			default: `'track'`,
			description: `track is a thin track beside the icon. unibody is one body: the icon on a disc in a round pod, the track a stem grown out of it with two fillets, and the stop's colour ringing the disc and flowing to the thumb. knob puts the icon in the thumb: a round knob of the stop's colour that carries the icon from stop to stop. Any other value is track.`,
			values: [
				`track`,
				`unibody`,
				`knob`,
			],
		},
		{
			name: `iconDisc`,
			type: `string`,
			default: `'shade'`,
			description: `unibody and knob: the ground the icon sits on inside a ring of the stop's colour, so the icon keeps one colour whatever the stop's colour. shade is a dark see-through disc: the stop's colour shows through it darkened, so the pod stays one piece, and the icon is white. solid is a surface disc with the ink that reads on it. none sets the icon on the stop's colour. Any other value is none.`,
			values: [
				`shade`,
				`solid`,
				`none`,
			],
		},
		{
			name: `showIcon`,
			type: `boolean`,
			default: `false`,
			description: `The picked stop's icon before the track. unibody ignores this and shows the icon in the pod when the stop has one; the pod shows either way. knob ignores it too and carries the icon in the thumb.`,
		},
		{
			name: `showValue`,
			type: `boolean`,
			default: `false`,
			description: `The picked stop's label after the track. The longest label keeps its room.`,
		},
		{
			name: `showLabels`,
			type: `boolean`,
			default: `false`,
			description: `Every stop's label under the track, centred on its stop. In unibody the labels sit under the stem.`,
		},
		{
			name: `feature`,
			type: `string`,
			default: `'step-slider'`,
			description: `Event prefix. The events are <feature>:input and <feature>:change.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Accessible name of the thumb. Inherited from ui-slider.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. The form publishes the picked stop's value. Inherited from ui-slider.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The thumb ignores input. Inherited from ui-slider.`,
		},
		{
			name: `showLabel`,
			type: `string`,
			default: `'auto'`,
			description: `auto, always, off or tooltip, as ui-slider. size xs with auto resolves to tooltip. Any other word leaves the bubble hidden.`,
			values: [
				`auto`,
				`always`,
				`off`,
				`tooltip`,
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--step-slider-length`,
			default: `10rem`,
			description: `Length of the track. sm sets 8rem. xs sets 5.5rem and fixes the track to that width.`,
		},
		{
			name: `--step-slider-gap`,
			default: `var(--space-3)`,
			description: `Room between the icon and the track, and between the track and the value. xs sets var(--space-2).`,
		},
		{
			name: `--step-slider-disc`,
			default: `shade: oklch(0 0 0 / 0.55); solid: var(--background-panel)`,
			description: `The disc under the icon in a unibody pod or a knob. The icon's ink is the light or dark one that reads on it.`,
		},
	],
	events: [
		{
			name: `step-slider:input`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `step-slider:change`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `Stops`,
			body: `A row that is not an object is dropped. A row with no value is dropped, and so is a repeated value, so each stop has its own key. value wins over id. A finite number becomes its string. The label falls back to the value.`,
		},
		{
			title: `Missing value`,
			body: `A value no stop carries lands on fallbackStop(value, stops), the first stop by default. The landing writes that stop's value and fires no input or change event.`,
		},
		{
			title: `Motion`,
			body: `The thumb is a pill. It rides two edges, --step-slider-start and --step-slider-end, and each eases on its own stretch clock. Toward the end the end edge leads and the start edge trails. Toward the start they swap. At rest the edges meet and the thumb is a circle. The labels and the value roll on --step-slider-level. The component writes --step-slider-start, --step-slider-end, --step-slider-level and --step-slider-count on the face, and --step-slider-color when the stop has a colour. --step-slider-length and --step-slider-gap are the inputs a page sets. Detail: docs/library/styles/step-slider.md.`,
		},
		{
			title: `Colour shift`,
			body: `With colorShift the fill, the thumb stroke and the icon take the stop's colour, written inline as --step-slider-color. A stop with no colour leaves that property to the heat ramp at the stop's level.`,
		},
		{
			title: `Unibody`,
			body: `shape unibody is one body. The stop's icon sits on a disc in a round pod, the track is a stem grown out of it with two fillets, and the stop's colour rings the disc and flows from the pod to the thumb. The rail is masked into the body and the fill into the level. The pod always shows. The icon shows when the stop has one, and showIcon is ignored.

The disc keeps the icon one colour while the stop's colour changes. iconDisc shade, the default, is a dark see-through disc, oklch(0 0 0 / 0.55): the stop's colour shows through it darkened, so the pod stays one piece, and the icon is white, at 4.5:1 or more on any stop colour, white included. solid is a surface disc, --background-panel, in the ink that reads on it. --step-slider-disc sets either disc's colour. none sets the icon on the stop's colour. One ink rule covers all three: the icon takes the light or the dark ink that reads on what it sits on, the disc or else the level, and the ink is opaque whatever that ground's alpha. A stop with no icon keeps the pod and draws no disc.

md, sm and xs each have their own pod, stem and disc, and each disc leaves a ring of the stop's colour at least 1.5px wide. The xs pod is the height of an xs icon button, and its disc takes a 0.75rem glyph. The stem's ticks are larger than a track's. showLabels names every stop under the stem. A level name (wifi-level-2) or iconBase draws the whole glyph faint under the icon through ui-icon's base, so a glyph that is a part of a whole reads as a level of it, and the whole holds still while the level changes.`,
		},
		{
			title: `Knob`,
			body: `shape knob puts the icon in the thumb. The thumb is a knob the size of the unibody's level disc: the stop's colour, the disc that iconDisc picks, and the icon on it in the ink that reads there. It rides the same two edges as the plain thumb, so on a move it stretches toward the next stop with the disc and the icon at its centre, and gathers back into a circle there while the icon springs to the new stop's glyph. The pod stays empty and showIcon is ignored. A stop with no icon is a bare knob of its colour. The track, the ticks, the labels and the value are the plain track's.`,
		},
		{
			title: `Mini`,
			body: `size xs names the stop in a top-layer tooltip while showLabel is auto, and draws no bubble. A slider in a row that clips uses it. showLabel always, off or tooltip is kept as set. With showLabels the mini track takes the row, so each name has room under its stop.`,
		},
		{
			title: `Form`,
			body: `Extends ui-slider. With a name, the form publishes the picked stop's value. Reset restores it.`,
		},
		{
			title: `Subclassing`,
			body: `fallbackStop(value, stops) is the stop a value no stop carries lands on. The default returns 0. A preset that knows how its values relate returns another index.`,
		},
	],
	related: [`ui-slider`, `ui-ai-effort-slider`],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `77edc03a8aa884c9945aea21d522875078cc11a3b718e383109cc5a5a645d6af`,
			'index.css': `dfc28757c4283630b6cae5b8d1fa27b62de679b3f504fb9fae1694ea0e05c1e8`,
			'index.js': `befdcf7d1b09dc2ed7b9cf3d4078546d8c6836f6d04dfc4eeb34c0ab732cccad`,
			'manifest.js': `07396226fb7f1d3c8d0e98034fbff28b1cbffaa68617dd9a7f5162a684b0b534`,
		},
	},
};
export default manifest;
