/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `component-builder`,
	tag: `ui-component-builder`,
	className: `UIComponentBuilder`,
	dirName: `component-builder`,
	version: `3.6.0`,
	description: `A builder for any component on a demo page, driven by drop-downs, with one demo area and one code area that shows the HTML and the JS. With no controls it reads the component's manifest: each attribute row that names a key of the component's state becomes a control, a drop-down for a row with values, a switch for a boolean, a text field for a string and a number stepper for a number. A row typed number|null or string|number gets a text field that writes the number its words read as, null for an empty field, or the words, each where the type takes it. A stage shows the sample in its container on a plain, pattern or photo ground. A drop-down writes the value at its place, so a number stays a number and true stays a boolean. Each record in controls draws one labelled control, grouped by group. An off rule of when and reason disables a control, shows the reason, and makes it write its resting value. states lets one control write several keys. container true outlines the sample's container while that control is on. The code names only the keys that differ from the component's defaults, as .state bindings in the HTML and as the constructor state in the JS. The pencil emits component-builder:edit with the HTML, and a camera menu saves or copies a picture of the stage or of the component alone. A script or an agent can read and set every option, and take the code, through methods. A component that shows nothing until it opens marks the row that opens it with trigger true: an attribute row, whose key the stage writes true, or a method row, which it calls. The stage then draws an Open button. A component filed under overlays that has an open row and marks none, or a component with no controls, leaves the builder hidden. A part filed under overlays with no open row, such as a palette's row, shows as drawn. A list row with no sample starts empty.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-component-builder
  .state.tag=\${this.state.tag}
  .state.sample=\${this.state.sample}
  .state.controls=\${this.state.controls}
  .state.picked=\${this.state.picked}
  @component-builder:edit=\${this.handleBuilderEdit}></ui-component-builder>`,
			js: `// detail.data carries { code }. With no controls the builder reads
// them from the manifest of the component named by tag.
static state = {
  tag: 'ui-button',
  sample: {
    text: 'Save',
  },
  picked: {
    tone: 'primary',
  },
  controls: [
    {
      key: 'variant',
      label: 'Variant',
      group: 'Look',
      values: [
        'solid',
        'outline',
        'ghost',
        'link',
      ],
    },
    {
      key: 'tone',
      label: 'Tone',
      group: 'Look',
      values: [
        'neutral',
        'primary',
      ],
    },
    {
      key: 'blur',
      label: 'Blur',
      group: 'Effects',
      values: [
        false,
        true,
        6,
        12,
      ],
    },
  ],
};
handleBuilderEdit(domEvent) {
  this.state.liveCode = domEvent.detail?.data?.code ?? '';
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `'Builder'`,
			description: `The panel heading.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `The panel description under the heading. Empty shows none.`,
		},
		{
			name: `tag`,
			type: `string`,
			default: `''`,
			description: `The tag of the component the builder builds. Its class must be defined before the sample's defaults can be read.`,
		},
		{
			name: `sample`,
			type: `Record<string, unknown>`,
			default: `{}`,
			description: `The state the sample starts from, passed on to the component named by tag. A control with no picked value rests on this, then on that component's default.`,
		},
		{
			name: `controls`,
			type: `array`,
			default: `[]`,
			description: `One record per control, in order. select is a drop-down, text a field, number a stepper and switch a switch. A record with no control, or another one, is a select. Empty reads the controls from the manifest of the component named by tag.`,
			fields: [
				{
					name: `key`,
					type: `string`,
					description: `The state key this control writes, unless states writes several.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the control. Empty uses the key.`,
				},
				{
					name: `group`,
					type: `string`,
					optional: true,
					description: `The group this control sits in. Controls keep the order their groups first appear.`,
				},
				{
					name: `control`,
					type: `string`,
					optional: true,
					description: `select, text, number or switch. Empty is select.`,
					values: [
						`select`,
						`text`,
						`number`,
						`switch`,
					],
				},
				{
					name: `values`,
					type: `Array<string|number|boolean|null>`,
					optional: true,
					description: `The values a drop-down lists, in order. A pick writes the value itself, so 6 stays a number and true a boolean. A drop-down whose resting value is not listed leads with it.`,
				},
				{
					name: `blank`,
					type: `string`,
					optional: true,
					description: `The word a drop-down shows for the empty value. Empty shows none.`,
				},
				{
					name: `states`,
					type: `Record<string, Record<string, unknown>>`,
					optional: true,
					description: `Maps one of the control's values to the keys that value writes. Every other key any value writes goes back to the component's default.`,
				},
				{
					name: `placeholder`,
					type: `string`,
					optional: true,
					description: `The placeholder on a text control.`,
				},
				{
					name: `accepts`,
					type: `string[]`,
					optional: true,
					description: `A text control's members when its row's type joins a number or text with null: string, number and null. Words that read as a number write the number, an empty field null, and other words the words, each where a member takes it. Empty writes the words.`,
				},
				{
					name: `hint`,
					type: `string`,
					optional: true,
					description: `The note under the control while it is on.`,
				},
				{
					name: `min`,
					type: `number`,
					optional: true,
					description: `The low end of a number stepper. Empty has none.`,
				},
				{
					name: `max`,
					type: `number`,
					optional: true,
					description: `The high end of a number stepper. Empty has none.`,
				},
				{
					name: `step`,
					type: `number`,
					optional: true,
					description: `The step of a number stepper. Empty is 1.`,
				},
				{
					name: `container`,
					type: `boolean`,
					optional: true,
					description: `True outlines the sample's container while this control's value is true.`,
				},
				{
					name: `off`,
					type: `array`,
					optional: true,
					description: `Rules of when and reason. While every key of when holds one of its values, or none of them under not, the control is off, shows the reason, and writes its resting value.`,
				},
			],
		},
		{
			name: `picked`,
			type: `Record<string, unknown>`,
			default: `{}`,
			description: `The value of each control, by its key. A missing key rests on the sample, then on the component's default. An off control writes its resting value instead.`,
		},
		{
			name: `ground`,
			type: `string`,
			default: `'plain'`,
			values: [
				`plain`,
				`pattern`,
				`photo`,
			],
			description: `The stage's ground: plain, pattern or photo.`,
		},
		{
			name: `laneSize`,
			type: `string`,
			default: `''`,
			description: `The width the sample's lane takes when the stage has room, as a CSS length. Empty is 18rem, a page column. A sample laid out across a page, such as a composer, takes a wider lane.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The words the builder paints, key by key over its defaults: backdrop, plain, pattern, photo, container, edit, open, picture, saveStage, copyStage, saveSample, copySample, copied, copyFailed and pictureFailed. A new object replaces the last whole, so pass every key you set.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--component-builder-stage-size`,
			default: `15rem`,
			description: `The least height of the stage. A fixed sample, such as a docked rail, fills the stage and adds no height of its own, so its page sets a taller one on ui-demo-page.`,
		},
	],
	events: [
		{
			name: `component-builder:edit`,
			data: {
				code: `string`,
			},
		},
	],
	methods: [
		{
			name: `options`,
			returns: `Array<object>`,
			description: `Every option the builder shows, in order, as it holds now: { key, label, group, control, values, accepts, value, off, reason, hint, min, max, step }.`,
		},
		{
			name: `pick`,
			params: [
				{
					name: `key`,
					type: `string`,
					description: `The option's key, from options().`,
				},
				{
					name: `value`,
					type: `unknown`,
					description: `The value.`,
				},
			],
			returns: `object`,
			description: `Set one option the way its control does: a select takes a value it lists, a text field a string, or the number or null its accepts list names, a stepper a number inside its bounds and a switch a boolean. The answer is { ok: true, key, value, off, reason }, where value is what the option holds once the rules settle, so an option another one turns off keeps its resting value and says why. An unknown key or a value the control could not hand over answers { ok: false, key, error, message }.`,
		},
		{
			name: `reset`,
			description: `Clear every pick, so each option goes back to its resting value.`,
		},
		{
			name: `code`,
			params: [
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `html (the default) or js.`,
				},
			],
			returns: `string`,
			description: `The sample as code from the picks as they are now, so a pick made a moment ago is already in it. Empty before the component is defined.`,
		},
		{
			name: `savePicture`,
			params: [
				{
					name: `subject`,
					type: `string`,
					description: `stage, the stage on its ground, or sample, the component alone on clear with room round it.`,
				},
			],
			returns: `Promise<object>`,
			description: `Save a picture of the stage or of the component alone as a PNG file named for the tag. The stage picture waits for the ground to finish its cross-fade. A failure shows a toast and answers { ok: false, error, message }.`,
		},
		{
			name: `copyPicture`,
			params: [
				{
					name: `subject`,
					type: `string`,
					description: `stage or sample.`,
				},
			],
			returns: `Promise<boolean>`,
			description: `Copy a picture of the stage or of the component alone to the clipboard. The clipboard write starts in the press, before the picture is drawn, so call it from one; a script or an agent takes the picture instead. A toast reports the copy or its failure.`,
		},
	],
	sections: [
		{
			title: `Options from a script`,
			body: `options() lists the options and pick(key, value) sets one through the same path as its control, so a script and a press never disagree. reset() clears the picks and code('html' or 'js') reads the sample as code. static aiTools lists builderOptions, builderPick, builderReset, builderCode and builderPicture, so an agent drives the builder without the debug tools. Each tool calls the method of the same name, and builderPicture answers with the picture as a data URL, since an agent has no press to copy with.`,
		},
		{
			title: `Pictures`,
			body: `The camera menu in the strip saves or copies the stage on its ground, or the component alone on clear with 16px of room. A save writes <tag>-stage.png or <tag>.png. A toast reports a copy and a failed save or copy. The words of the menu and of the toasts are words.`,
		},
		{
			title: `Demo page`,
			body: `A component page shows its own builder in the lead slot unless the page sets showBuilder false. This component's own page sets it false and shows the builder on its own.`,
		},
	],
	related: [`ui-demo-page`, `ui-demo-section`],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `efee33a6b1118f02a371fb956c67596dfb37d5d0075dfd292e5ee2b40197334c`,
			'index.css': `747c0dfb516e7da93ea480c2ee1957dba42f0585ec437d3ed13c99243784b8c0`,
			'index.js': `346d8fe8342092ee324fecc8e12f5afaa4bfeb2dd75d19774a5adeea4bf20c4d`,
			'manifest.js': `6f2a17eb24ec7f5df05890c2eee95e546fcc94fcff29425afbb34f5cde16c178`,
		},
	},
};
export default manifest;
