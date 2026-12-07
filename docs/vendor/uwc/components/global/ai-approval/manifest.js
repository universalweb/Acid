/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-approval`,
	tag: `ui-ai-approval`,
	className: `UIAiApproval`,
	dirName: `ai-approval`,
	version: `1.3.3`,
	description: `A gate for a pending tool call. The parent supplies the name, the summary, and the arguments. Approve, Reject, and Allow for session write decided and emit ai-approval:decision. The first decision wins. The card takes the width of what holds it: a flex or grid parent may shrink it, the head wraps the tool name under the title, and the arguments toolbar and the choices wrap in a narrow column.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-approval
  .state.name=\${'sendFunds'}
  .state.summary=\${'Send 100 VIAT'}
  .state.callId=\${'call-1'}
  .state.args=\${this.state.callArgs}
  .state.decided=\${this.state.decision}
  @ai-approval:decision=\${this.handleDecision}></ui-ai-approval>`,
			js: `// ai-approval:decision detail.data is decision, name, callId.
// The gate writes decided. The handler writes the parent's key.
static state = {
  decision: '',
  callArgs: {
    to: 'ada',
  },
};
handleDecision(domEvent) {
  this.state.decision = domEvent.detail.data.decision;
}`,
		},
		{
			title: `Settled`,
			html: `<ui-ai-approval
  .state.name=\${'sendFunds'}
  .state.summary=\${'Send 100 VIAT'}
  .state.decided=\${'approved'}></ui-ai-approval>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `The tool name, shown beside the heading.`,
			sample: `sendFunds`,
		},
		{
			name: `callId`,
			type: `string`,
			default: `''`,
			description: `The call id. It rides on ai-approval:decision.`,
			sample: `c1`,
		},
		{
			name: `summary`,
			type: `string`,
			default: `''`,
			description: `One line under the heading. Empty hides the line.`,
			sample: `Send 100 VIAT to bob.viat`,
		},
		{
			name: `args`,
			type: `Record<string, unknown>`,
			default: `null`,
			description: `The call arguments, free JSON. null hides the inspector. An object is passed on unchanged to the ui-json-inspector shown there.`,
			sample: {
				to: `bob.viat`,
				amount: `100`,
				symbol: `VIAT`,
			},
		},
		{
			name: `decided`,
			type: `string`,
			default: `''`,
			description: `Empty waits. approved, rejected, and session are the outcomes. The first decision wins. Any other word locks the gate: the line says Rejected and the tone is success, unless the word equals rejectValue, which is danger.`,
			values: [
				``,
				`approved`,
				`rejected`,
				`session`,
			],
		},
		{
			name: `showSession`,
			type: `boolean`,
			default: `true`,
			description: `false hides Allow for session. A decided gate hides it either way.`,
		},
		{
			name: `approveText`,
			type: `string`,
			default: `'Approve'`,
			description: `Label of the approve button.`,
		},
		{
			name: `rejectText`,
			type: `string`,
			default: `'Reject'`,
			description: `Label of the reject button.`,
		},
		{
			name: `sessionText`,
			type: `string`,
			default: `'Allow for session'`,
			description: `Label of the session button.`,
		},
		{
			name: `approveValue`,
			type: `string`,
			default: `'approved'`,
			description: `decided value written by the approve button, and the decision field of the event.`,
		},
		{
			name: `rejectValue`,
			type: `string`,
			default: `'rejected'`,
			description: `decided value written by the reject button, and the decision field of the event.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-approval:decision`,
			data: {
				decision: `string`,
				name: `string`,
				callId: `string`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `On a decision it locks the buttons, paints the outcome, and emits ai-approval:decision { decision, name, callId }. decision is approved, rejected, or session. The first decision wins. Drive with name, callId, summary, and args. The actions are ui-button at size sm: Approve solid success, Allow for session outline success, Reject ghost danger. The gate paints in one tone, through data-tone and the core --tone-fill: warning while it waits, danger once rejected, success once approved or allowed for the session. The edge, the wash, the mark and the outcome line follow it.`,
		},
		{
			title: `Gate hooks`,
			body: `A subclass overrides gateActions, gateOutcome, gateExtra, emitDecision, and hideActionRow. gateActions is the button row. gateOutcome is the settled line. gateExtra is extra buttons in that row. emitDecision sends the event. hideActionRow hides the row once decided. The template binds those methods bare, so the instance override wins.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6e23c32c0c528b57dd623fc36b4c08be77ae73d069c05d9ae44caf896ff306f7`,
			'index.css': `d0894792c1df4faf05caa8c13f9264584dcc1e121958987fe69f2d9cf1b6eb51`,
			'index.js': `fc99ecfd054502b4eed812a0e1244d2244e06ca8bcfef77aecc1e93f37e96c14`,
			'manifest.js': `760a23a85c0de1b9a80f98ada380d3eb5471cc6660bac261a7a7b1c39784bae1`,
		},
	},
};
export default manifest;
