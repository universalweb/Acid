/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `toggle-group`,
	tag: `ui-toggle-group`,
	className: `UIToggleGroup`,
	dirName: `toggle-group`,
	version: `2.0.8`,
	description: `ui-toggle-group — a segmented single/multi selector (1H · 24H · 7D …). Binds \`items\` straight off state via \`list()\` — items pass through as-is; each <ui-toggle-option> owns its render from its own fields + defaults. The select-all rail is named selectAllText (default All) and the clear rail clearText (default Clear).`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-toggle-group
  .state.value=\${this.state.mode}
  .state.items=\${this.state.modes}
  @toggle-group:change=\${this.handleMode}></ui-toggle-group>`,
			js: `// toggle-group:change detail.data is value, values, source.
// Each item is one ui-toggle-option. The group draws the rows.
static state = {
  mode: 'on',
  modes: [
    {
      value: 'off',
      label: 'Off',
    },
    {
      value: 'on',
      label: 'On',
    },
  ],
};
handleMode(domEvent) {
  this.state.mode = domEvent.detail.data.value;
}`,
		},
		{
			title: `Several`,
			html: `<ui-toggle-group
  .state.multiple=\${true}
  .state.values=\${this.state.picked}
  .state.items=\${this.state.modes}
  @toggle-group:change=\${this.handleModes}></ui-toggle-group>`,
			js: `// toggle-group:change detail.data is value, values, source.
static state = {
  picked: [
    'on',
  ],
  modes: [
    {
      value: 'off',
      label: 'Off',
    },
    {
      value: 'on',
      label: 'On',
    },
  ],
};
handleModes(domEvent) {
  this.state.picked = domEvent.detail.data.values;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Choices: { value, label?, disabled? }. The group draws one ui-toggle-option per item and stamps active.`,
			sample: [
				{
					value: `off`,
					label: `Off`,
				},
				{
					value: `on`,
					label: `On`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The choice identity. The group keys the option by it.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the option.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `True blocks this choice, even when the group is enabled.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked choice when multiple is off.`,
		},
		{
			name: `values`,
			type: `Array<string>`,
			default: `[]`,
			description: `The picked choices when multiple is on.`,
		},
		{
			name: `multiple`,
			type: `boolean`,
			default: `false`,
			description: `Off is one choice. On toggles each choice.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `selectAll`,
			type: `boolean`,
			default: `false`,
			description: `A leading control that picks every choice. Multiple only.`,
		},
		{
			name: `selectAllIcon`,
			type: `object`,
			default: `{ name: 'list-checks', size: 'sm' }`,
			description: `Glyph on the select-all control.`,
			fields: [
				{
					name: `name`,
					type: `string`,
					description: `The ui-icon name. Empty keeps list-checks.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `The icon size. Empty keeps sm.`,
					values: [
						`xs`,
						`sm`,
						`md`,
						`lg`,
						`xl`,
					],
				},
			],
		},
		{
			name: `selectAllText`,
			type: `string`,
			default: `'All'`,
			description: `Accessible name of the select-all rail. The button shows an icon.`,
		},
		{
			name: `clearText`,
			type: `string`,
			default: `'Clear'`,
			description: `Accessible name of the clear rail. The button shows an icon.`,
		},
		{
			name: `clearable`,
			type: `boolean`,
			default: `false`,
			description: `A trailing control that clears the set. Multiple only.`,
		},
		{
			name: `clearIcon`,
			type: `object`,
			default: `{ name: 'filter-x', size: 'sm' }`,
			description: `Glyph on the clear control.`,
			fields: [
				{
					name: `name`,
					type: `string`,
					description: `The ui-icon name. Empty keeps filter-x.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `The icon size. Empty keeps sm.`,
					values: [
						`xs`,
						`sm`,
						`md`,
						`lg`,
						`xl`,
					],
				},
			],
		},
		{
			name: `overflow`,
			type: `string`,
			default: `'auto'`,
			description: `auto or scroll keeps the choices on one scrolling row. wrap lets them wrap. Any other word is auto.`,
			values: [
				`auto`,
				`scroll`,
				`wrap`,
			],
		},
		{
			name: `indicatorMotion`,
			type: `string`,
			default: `'stretch'`,
			description: `How the single-choice pill moves between options. stretch moves its two edges apart: the edge it travels toward leads, the other catches up and settles, the way the pinch switch's thumb moves. slide moves it as one box. Any other word is stretch.`,
			values: [`stretch`, `slide`],
		},
		{
			name: `surface`,
			type: `string`,
			default: `'glass'`,
			description: `The rail's fill. glass lets the page show through, blurred. solid is the panel colour all the way, so the words read over a picture or a tinted page. Any other word is glass.`,
			values: [`glass`, `solid`],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. One choice publishes value. Several publish one entry per picked value.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty choice.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables every option and both rails, and dims the pill. An item's own disabled still applies while the group is enabled.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes written onto the role=group element. aria.label names the group.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The group name. It writes aria-label on the group.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `toggle-group:change`,
			data: {
				value: `string|null`,
				values: `array`,
				source: `string`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl. Single publishes value. Multiple publishes one FormData entry per values entry under the name. Nothing selected submits nothing, and required then sets valueMissing. disabled, or a disabled fieldset, disables every option and both rails and dims the pill. An item's own disabled still applies while the group is enabled.`,
		},
		{
			title: `Indicator motion`,
			body: `A single group's pill follows the selected option through MovingIndicator. stretch, the default, places it by both edges, each on a stretch token clock: the edge it travels toward leads, the other starts late, catches up and lands a touch past its mark. slide moves the pill as one box. A multiple group has no pill. Every move time is a duration token, so under reduced motion the pill lands at once.`,
		},
		{
			title: `A shaped strip`,
			body: `The strip has no pinch or round shape. A shaped strip, if one is added, grows each lobe past its option by the ring and leaves a real neck between options, a gap, never a dent at a shared edge. It keeps every lobe on its option's centre and sizes its masked layer from the strip's padding box, never its scroll size, which counts the layer itself. It draws the thumb as a crisp fill with no blur of its own, and offers round only to icon options. The waist stays thin, about a quarter of the lobe. The thumb sits inside its lobe, with a ring of track round it.`,
		},
		{
			title: `Notes`,
			body: `The parent owns selection only: it stamps \`item.active\` at EVENT/observe time (never a per-render loop) and the deep flag write flows to the child through the list binding. Sizing is group config → CSS custom properties on the container (no per-item copies). Single mode tracks \`value\`; multi mode tracks \`values[]\`. Multi-only rails (plain <button>, never list rows / never options): selectAll — pinned leading toggle. First click writes every option value into values[]; second click (already all-selected) writes []. clearable — pinned trailing control. Always writes []. overflow is a CSS mode written once to data-overflow: auto | scroll | wrap. auto/scroll — middle strip is the only scroller (rails stay pinned). wrap — options wrap; no inline scroll. Emits toggle-group:change { value, values, source }. source is 'option' | 'select-all' | 'clear'. Rails send value: null (never '').`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `40c5122789eb5675402b7653e90065cf29736757232a8e95bbe0f7c9b8633435`,
			'index.css': `c27dc5374d31df1fe6f297bc124cf0445cd0e204e49266e5e7bf7d487c222aaf`,
			'index.js': `1570ed1c991b2728329fd27747734533484becd06289c5b4fa36299f428a3994`,
			'manifest.js': `bc439aade6d6289e372a11192628f7a0c10f90567467498eecc61be49113525d`,
		},
	},
};
export default manifest;
