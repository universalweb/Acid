/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `inplace`,
	tag: `ui-inplace`,
	className: `UIInplace`,
	dirName: `inplace`,
	version: `1.5.4`,
	description: `Display/editor swap. Click or Enter on the display opens the editor (button mode). Plain mode is text-only; the host calls open(). Escape rides the layer stack. Optional save/cancel chrome. The editor opens on state.value: an input, a textarea, an editable div (contenteditable), or a component with state.value. saveOnBlur commits when focus leaves the editor and its actions. Wraps any slotted control, not just inputs. A key a slotted control already handled (its default prevented, such as Enter on a menu row) does not save or cancel, and Enter on a button, link, or menu row slotted beside the field presses that control. inplace:save fires only when the text changed; inplace:close carries saved, true after Save and false after Cancel, so a host that edits more than the text can commit or revert the rest. Closing returns focus to the display when the edit held it and the display can take focus. While actions is on, Save and Cancel are in the DOM only while an edit is open, so an edit that never opens holds neither. With actions off, an open edit builds neither. It hears its form's reset and a disabled fieldset, and it submits nothing. Reset closes an open edit without saving, writes back the value from the first connect, and emits inplace:reset. Disabled by its own flag or by its form, the display does not open. Only the form's flag closes an open edit without saving. The author's flag leaves the open edit and its draft. A label around it names the inplace, so label the editor with for and id, or with aria.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-inplace .state.value=\${'Jane'} .state.actions=\${true}>
    <span slot="display">Jane</span>
    <ui-input></ui-input>
  </ui-inplace>`,
			js: `  import { UIInplace } from './index.js';
  const host = new UIInplace({ value: 'Jane', actions: true });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `When true, the editor is shown.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks opening. A disabled fieldset does the same through formDisabled.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written by the form, not the author: a disabled fieldset, or a disabled attribute on the host. The display does not open while it is set. A page does not bind it.`,
			derived: true,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Display text and save payload. Written into the editor each time it opens, so set it before open() to name what the editor starts on. el.value reads and writes it; a write sends no event.`,
			sample: `Project name`,
		},
		{
			name: `actions`,
			type: `boolean`,
			default: `false`,
			description: `Show save/cancel chrome while editing.`,
		},
		{
			name: `saveOnBlur`,
			type: `boolean`,
			default: `false`,
			description: `Commit when focus leaves the editor and its Save and Cancel. A move to Save or Cancel stays in the edit.`,
		},
		{
			name: `display`,
			type: `string`,
			default: `'button'`,
			description: `button is a clickable display that opens the editor. plain is text only, and the host calls open(). Anything else is button.`,
			values: [`button`, `plain`],
		},
	],
	slots: [
		{
			name: `display`,
			description: `View-mode content. Falls back to value.`,
		},
		{
			name: `default`,
			description: `Editor/content shown while active.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `inplace:open`,
			data: {
				value: `string`,
			},
		},
		{
			name: `inplace:close`,
			data: {
				value: `string`,
				saved: `boolean`,
			},
		},
		{
			name: `inplace:save`,
			data: {
				value: `string`,
			},
		},
		{
			name: `inplace:reset`,
			data: {
				value: `string`,
			},
		},
	],
	methods: [
		{
			name: `focusEditor`,
			description: `Move focus to the editor.`,
		},
		{
			name: `open`,
			description: `Open the editor. A disabled host, or one that is already open, stays as it is.`,
		},
		{
			name: `close`,
			params: [
				{
					name: `shouldSave`,
					type: `boolean`,
					description: `True saves the draft. False restores the value from when the editor opened.`,
				},
			],
			description: `Close the editor. True saves the draft and emits inplace:save when the value changed. False restores the value from when it opened.`,
		},
	],
	sections: [
		{
			title: `Scope`,
			body: `Display and content slots, active, disabled, and the inplace:open, inplace:close, and inplace:save { value } events. Save and cancel are optional buttons, not a slot callback. Content that loads lazily is the caller's job: load it on inplace:open.`,
		},
		{
			title: `Why a wrapper, not a behavior`,
			body: `Behaviors are singleton install/uninstall on an existing node. They cannot own two visual trees, named slots, or save/cancel chrome. A per-input flag would duplicate across ~20 controls and could not wrap images or tables.`,
		},
		{
			title: `Escape and display`,
			body: `While editing, the component registers on the layer stack so Escape cancels the edit, not an enclosing dialog or popover. state.display is 'button' (default) or 'plain'. Plain renders the value as text; the host calls open() to begin editing. Enter commits while editing. In a textarea or contentEditable, Enter inserts a newline and Ctrl/Cmd+Enter commits. Enter on Save or Cancel is that button: the host's listener sees the key with its target retargeted to the host, so the check reads the composed path.`,
		},
		{
			title: `Editors, Save and Cancel`,
			body: `Opening writes state.value into the editor: value on an input or textarea, text on an editable div, state.value on a component editor. A cancelled edit never comes back on the next open. A host whose save can be refused sets state.value before open(), because its bound value never changed and would not re-patch the inplace's copy.

An editable div (contenteditable) saves its rendered text (innerText), so the line breaks it writes survive; it keeps white-space: pre-wrap and takes the host's own field styling.

Save and Cancel keep focus in the editor on mousedown, so a saveOnBlur edit cannot commit before Cancel lands, and their clicks stop at the inplace, so a host that opens the editor on click is not reopened by them. With saveOnBlur, focus moving to Save or Cancel (Tab) stays in the edit; focus anywhere else commits.

Do not hand-roll \`@blur → close(true)\` or editor seeding beside it. A host whose save can be refused sets \`inplace.state.value\` before \`open()\`. \`actions: true\` shows Save (check) and Cancel (x). While actions is on, those buttons are in the DOM only while an edit is open, so an edit that never opens holds neither. With actions off, an open edit builds neither. Enter on a focused Save or Cancel is that button (the check reads \`composedPath()[0]\`), and so is Enter on any button, link or menu row slotted beside the field. A key a slotted control already handled (\`defaultPrevented\`, e.g. Enter on a \`ui-menu\` row) neither saves nor cancels. \`inplace:save\` fires only when the text changed. \`inplace:close { value, saved }\` tells Save from Cancel either way. Anything focusable that belongs to the edit goes INSIDE the inplace (its default slot), or \`saveOnBlur\` commits when focus moves to it. A control there that closes a popover must not drop focus to the body: \`ui-menu\` returns focus to its trigger on Escape and on a pick made from the panel (\`hideToTrigger\`). \`saveOnBlur: true\` commits when focus leaves the editor and its actions; a Tab to Save or Cancel stays in the edit. Every task-board editor (column title, card title, description and tag add, task-edit adds) sets both.`,
		},
		{
			title: `Focus`,
			body: `After Save, Cancel, Enter or Escape, when the edit held focus, focus returns to the display: the display button, or in plain mode a focusable element slotted as the display. A span face is left alone. A close because focus left (saveOnBlur) never pulls it back, and a host that moves focus in its inplace:close handler keeps it.`,
		},
		{
			title: `Mounting`,
			body: `Mount the inplace only while editing when it sits inside a pressable row. Open a freshly mounted one only after \`await editor.lifecycle.whenMounted\`; before that its \`active\` observer is not registered and \`open()\` skips seeding and focus.`,
		},
		{
			title: `Form`,
			body: `The inplace submits nothing. It is form-associated so it hears its form's reset and a disabled fieldset, and it attaches no internals. Its editor sits in the caller's light DOM, so a named input, textarea or ui-input in it is already the form's field and carries the name. While no edit is open, a form's editor holds the saved value. That value is written again on close, on a value write, and at mount, so the form never sends a cancelled draft, and a required editor that was cleared and then cancelled does not block the form. An editor outside a form waits for the next open. Reset closes an open edit without saving, writes back the value from the first connect, and emits inplace:reset with that value, so a page can update its own display. A ui-input editor resets after the inplace, so the closed editor takes the value once the whole form has reset. Disabled by its own flag or by its form, the display button does not open. Only the form's flag closes an open edit without saving, because a disabled fieldset disables the editor too. The author's flag leaves the open edit and its draft. A label around the inplace names the inplace, so label the editor with for and id, or with aria.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `8733b62c68e70e337f8bb7278480847cf443ea56ba863cadc13d690b0e415a22`,
			'index.css': `8965cb6542cb650d684ed0ce838a29340d94a7c861b395bf0b729ab492e42aea`,
			'index.js': `4b1569d5ba9c643db7175182e68790ead7e85658d44fb95f0042617168bb7731`,
			'manifest.js': `ec7a8b31961e9268131bb1e8cb376711585281af80bcd1c65d3233d6c36b338f`,
		},
	},
};
export default manifest;
