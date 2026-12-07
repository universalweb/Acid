/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-effort-slider`,
	tag: `ui-ai-effort-slider`,
	className: `UIAiEffortSlider`,
	dirName: `ai-effort-slider`,
	version: `1.1.3`,
	description: `ui-ai-effort-slider — A slider that sets how much effort an AI model spends, one stop per effort level. It is a ui-step-slider preset over the one effort ladder in efforts.js. The stops run from low to max, each with its glyph, its colour and its name.`,
	category: `ai>controls`,
	tags: [
		`effort`,
		`reasoning`,
		`thinking`,
		`slider`,
		`model`,
		`levels`,
		`ai`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-effort-slider
  .state.value=\${this.state.effort}
  @ai-effort-slider:change=\${this.handleEffort}></ui-ai-effort-slider>`,
			js: `// ai-effort-slider:change detail.data is value, item, index.
static state = {
  effort: 'medium',
};
handleEffort(domEvent) {
  this.state.effort = domEvent.detail.data.value;
}`,
		},
		{
			title: `A model's levels`,
			html: `<ui-ai-effort-slider
  .state.items=\${this.state.levels}
  .state.value=\${this.state.effort}
  @ai-effort-slider:change=\${this.handleEffort}></ui-ai-effort-slider>`,
			js: `// ai-effort-slider:change detail.data is value, item, index.
// These rows are what effortLevels(['low', 'high', 'max']) returns.
static state = {
  levels: [
    { value: 'low', label: 'Low', icon: 'wifi-level-2', color: 'var(--text-main)' },
    { value: 'high', label: 'High', icon: 'wifi-level-4', color: 'oklch(0.76 0.19 55)' },
    { value: 'max', label: 'Max', icon: 'flame', color: 'oklch(0.70 0.21 252)' },
  ],
  effort: 'high',
};
handleEffort(domEvent) {
  this.state.effort = domEvent.detail.data.value;
}`,
		},
		{
			title: `Custom rows`,
			html: `<ui-ai-effort-slider
  .state.items=\${this.state.levels}
  .state.value=\${this.state.effort}
  @ai-effort-slider:change=\${this.handleEffort}></ui-ai-effort-slider>`,
			js: `// ai-effort-slider:change detail.data is value, item, index.
// effortLevel({ value: 'low', label: 'Quick' }) builds this row: Quick on the ladder's glyph and colour.
static state = {
  levels: [
    { value: 'low', label: 'Quick', icon: 'wifi-level-2', color: 'var(--text-main)' },
    { value: 'high', label: 'Thorough', icon: 'wifi-level-4', color: 'oklch(0.76 0.19 55)' },
  ],
  effort: 'low',
};
handleEffort(domEvent) {
  this.state.effort = domEvent.detail.data.value;
}`,
		},
		{
			title: `Mini`,
			html: `<ui-ai-effort-slider
  .state.value=\${this.state.effort}
  .state.size=\${'xs'}
  @ai-effort-slider:change=\${this.handleEffort}></ui-ai-effort-slider>`,
			js: `// ai-effort-slider:change detail.data is value, item, index. xs names the level in a tooltip.
static state = {
  effort: 'medium',
};
handleEffort(domEvent) {
  this.state.effort = domEvent.detail.data.value;
}`,
		},
		{
			title: `Unibody`,
			html: `<ui-ai-effort-slider
  .state.value=\${this.state.effort}
  .state.shape=\${'unibody'}
  @ai-effort-slider:change=\${this.handleEffort}></ui-ai-effort-slider>`,
			js: `// ai-effort-slider:change detail.data is value, item, index. The level's glyph sits on a dark see-through disc in the pod.
static state = {
  effort: 'medium',
};
handleEffort(domEvent) {
  this.state.effort = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[{ value: 'low', label: 'Low', icon: 'wifi-level-2', iconBase: '', color: 'var(--text-main)', description: 'Light reasoning: the fastest, cheapest turns. Suits simple, well-scoped steps.' }, { value: 'medium', label: 'Medium', icon: 'wifi-level-3', iconBase: '', color: 'oklch(0.80 0.24 145)', description: 'Balanced reasoning for everyday work.' }, { value: 'high', label: 'High', icon: 'wifi-level-4', iconBase: '', color: 'oklch(0.76 0.19 55)', description: 'Deeper reasoning for multi-step or tricky work. Slower, and spends more tokens.' }, { value: 'xhigh', label: 'Extra high', icon: 'radio', iconBase: '', color: 'oklch(0.64 0.26 27)', description: 'Extended reasoning for hard problems: more thinking before each action.' }, { value: 'max', label: 'Max', icon: 'flame', iconBase: '', color: 'oklch(0.70 0.21 252)', description: 'The deepest reasoning the model offers. The slowest and most expensive level.' }]`,
			description: `The stops, lowest first. The default rows are what effortLevels() returns for low through max. A page that passes tokens calls effortLevels() first: the slider reads rows, and a string is dropped.`,
			fields: [
				{
					name: `value`,
					type: `string|number`,
					optional: true,
					description: `The stop's value. A number is kept as its digits. A row with no value uses id. A string token is this value, and the ladder fills the rest.`,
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
					description: `The words on the stop. Empty uses the ladder's label, then the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name. Empty uses the ladder's glyph.`,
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
			default: `'medium'`,
			description: `The picked level's value. A value the levels lack lands on the nearest rank. An unknown token lands on the first level.`,
		},
		{
			name: `colorShift`,
			type: `boolean`,
			default: `true`,
			description: `The fill, the thumb and the icon take the level's colour.`,
		},
		{
			name: `showIcon`,
			type: `boolean`,
			default: `true`,
			description: `The picked level's glyph before the track.`,
		},
		{
			name: `showValue`,
			type: `boolean`,
			default: `true`,
			description: `The picked level's label after the track.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `'Effort'`,
			description: `Accessible name of the thumb.`,
		},
		{
			name: `feature`,
			type: `string`,
			default: `'ai-effort-slider'`,
			description: `Event prefix. The events are ai-effort-slider:input and ai-effort-slider:change.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `xs, sm or md. xs names the level in a tooltip while showLabel is auto. Any other word is drawn at the md size.`,
			values: [
				`xs`,
				`sm`,
				`md`,
			],
		},
		{
			name: `showLabels`,
			type: `boolean`,
			default: `false`,
			description: `Every level's label under the track, or under the stem in unibody. Inherited from ui-step-slider.`,
		},
		{
			name: `shape`,
			type: `string`,
			default: `'track'`,
			description: `track is a thin track beside the icon. unibody is the level's glyph on a disc in a round pod, the track a stem grown out of it. knob carries the glyph in the thumb from level to level. Any other word is track.`,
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
			description: `unibody and knob: shade is a dark see-through disc under a white glyph, the level's colour darkened through it; solid is a surface disc; none sets the glyph on the level's colour. The disc keeps the glyph one colour at every level. Any other word is none.`,
			values: [
				`shade`,
				`solid`,
				`none`,
			],
		},
		{
			name: `showLabel`,
			type: `string`,
			default: `'auto'`,
			description: `auto, always, off or tooltip. size xs with auto resolves to tooltip. Any other word leaves the bubble hidden.`,
			values: [
				`auto`,
				`always`,
				`off`,
				`tooltip`,
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. The form publishes the picked level's value.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The thumb ignores input.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-effort-slider:input`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `ai-effort-slider:change`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `The ladder`,
			body: `efforts.js is the one ladder, lowest first. ui-ai-worker reads it too. Case, spaces, hyphens and underscores do not matter, so Extra high, med and i0-ultra match. The slider's default stops are low through max. effortLevels(EFFORT_KEYS) is the whole ladder. minimal to high are ui-icon level names: each draws its part of the wifi over the whole wifi, faint, wherever the name is shown, so the slider, ui-ai-prompt's effort trigger and its menu rows show one wifi filling up.

| Key | Label | Icon |
| --- | --- | --- |
| none | None | wifi-off |
| minimal | Minimal | wifi-level-1 |
| low | Low | wifi-level-2 |
| medium | Medium | wifi-level-3 |
| high | High | wifi-level-4 |
| xhigh | Extra high | radio |
| max | Max | flame |
| ultra | Ultra | rocket |
| ultra-code | Ultra code | code-xml |
| i0Ultra | i0 Ultra | crown |`,
		},
		{
			title: `A model's levels`,
			body: `Pass effortLevels(entries) as items. A string token takes the ladder's label, icon, colour and description, and keeps the host's own word as the value. An object row is { value, label?, icon?, iconBase?, color?, description? } and overrides any field it sets. iconBase is a faint base for the row's own icon (ui-icon base); the ladder's level names bring their own. Each call returns new objects. A frozen row breaks the state proxy, so the ladder constants are not themselves the stops.`,
		},
		{
			title: `Out of range`,
			body: `A value the levels lack lands on the nearest rank. The same value wins, then the same ladder key, then the closest rank, and a tie goes to the higher level. An unknown token has no rank, so it lands on the first level. The landing writes value and fires no event.`,
		},
		{
			title: `Custom rows`,
			body: `A model's own names go on the object row. effortLevel({ value: 'low', label: 'Quick' }) keeps the ladder's glyph, colour and description and uses Quick as the label. Omit a field to keep the ladder's.`,
		},
		{
			title: `Mini`,
			body: `size xs is the mini slider. While showLabel is auto the level's name is a top-layer tooltip, and the bubble is not drawn.`,
		},
		{
			title: `Unibody`,
			body: `shape unibody is ui-step-slider's one body: the level's glyph on a disc in a round pod, ringed by the level's colour, with the track a stem grown out of it. iconDisc shade, the default, is a dark see-through disc with a white glyph, the level's colour darkened through it; solid is a surface disc; none sets the glyph on the level's colour. The disc keeps the glyph one colour as the colour shifts from level to level. showLabels names the levels under the stem.`,
		},
		{
			title: `Knob`,
			body: `shape knob puts the level's glyph in the thumb: a knob of the level's colour with the glyph on its disc. It carries the glyph from level to level, stretching toward the next and gathering back into a circle there. iconDisc picks its disc as in unibody.`,
		},
		{
			title: `Exports`,
			body: `index.js re-exports the ladder. EFFORT_KEYS is every key, lowest first. EFFORT_ICONS maps a key to its glyph. DEFAULT_EFFORTS is low, medium, high, xhigh and max. effortKey(value) is the ladder key, or '' when the ladder does not know the token. effortRank(value) is the rank, 0 for none, or -1 when the key is unknown. effortLevel(entry) is one fresh row { value, label, icon, iconBase, color, description }, or null when the entry names no value. iconBase is the entry's own, '' when it names none. effortLevels(entries) is those rows; an entry with no value is dropped, and the default entries are DEFAULT_EFFORTS. nearestEffort(value, levels) is an index into levels, or -1 when no level can stand in.`,
		},
		{
			title: `Subclassing`,
			body: `fallbackStop(value, stops) returns the index from nearestEffort. When that is -1 it returns the first stop, as ui-step-slider does.`,
		},
	],
	related: [
		`ui-step-slider`,
		`ui-ai-prompt`,
		`ui-ai-worker`,
		`ui-ai-model-select`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `bb3d0e109c11ba24665e1d62d4bb1e5dc2acdaecf727a04e926bf7ba01511cf5`,
			'index.js': `beeb6f63cf643dedc070a5a0fc1a57075524d2aa552b3dafeb5bc86f912350b7`,
			'manifest.js': `747b37313f17966d0166e14aa38e3e975aeed073aa6570ba54a7e1216bd09e33`,
		},
	},
};
export default manifest;
