/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `validity-note`,
	tag: `ui-validity-note`,
	className: `UIValidityNote`,
	dirName: `validity-note`,
	version: `1.0.4`,
	description: `A see-through glass note that points at a field and says what it needs. Every form control shows it when a check fails: the first field that fails takes focus and the note, and the edit that fixes the field hides it. show(anchor, message) puts it on any element.`,
	category: `base>forms>composition`,
	tags: [
		`validation`,
		`required`,
		`invalid`,
		`warning`,
		`note`,
		`form`,
	],
	examples: [
		{
			title: `Required fields`,
			html: `<form data-direction="column" data-gap="md" @submit=\${this.handleSubmit}>
  <ui-field .state.label=\${'Email'} .state.required=\${true}>
    <ui-input .state.type=\${'email'} .state.name=\${'email'} .state.required=\${true}></ui-input>
  </ui-field>
  <ui-checkbox .state.name=\${'terms'} .state.required=\${true} .state.label=\${'I accept the terms'}></ui-checkbox>
  <div data-direction="row" data-gap="sm">
    <button type="submit" data-variant="solid" data-tone="primary" data-size="sm">Create account</button>
  </div>
</form>`,
			js: `// submit is the native event. It fires once every field passes.
handleSubmit(domEvent) {
  domEvent.preventDefault();
}`,
		},
		{
			title: `On any element`,
			html: `<div data-direction="row" data-gap="sm" data-align="center">
  <ui-input #handle .state.placeholder=\${'Handle'} .state.value=\${this.state.handle} @input:input=\${this.handleHandle}></ui-input>
  <ui-button .state.text=\${'Claim'} @button:click=\${this.handleClaim}></ui-button>
  <ui-validity-note #note .state.tone=\${'danger'}></ui-validity-note>
</div>`,
			js: `// input:input detail.data is value. button:click detail.data is href.
static state = {
  handle: 'thomas',
};
handleHandle(domEvent) {
  this.state.handle = domEvent.detail.data.value;
  this.refs.note.hide();
}
handleClaim(domEvent) {
  this.refs.note.show(this.refs.handle, 'That handle is taken.');
}`,
		},
	],
	attributes: [
		{
			name: `tone`,
			type: `string`,
			default: `'warning'`,
			description: `warning, danger, or info. Sets the glyph, the rim, and the tint. Any other value reads as warning.`,
			values: [
				`warning`,
				`danger`,
				`info`,
			],
		},
		{
			name: `message`,
			type: `string`,
			default: `''`,
			description: `The sentence. show() writes it: the message it is given, or the anchor's validationMessage.`,
			sample: `That handle is taken.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--validity-note-glass-fill`,
			default: `70%`,
			description: `How much of the glass colour the fill takes. The rest is see-through.`,
		},
	],
	events: [
		{
			name: `validity-note:open`,
			data: {
				value: `string`,
			},
		},
		{
			name: `validity-note:close`,
			data: {
				value: `string`,
			},
		},
	],
	methods: [
		{
			name: `show`,
			params: [
				{
					name: `anchor`,
					type: `Element`,
					description: `The element the note points at.`,
				},
				{
					name: `message`,
					type: `string`,
					optional: true,
					description: `The sentence. When omitted, the field's own validation message.`,
				},
			],
			returns: `void`,
			description: `Point the note at an element. Call it for a check the browser does not make. The note waits until that element is on screen, follows it while it scrolls, and hides when it leaves. With no element, or no sentence, it hides.`,
		},
		{
			name: `hide`,
			returns: `void`,
			description: `Hide the note and stop following its element. Call it when the field becomes valid, or when the check no longer applies.`,
		},
	],
	sections: [
		{
			title: `Form controls`,
			body: `Every FormControl binds one shared note. A failed check (a submit, el.reportValidity(), or form.reportValidity()) cancels the browser's bubble. The first control that fails takes focus and the note, as in the browser's own flow, and the edit that makes it valid hides the note. el.checkValidity() shows nothing. form.checkValidity() fires the same invalid events as a report, so it shows the note too. Until ui-validity-note is defined, and in an app that cannot load it, the browser's bubble stays.

The note points at validityNoteAnchor(): the host, or the face of a checkbox, switch, or toggle. Focus lands on validityAnchor(), the native input inside a wrapper.`,
		},
		{
			title: `Placement`,
			body: `The note wears the shared popover motion (core/dom/popover-motion.css): it rises from its tip on its stretch clocks, at a 0.94 scale, and leaves quicker on --ease-in, held in the top layer through the leave. It opens on :popover-open. The note sits above its anchor and turns below, or to a side, when the viewport has no room. The tip points at the anchor's centre and keeps clear of the note's corners. The note appears once the anchor is on screen, so a field still scrolling into view gets it as it arrives. It follows the anchor through every scroller and a window resize, and it hides when the anchor leaves the screen. Escape hides it.`,
		},
		{
			title: `In a dialog`,
			body: `A form control mounts the shared note into its own shadow root. An open modal dialog makes everything outside it inert, and an inert note is neither announced nor read. A note shown by hand sits in the same tree as its anchor for the same reason. The sentence is an alert, so a screen reader reads it as it appears.`,
		},
		{
			title: `Glass`,
			body: `The fill is the popup glass at --validity-note-glass-fill, with a faint tint of the tone over it, a light rim along the top edge, and the house blur behind it. Colour behind the note shows through as a frosted wash; fine detail such as text blurs away, so the sentence stays readable. The border mixes the tone into the popup border. Under reduced motion the blur goes and the fill closes up to the popup glass. Under reduced transparency the fill is solid.`,
		},
	],
	related: [
		`ui-field`,
		`ui-input`,
		`ui-checkbox`,
		`ui-alert`,
		`ui-tooltip`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c64ce1828d926a2eeec7369cb36e1bf5506fc69e682d63c886b2a3a7eb9e5d8d`,
			'index.css': `7e39d8634d615d0917aebb8fff6148525c2821788398bd160062fee39ac61c47`,
			'index.js': `cb6d04f80ef911b2d90c140688c3da8c054584cbb38068dbab39f11ee51e34da`,
			'manifest.js': `5123e5751841f3f9ea22fab350b0ad1e63615a80ec8261b242d526c84f3a8ac6`,
		},
	},
};
export default manifest;
