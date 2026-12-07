/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `radio-option`,
	tag: `ui-radio-option`,
	className: `UIRadioOption`,
	dirName: `radio-option`,
	version: `1.1.2`,
	description: `ui-radio-option — one option of a ui-radio-group: a value with a label and an optional description, which can be disabled on its own. The group sets tile and lit through rowState. A tile carries data-glide-hover. A lit tile fills solid.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-radio-group
  .state.legend=\${'Plan'}
  .state.value=\${this.state.plan}
  .state.items=\${this.state.plans}
  @radio-group:change=\${this.handlePlan}></ui-radio-group>`,
			js: `// ui-radio-group draws one ui-radio-option per item. A page does not place the row.
// radio-group:change detail.data is value.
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
			title: `Disabled`,
			html: `<ui-radio-group
  .state.value=\${this.state.plan}
  .state.items=\${this.state.plans}
  @radio-group:change=\${this.handlePlan}></ui-radio-group>`,
			js: `// A disabled item ignores its own press. The group still owns the value.
// radio-group:change detail.data is value.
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
      disabled: true,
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
			name: `value`,
			type: `string`,
			default: `''`,
			sample: `daily`,
			description: `The choice key. The group matches the picked row by this.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			sample: `Daily`,
			description: `The choice words.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A second line. Empty draws none.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `This choice ignores input. The rest of the group stays usable.`,
		},
		{
			name: `tile`,
			type: `boolean`,
			default: `false`,
			description: `Set by the group through rowState. A tile is a metro part and carries data-glide-hover, so the group's glide ring draws the hover.`,
		},
		{
			name: `lit`,
			type: `boolean`,
			default: `false`,
			description: `Set by the group through rowState, true on the checked tile. A lit tile fills solid. Off a tile it paints nothing.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Form`,
			body: `The input ref is input. Its name stays opt, so the outer form does not see it. ui-radio-group owns the submission.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `dc95489f6175efd0b4f6ca79b1f92d2eeece47cf01515895eeb226a73f4ff639`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `52867d8789da440c8a734d70002819de247a564d3edee55eee5560a7eab93cc7`,
			'manifest.js': `88f380eba02f7e04d588d37459c79f826447caace0c8e43c17a01a069eef6110`,
		},
	},
};
export default manifest;
