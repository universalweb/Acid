/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `radio-group`,
	tag: `ui-radio-group`,
	className: `UIRadioGroup`,
	dirName: `radio-group`,
	version: `1.2.7`,
	description: `ui-radio-group — A set of radio buttons for picking one option. It is a managed wrapper over native radio inputs. The whole point vs ui-toggle-group (a segmented JS selector) is that this leans on the platform: native single-select grouping + arrow-key roving + a11y come free, scoped inside this one shadow root, so a constant \`name\` is safe. layout tile floats each option as a metro part in a grid that reflows, with a 16rem minimum column. The checked tile fills with --metro-hue and draws in --metro-ink. One glide ring follows the pointer and the keys, and a press scales it with the tile.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-radio-group
  .state.name=\${'plan'}
  .state.legend=\${'Plan'}
  .state.value=\${this.state.plan}
  .state.items=\${this.state.plans}
  @radio-group:change=\${this.handlePlan}></ui-radio-group>`,
			js: `// radio-group:change detail.data is value.
// Each item is one ui-radio-option. The group draws the rows.
static state = {
  plan: 'pro',
  plans: [
    {
      value: 'free',
      label: 'Free',
    },
    {
      value: 'pro',
      label: 'Pro',
      description: 'For a team',
    },
  ],
};
handlePlan(domEvent) {
  this.state.plan = domEvent.detail.data.value;
}`,
		},
		{
			title: `Horizontal`,
			html: `<ui-radio-group
  .state.orientation=\${'horizontal'}
  .state.value=\${this.state.plan}
  .state.items=\${this.state.plans}
  @radio-group:change=\${this.handlePlan}></ui-radio-group>`,
			js: `// radio-group:change detail.data is value.
static state = {
  plan: 'free',
  plans: [
    {
      value: 'free',
      label: 'Free',
    },
    {
      value: 'pro',
      label: 'Pro',
    },
  ],
};
handlePlan(domEvent) {
  this.state.plan = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Choices. Each is { value, label, description?, disabled? }. The group draws one ui-radio-option per item.`,
			sample: [
				{
					value: `free`,
					label: `Free`,
					description: `For getting started`,
				},
				{
					value: `pro`,
					label: `Pro`,
					description: `Everything in Free, plus priority sync`,
				},
				{
					value: `ent`,
					label: `Enterprise`,
					disabled: true,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `Choice value.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The choice.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A line under the label.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The choice cannot be picked.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked choice. A change writes it and emits radio-group:change.`,
			sample: `pro`,
		},
		{
			name: `legend`,
			type: `string`,
			default: `''`,
			description: `Text above the choices. Empty draws none.`,
			sample: `Plan`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'vertical'`,
			description: `vertical stacks the choices. horizontal puts them on one row. Anything else is vertical. layout tile ignores it and uses the grid.`,
			values: [`vertical`, `horizontal`],
		},
		{
			name: `layout`,
			type: `string`,
			default: `''`,
			description: `Empty is the list. tile floats each option as a metro part in a grid that reflows, with a 16rem minimum column. Anything else is the list. The checked tile fills with --metro-hue and draws in --metro-ink. One glide ring follows the pointer and the keys, and a press scales the ring with the tile.`,
			values: [``, `tile`],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Every choice ignores input.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Anything else is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'info'`,
			description: `Color of the picked control. These set the fill. Anything else leaves the info fill.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `mark`,
			type: `string`,
			default: `'ring'`,
			description: `ring is the hollow circle and its dot. solid fills the whole circle. Any other value is ring.`,
			values: [`ring`, `solid`],
		},
		{
			name: `motion`,
			type: `string`,
			default: `'settle'`,
			description: `settle springs the dot in place. fly carries one filled thumb to the option you pick and lands it on that circle, the size of the ring's own dot. pop shrinks the disc where it is, then springs it open on the new option. Any other value is settle.`,
			values: [
				`settle`,
				`fly`,
				`pop`,
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. The radios inside the group already share one name.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty choice.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--radio-size`,
			default: `1.25rem`,
			description: `Box of the round control. sm is 1.1rem. lg is 1.55rem. layout tile sets 1.5rem.`,
		},
		{
			name: `--metro-hue`,
			default: `var(--chart-series-1)`,
			description: `Fill of the checked tile. The owner sets it. Unset, the tile reads the first chart series.`,
		},
		{
			name: `--metro-ink`,
			default: `oklch(0.2 0.02 250)`,
			description: `Ink drawn on the checked tile, including the mark.`,
		},
		{
			name: `--radio-hit`,
			default: `var(--hit-minimum, max(2.75rem, 44px))`,
			description: `Minimum box of each choice, independent of the control size.`,
		},
	],
	events: [
		{
			name: `radio-group:change`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl. A pick writes state.value, and a named group publishes that string. Nothing picked submits nothing, and required then sets valueMissing. The anchor is the checked radio, or the first. Each option input name stays opt inside this shadow.`,
		},
		{
			title: `Tile`,
			body: `layout tile puts each option in a grid (data-grid, minimum column 16rem). The option is a metro part. The checked tile carries data-lit solid, fills with --metro-hue and draws in --metro-ink. One glide ring follows the pointer and the keys. A press scales the ring with the tile. The list layout hides the ring.`,
		},
		{
			title: `Motion`,
			body: `Picking an option animates both radios. The new ring takes the tone and its dot springs past full size and settles. The old dot sinks and fades. A press dips the ring. mark solid fills the circle instead of drawing a dot. motion fly carries one thumb between the circles. motion pop shrinks the disc, then expands it on the option you picked. After the reader's first pick the host carries data-interacted, and each pick from then on sends a ring of the tone out from the control. An option checked when the page loads stays still. Reduced motion shows the states without movement.`,
		},
		{
			title: `Notes`,
			body: `Rows are ui-radio-option children (light DOM, so every native input stays in THIS shadow root and groups by \`name\`). Selection is CONTROLLED but render-light: \`value\` is NOT a render dependency, so user clicks don't rebuild the inputs (no focus loss). A programmatic \`.value\` change is reconciled imperatively via \`syncChecked\`; only an \`items\` change re-renders the list.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a2507bd92975cd333b0f2487a503dc47dac72366930d7fbf85185d8947c1b25d`,
			'index.css': `1f00aa743963c59674f2eb53cbc9b670f4d8bcbbf52195f23fe1dad54667251b`,
			'index.js': `f180b6dd8cf85483857a724b60490966dd4239e62b616bc68d8548ab1cabb147`,
			'manifest.js': `48f7fef65d21919bb277c5a36af7010a6299f2f1a38090ca65cec165420ca1c0`,
		},
	},
};
export default manifest;
