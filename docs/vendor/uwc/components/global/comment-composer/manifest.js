/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `comment-composer`,
	tag: `ui-comment-composer`,
	className: `UICommentComposer`,
	dirName: `comment-composer`,
	version: `1.1.0`,
	description: `ui-comment-composer — the box a comment is written in: a field that grows with its words, a send button, and Cancel for a reply. ui-comment-section sets one above its thread and ui-comment opens one under the comment being answered.`,
	examples: [
		{
			title: `Composer`,
			html: `  <ui-comment-composer .state.value=\${this.state.draft} .state.name=\${'Ada Lovelace'} .state.avatar=\${'/images/robot-frien.jpg'}
    @comment-composer:input=\${this.handleInput} @comment-composer:submit=\${this.handleSubmit}></ui-comment-composer>`,
			js: `  import { UICommentComposer } from './index.js';
  const composer = new UICommentComposer({ placeholder: 'Reply to Grace', submitText: 'Reply', showCancel: true });
  composer.addEventListener('comment-composer:submit', (domEvent) => {
    console.log(domEvent.detail.data.value);
    composer.state.value = '';
  });
  document.body.append(composer);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The draft. Typing writes it and sends comment-composer:input. The owner empties it once the comment is kept. el.value reads and writes it; a write from code sends no event.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Write a comment'`,
			description: `The hint in the empty field. It also names the field for a screen reader.`,
		},
		{
			name: `submitText`,
			type: `string`,
			default: `'Comment'`,
			description: `The words on the send button.`,
		},
		{
			name: `showCancel`,
			type: `boolean`,
			default: `false`,
			description: `True adds Cancel before the send button, for the box under a comment being answered.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `The writer. A name or an avatar draws their face before the field. With neither there is no face.`,
		},
		{
			name: `avatar`,
			type: `string`,
			default: `''`,
			description: `The writer's picture. Empty shows initials from name.`,
		},
		{
			name: `autoFocus`,
			type: `boolean`,
			default: `false`,
			description: `True puts the caret in the field each time the box is shown, as a reply box wants.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `True stops the field and the send button, while a comment is on its way.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `comment-composer:input`,
		},
		{
			name: `comment-composer:submit`,
		},
		{
			name: `comment-composer:cancel`,
		},
	],
	sections: [
		{
			title: `The box`,
			body: `A ui-textarea one line tall that grows with its words, and a send button that stays off until there is something but spaces to send. The row wraps: in a narrow place the buttons drop under the field, and the face stays beside it. The box takes the width it is given.`,
		},
		{
			title: `Sending`,
			body: `The send button, or Control or Command with Enter, sends comment-composer:submit with { value }: the draft with the space around it removed. Enter alone is a new line. The box changes nothing after it asks: the owner empties value once the comment is kept, so a comment that could not be saved is still there to send again. comment-composer:input carries { value } as it is typed.`,
		},
		{
			title: `Cancel`,
			body: `With showCancel, Cancel sends comment-composer:cancel. Escape does the same only while the field is empty, so a draft is not lost to one key. The owner closes the box.`,
		},
		{
			title: `Notes`,
			body: `REJECTED: ui-ai-prompt (a chat prompt: streaming, stop, models and a toolbar, none of which a comment has); a field and a button written into ui-comment-section and again into ui-comment (one box, used by both); a form element (Enter in a form submits, and a comment's Enter is a new line).`,
		},
	],
	related: [
		`ui-comment-section`,
		`ui-comment`,
		`ui-textarea`,
		`ui-avatar`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f82ccc6ff6569fdd9ce4adfe00589371c384d4125d8314724f2dfcd32f8cfadf`,
			'index.css': `3931284de302b188bc68159e69ed30682d36797c04294b3ad57db6c1de47a6fb`,
			'index.js': `8826b97c28dc845c3a693608803ab3b6cc727c723dee8e8e1a6612be1f2c3bcc`,
			'manifest.js': `d2f90b0ef9f13033bebd505168770d5c01041be86ffb781641d8c0b50503707e`,
		},
	},
};
export default manifest;
