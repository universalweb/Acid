/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-message-actions`,
	tag: `ui-ai-message-actions`,
	className: `UIAiMessageActions`,
	dirName: `ai-message-actions`,
	version: `1.2.2`,
	description: `A toolbar for one message. Each action is an icon button. Copy takes the message text at the click. Every action emits ai-message-actions:action. remember and restore are opt-in.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-message-actions
  .state.messageId=\${'m1'}
  .state.content=\${'The quote is ready.'}
  @ai-message-actions:action=\${this.handleAction}></ui-ai-message-actions>`,
			js: `// ai-message-actions:action detail.data is action, messageId.
static state = {
  picked: '',
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.action;
}`,
		},
		{
			title: `Remember`,
			html: `<ui-ai-message-actions
  .state.messageId=\${'m4'}
  .state.actions=\${this.state.tools}
  @ai-message-actions:action=\${this.handleAction}></ui-ai-message-actions>`,
			js: `// ai-message-actions:action detail.data is action, messageId.
static state = {
  picked: '',
  tools: [
    {
      id: 'remember',
    },
    {
      id: 'restore',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.action;
}`,
		},
	],
	attributes: [
		{
			name: `messageId`,
			type: `string`,
			default: `''`,
			description: `Rides on ai-message-actions:action.`,
		},
		{
			name: `content`,
			type: `string`,
			default: `''`,
			description: `The message text. Only the copy action reads it, at the click.`,
		},
		{
			name: `actions`,
			type: `array`,
			default: `[{ id: 'copy' }, { id: 'regenerate' }, { id: 'edit' }, { id: 'delete' }]`,
			description: `Rows { id, icon?, label? }. The default ids are copy, regenerate, edit, and delete. A known id supplies its icon and label. A host icon or label wins.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The action. copy, regenerate, edit, delete, remember, and restore supply a glyph and words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph. Empty uses the known face for the id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name. Empty uses the known face for the id.`,
				},
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables every action. A press does not emit.`,
		},
		{
			name: `rows`,
			type: `array`,
			default: `[]`,
			derived: true,
			description: `One row per action, with its face and the disabled flag. Written from actions. A page does not bind it.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The action id.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph the row paints.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name and the tooltip.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					description: `The control cannot be pressed. Copied from the block's disabled flag.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-message-actions:action`,
			data: {
				action: `string`,
				messageId: `string`,
			},
		},
	],
	sections: [
		{
			title: `Remember and restore`,
			body: `remember and restore are opt-in action ids. They render with their label and emit ai-message-actions:action { action, messageId }. The payload is the same event as every other id. The host handles the action.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `70c1d473b69abcf9b644922e2f89d2cb939222d3a0e411f4ef4bb4a5ff57833c`,
			'index.css': `59060a05fce44698346d902df4ccfac1b5b8eaa93ed79fda67f3b50ed2f254a2`,
			'index.js': `a1184a48d8427f89e10ed13d61a0f1d123cd160e51e103810106549c0e30db7d`,
			'manifest.js': `55a40c1e230cd85fdf00320a1202e63eb34ed81143eccbe2247ad2805994d8c8`,
		},
	},
};
export default manifest;
