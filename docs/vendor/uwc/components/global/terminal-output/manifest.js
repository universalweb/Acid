/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `terminal-output`,
	tag: `ui-terminal-output`,
	className: `UITerminalOutput`,
	dirName: `terminal-output`,
	version: `1.3.5`,
	description: `Run-in-terminal row: command, streamed plain-text output, and outcome.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-terminal-output .state.command=\${'npm test'} .state.cwd=\${'~/uwc'} .state.status=\${'done'} .state.exitCode=\${0} .state.durationMs=\${840} .state.expanded=\${true}></ui-terminal-output>`,
			js: `  import { UITerminalOutput } from './index.js';
  const host = new UITerminalOutput();
  host.state.command = 'npm test';
  host.state.status = 'running';
  host.appendOutput('ok 1\\n');
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `command`,
			type: `string`,
			default: `''`,
			description: `The shell command. Shown on the summary line and after the $ prompt.`,
			sample: `viat quote --pair VIAT/UDSP`,
		},
		{
			name: `cwd`,
			type: `string`,
			default: `''`,
			description: `Working directory, dimmed on the prompt line. Empty leaves it out.`,
			sample: `~/work/viat`,
		},
		{
			name: `output`,
			type: `string`,
			default: `''`,
			description: `Raw terminal text, ANSI included. The pane and Copy output strip it at display time. Never parsed as HTML.`,
			sample: `resolving pair
route via relay
rate 1.004
`,
		},
		{
			name: `status`,
			type: `string`,
			default: `''`,
			description: `Empty hides the mark. error with an exit code says Failed (exit N). done with an exit code adds exit N to the meta. approval mounts ui-ai-approval and does not decide. Rerun shows for done, error and cancelled. Any other word is capitalized.`,
			values: [
				``,
				`running`,
				`active`,
				`pending`,
				`done`,
				`ok`,
				`error`,
				`approval`,
				`cancelled`,
			],
			sample: `done`,
		},
		{
			name: `exitCode`,
			type: `number|null`,
			default: `null`,
			description: `Error verb is Failed (exit N). Done meta shows exit N.`,
			sample: 0,
		},
		{
			name: `durationMs`,
			type: `number|null`,
			default: `null`,
			description: `Shown in the summary meta when set.`,
			sample: 840,
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `Opens the prompt, output, and approval body.`,
			sample: true,
		},
		{
			name: `callId`,
			type: `string`,
			default: `''`,
			description: `Carried on terminal-output:stop, terminal-output:rerun, and the composed approval.`,
		},
		{
			name: `rerunnable`,
			type: `boolean`,
			default: `true`,
			description: `false leaves Rerun out whatever the status, for a host that cannot run the command again, such as a read-only log.`,
		},
		{
			name: `stoppable`,
			type: `boolean`,
			default: `true`,
			description: `false leaves Stop out while the command runs, for a host that cannot stop it.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--terminal-output-stop-size`,
			default: `1.75rem`,
			description: `Fine-pointer Stop hit size. Applied as --button-hit only under pointer: fine. Coarse pointers keep --hit-minimum.`,
		},
	],
	events: [
		{
			name: `terminal-output:stop`,
			data: {
				callId: `string`,
				command: `string`,
			},
		},
		{
			name: `terminal-output:rerun`,
			data: {
				callId: `string`,
				command: `string`,
			},
		},
	],
	methods: [
		{
			name: `appendOutput`,
			params: [
				{
					name: `chunk`,
					type: `string`,
					description: `The text to add. A value that is not a string, or an empty one, is ignored.`,
				},
			],
			description: `Add text at the end of the output. The view strips colour codes when it draws.`,
		},
	],
	sections: [
		{
			title: `Status colour`,
			body: `The status sets data-tone from the shared status table (ai-tool-call/status.js aiStatusView): running accent, done success, error danger, approval warning, cancelled neutral. The verb and status icon read var(--tone-fill), and running and error tint the border from it. A theme reskins the tones through --cyan and the --color-* tokens.`,
		},
		{
			title: `Streaming`,
			body: `appendOutput(chunk) appends the raw chunk. The pane and Copy output run stripAnsi on the whole buffer, dropping a dangling partial escape at the end so a split sequence does not flash. The pane paints the text as sealed blocks (core/text/textBlocks.js), so a chunk lays out only the open block at the end of a long log. While status is running the pane follows new text once a frame unless the reader has scrolled up. That pin is StickToBottom, the same helper ui-ai-chat uses. Copy command and Copy output are ui-copy-button controls (shared ghost xs button rules) with a toast (Command copied / Output copied). Stop emits terminal-output:stop and leaves status for the host. Rerun is shown only when status is done, error, or cancelled. The click emits terminal-output:rerun { callId, command } and does not run the command.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-02`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a662be0d1929d5fcbdec4e425348624fa4d34828cfcd85573566d472b549813b`,
			'index.css': `5221e0038b6edb3e1a947833c30f927e541c816f9d88acd92b677b084ce104df`,
			'index.js': `6659a1a1fddb042d9165a57e45938158b8c562906e5dfb957511ffaeeeec21df`,
			'manifest.js': `146efc003bfd75a8dd38514fd5ba30349db329e543a5ca185a22f3b7ba074459`,
		},
	},
};
export default manifest;
