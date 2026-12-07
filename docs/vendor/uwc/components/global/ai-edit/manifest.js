/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-edit`,
	tag: `ui-ai-edit`,
	className: `UIAiEdit`,
	dirName: `ai-edit`,
	version: `1.1.0`,
	description: `One file review on ui-ai-approval. Shows a unified diff. Accept and Reject use that gate's lock and outcome, and review false leaves them out. Open is an icon button at the end of the path line and stays after a decision. The path is cut at its start. The host applies the patch.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ai-edit .state.path=\${'src/app.js'} .state.action=\${'edited'} .state.patch=\${'@@ -1 +1 @@\\n-old\\n+new'}></ui-ai-edit>`,
			js: `  import { UIAiEdit } from './index.js';
  const host = new UIAiEdit({ path: 'src/app.js', action: 'edited', patch: '' });
  document.body.append(host);`,
		},
		{
			title: `Change already made`,
			html: `  <ui-ai-edit .state.path=\${'src/legacy/route.js'} .state.action=\${'deleted'} .state.review=\${false} .state.removed=\${2} .state.patch=\${'@@ -1,2 +0,0 @@\\n-export const route = 1;\\n-export default route;'}></ui-ai-edit>`,
			js: `  import { UIAiEdit } from './index.js';
  const host = new UIAiEdit({ path: 'src/legacy/route.js', action: 'deleted', review: false, removed: 2, patch: '' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `path`,
			type: `string`,
			default: `''`,
			description: `File path, cut at its start when the line is short of room, with the whole path on hover. Open emits it and does not open the file.`,
			sample: `src/app.js`,
		},
		{
			name: `action`,
			type: `string`,
			default: `'edited'`,
			description: `The word in the head, such as created, edited, deleted, or renamed. Any word is shown.`,
		},
		{
			name: `patch`,
			type: `string`,
			default: `''`,
			description: `Unified diff text. Empty shows No diff.`,
			sample: `--- a/src/app.js
+++ b/src/app.js
@@ -1,3 +1,3 @@
-const ready = false;
+const ready = true;
 export const name = 'uwc';
`,
		},
		{
			name: `added`,
			type: `number`,
			default: `null`,
			description: `Added-line count. Null hides that side.`,
			sample: 1,
		},
		{
			name: `removed`,
			type: `number`,
			default: `null`,
			description: `Removed-line count. Null hides that side.`,
			sample: 1,
		},
		{
			name: `lines`,
			type: `array`,
			default: `[]`,
			derived: true,
			description: `Written from patch: one { id, text, change } per line. change is add, remove, hunk, meta, or context. A page does not bind it.`,
		},
		{
			name: `showSession`,
			type: `boolean`,
			default: `false`,
			description: `false hides Allow for session. A decided gate hides it either way.`,
		},
		{
			name: `approveText`,
			type: `string`,
			default: `'Accept'`,
			description: `Label of the accept button.`,
		},
		{
			name: `approveValue`,
			type: `string`,
			default: `'accepted'`,
			description: `decided value written by the accept button, and the decision field of ai-edit:accept.`,
		},
		{
			name: `decided`,
			type: `string`,
			default: `''`,
			description: `Empty waits. accepted, approved, rejected, and session are the outcomes the gate paints. The accept button writes accepted. Any other word locks the gate.`,
			values: [
				``,
				`accepted`,
				`approved`,
				`rejected`,
				`session`,
			],
		},
		{
			name: `review`,
			type: `boolean`,
			default: `true`,
			description: `false leaves out Accept and Reject: a change already made, or one with nothing to decide. The diff and Open stay.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-edit:accept`,
			data: {
				path: `string`,
				action: `string`,
			},
		},
		{
			name: `ai-edit:reject`,
			data: {
				path: `string`,
				action: `string`,
			},
		},
		{
			name: `ai-edit:open`,
			data: {
				path: `string`,
				action: `string`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Session kind edit forwards this state verbatim through ui-ai-session-entry. The working set stays ui-file-edits. Open is an icon button at the end of the path line, as on a ui-file-edits row, so it stays after a decision. The action row holds Accept and Reject: it hides once decided, and always while review is false. emitDecision sends ai-edit:accept or ai-edit:reject instead of the approval event.`,
		},
	],
	related: [`ui-ai-approval`],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `13f9519f090af6a58cd1d733e0e6b252967a3c43770006c95621821eadcd7851`,
			'index.css': `3c6f43cf93ef9cc8afba0c64e35748c1428233a4e7576421f802402e86bcbee5`,
			'index.js': `931a01db6d00feb2b778d76348cfbc37fb01449f254161ca8d21716251e21214`,
			'manifest.js': `cd08640c272af46ef5452ce3fe62b8921b01b6cf4681302befe70abdc3c5d4a7`,
		},
	},
};
export default manifest;
