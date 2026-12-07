/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-error`,
	tag: `ui-ai-error`,
	className: `UIAiError`,
	dirName: `ai-error`,
	version: `2.0.5`,
	description: `A banner for a failed AI reply: a stream error, a rate limit, a quota or a lost connection, with a Retry action. It is drawn as a ui-alert: the kind sets its tone, glyph and heading, the message is its body and Retry sits in its actions. A message folds it in and an empty one folds it away, and in a column the rows around it close up with the fold. Retry emits ai-error:retry. Dismiss clears the message and emits ai-error:dismiss.`,
	category: `ai>messages>thread`,
	tags: [
		`error`,
		`rate limit`,
		`quota`,
		`offline`,
		`retry`,
		`alert`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-error
  .state.message=\${this.state.notice}
  .state.kind=\${'rate-limit'}
  @ai-error:retry=\${this.handleRetry}
  @ai-error:dismiss=\${this.handleDismiss}></ui-ai-error>`,
			js: `// ai-error:retry detail.data is kind, message.
// ai-error:dismiss detail.data is kind. The banner clears its own message. The handler clears the parent's key.
static state = {
  notice: 'Rate limit',
  tried: false,
};
handleRetry(domEvent) {
  this.state.tried = true;
}
handleDismiss(domEvent) {
  this.state.notice = '';
}`,
		},
		{
			title: `Offline`,
			html: `<ui-ai-error
  .state.message=\${'The link is down'}
  .state.kind=\${'offline'}
  .state.retryable=\${false}></ui-ai-error>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `message`,
			type: `string`,
			default: `''`,
			description: `The line under the heading, the alert's body. A message folds the banner in; empty folds it away.`,
			sample: `Rate limit. Retry in 20s.`,
		},
		{
			name: `kind`,
			type: `string`,
			default: `'error'`,
			description: `error (danger, circle-alert, Error), rate-limit (warning, timer, Rate limited), quota (warning, gauge, Quota exceeded) or offline (neutral, wifi-off, Offline). Empty and any other word are error. The tone also sets the announcement: error, rate-limit and quota are role alert; offline is role status.`,
			values: [
				`error`,
				`rate-limit`,
				`quota`,
				`offline`,
			],
			sample: `rate-limit`,
		},
		{
			name: `retryable`,
			type: `boolean`,
			default: `true`,
			description: `Shows Retry, an outline button in the kind's tone. false leaves it out.`,
		},
		{
			name: `dismissible`,
			type: `boolean`,
			default: `true`,
			description: `Adds the alert's close as the last control. A press folds the banner away, clears message and emits ai-error:dismiss.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-error:retry`,
			data: {
				kind: `string`,
				message: `string`,
			},
		},
		{
			name: `ai-error:dismiss`,
			data: {
				kind: `string`,
			},
		},
	],
	sections: [
		{
			title: `Built on ui-alert`,
			body: `The banner renders one ui-alert, so its frame, tone edge, glyph pod, fold motion and close are the alert's. The kind picks the alert's tone, icon and heading; the message is a span in the alert's body, and Retry is a ui-button in its actions slot. The alert's own alert:dismiss and Retry's button:click stop at the banner, which speaks for them with ai-error:dismiss and ai-error:retry.`,
		},
		{
			title: `In a column`,
			body: `The banner is the box in the page's column, not the alert inside it, so the banner reads its column's gap (applyFoldGap from ui-alert) and hands it down to the alert's fold, taking the same off its own end. A cleared banner then closes up with the rows around it, gap and all, the way a dismissed ui-alert does.`,
		},
	],
	related: [
		`ui-alert`,
		`ui-ai-chat`,
		`ui-button`,
	],
	author: `Universal Web`,
	date: `2026-12-01`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6a3fa87eede25647646f39847d76eade923d5cb1b5d3325235839e0d159476c4`,
			'index.css': `24379010d7fed11ba975c72dffe9696c5fde9fa5ede7c21e41f8d555d6e621fd`,
			'index.js': `42bb3c9e9f1bc64f6ff741d25f6d3af35a7344fe4a0fd8cc32251e99b7be95cd`,
			'manifest.js': `774cf3384a21b3b8d5994a565c1ee1eddd78322dbc089d62c1cd6f5ef5ce51e1`,
		},
	},
};
export default manifest;
