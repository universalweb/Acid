/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `cycle-button`,
	tag: `ui-cycle-button`,
	className: `UICycleButton`,
	dirName: `cycle-button`,
	version: `2.1.1`,
	description: `A button that steps to its next state each time it is pressed, showing that state's words and icon. The states are an ordered states[] list. The face is a ui-button whose words and icon are the current state. Not a checkbox and not a picker — visible choosers are ui-tabs. hoverVariant is wash, iris or spotlight, forwarded to the face ui-button.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-cycle-button
  .state.states=\${this.state.states}
  .state.value=\${this.state.value}
  @cycle-button:change=\${this.handleStatus}></ui-cycle-button>`,
			js: `// cycle-button:change detail.data is value, index.
static state = {
  value: 'draft',
  states: [
    {
      value: 'draft',
      label: 'Draft',
    },
    {
      value: 'review',
      label: 'Review',
    },
    {
      value: 'shipped',
      label: 'Shipped',
    },
  ],
};
handleStatus(domEvent) {
  this.state.value = domEvent.detail.data.value;
}`,
		},
		{
			title: `Iris`,
			html: `<div data-direction="row" data-wrap data-gap="sm">
  <ui-cycle-button .state.states=\${this.state.views} .state.value=\${'grid'} .state.variant=\${'outline'} .state.hoverVariant=\${'iris'}></ui-cycle-button>
  <ui-cycle-button .state.states=\${this.state.views} .state.value=\${'grid'} .state.variant=\${'ghost'} .state.hoverVariant=\${'iris'}></ui-cycle-button>
</div>`,
			js: `static state = {
  views: [
    {
      value: 'grid',
      icon: 'layout-grid',
      label: 'Grid',
      tooltip: 'Show as a grid',
    },
    {
      value: 'list',
      icon: 'list',
      label: 'List',
      tooltip: 'Show as a list',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `states`,
			type: `array`,
			default: `[]`,
			description: `Ordered statuses. Each { value, icon, label, tooltip } required; title, description, subtitle optional. Empty renders nothing and stays inert.`,
			sample: [
				{
					value: `draft`,
					icon: `file`,
					label: `Draft`,
					tooltip: `Draft`,
				},
				{
					value: `review`,
					icon: `eye`,
					label: `Review`,
					tooltip: `Review`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The status. The button value matches it.`,
				},
				{
					name: `icon`,
					type: `string`,
					description: `The glyph for this status.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The face words. Empty uses the value.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					description: `The hover text.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `A heading beside the face.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A line under the heading.`,
				},
				{
					name: `subtitle`,
					type: `string`,
					optional: true,
					description: `A smaller line under the description.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: ``,
			description: `Current state's value. Unknown values resolve to index 0. el.value reads the shown state's value and writes this key; a write sends no event.`,
			sample: `draft`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Non-interactive.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `md`,
			description: `Forwarded to the face ui-button. Empty is md. Any other word is set on the face.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `ghost`,
			description: `Forwarded to the face ui-button. Empty is solid on that face. Any other word is set on the face.`,
			values: [
				`solid`,
				`outline`,
				`ghost`,
				`link`,
				`icon`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `neutral`,
			description: `Forwarded to the face ui-button. Empty is neutral. Any other word is set on the face.`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
		},
		{
			name: `hoverVariant`,
			type: `string`,
			default: `'wash'`,
			description: `Forwarded to the face ui-button. Any other word is wash.`,
			values: [
				`wash`,
				`iris`,
				`spotlight`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `cycle-button:change`,
			data: {
				value: `string`,
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `CYCLE vs PICK`,
			body: `A cycle HIDES every state it is not showing. title, description, and subtitle describe ONLY the current state — they are not a chooser. If the caller needs every state visible side by side, that is ui-tabs, not this component. ARIA checkbox is boolean + mixed only, so N named statuses are a button, never a checkbox.`,
		},
		{
			title: `Keyboard`,
			body: `Click, Enter, and Space advance (Enter and Space through the ui-button). ArrowRight and ArrowDown also advance. ArrowLeft and ArrowUp step backward and wrap. Shift+Enter is not bound — arrows are the reverse. A single-state array is a no-op and emits nothing.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c40dc12fd74b45b8dad716ff18c59bee86ad6e5f273ea6800812d75cf4fb42a4`,
			'index.css': `84ceba5b5fee7fd3dbb1d67d46d08bc34cf9007f7e21e768c4df0b5b9de1268c`,
			'index.js': `5a97b1159c49579a141bb22773f902ad0b7c3cb82d3e3ca0c9079b4e340948b9`,
			'manifest.js': `c59997ff7437ed4082808594e15912b5df33b963131b67df0bf5d442c3893706`,
		},
	},
};
export default manifest;
