/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-worker`,
	tag: `ui-ai-worker`,
	className: `UIAiWorker`,
	dirName: `ai-worker`,
	version: `3.16.3`,
	description: `One AI worker as a card that opens in place. A strip on top has the status cell, then open session, pin and lock. The body has the face and heading, a short hash that reads smaller and duller than the caption, the runtime row (the provider logo or name, the running model, an effort gauge and a cost icon), the live activity or the last error with the time of the last event under it, the context bar, the counters, any internal subagents, and the record tags as small chips. The project line (the repository and the branch) follows the body. The footer strip starts with the device the worker runs on, its type icon and its name cut with an ellipsis, and ends with a toolbar that halts a running turn or deletes the worker. With no device and neither action, the strip is left out and the project line stays under the body. A row with nothing to show is not rendered. A press on the card morphs it open onto the full breakdown, a window the user moves by its head and resizes from its edges. Every part can be hidden through show. The card paints state and never calls the worker service.`,
	examples: [
		{
			title: `Working`,
			html: `  <ui-ai-worker .state.id=\${'nx-1dd30c61'} .state.agent=\${'coder'} .state.provider=\${'claude'} .state.model=\${'sonnet'} .state.effort=\${'high'} .state.phase=\${'working'} .state.activity=\${'Editing index.js'} .state.contextTokens=\${182000} .state.contextWindow=\${500000} .state.costUsd=\${0.42}></ui-ai-worker>`,
			js: `  import { UIAiWorker } from './index.js';
  const host = new UIAiWorker({ id: 'nx-1dd30c61', agent: 'coder', phase: 'working' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `Worker id. The payload of every event, and the seed of the ui-agent-icon face. Blank renders nothing.`,
			sample: `nx-1dd30c61`,
		},
		{
			name: `hash`,
			type: `string`,
			default: `''`,
			description: `A short content hash under the heading. It is smaller than the caption and duller than muted text. Blank hides it. The expanded runtime lists it as Hash.`,
			sample: `c4e1a9`,
		},
		{
			name: `sessionId`,
			type: `string`,
			default: `''`,
			description: `The provider's own session id, the one its CLI resumes. The expanded runtime lists it as Provider session, right under Worker, in monospace with a copy button. Blank hides it.`,
		},
		{
			name: `tags`,
			type: `array`,
			default: `[]`,
			description: `On the card, small chips just above the project line. On the expanded surface, the same labels on their own line under the head. Each string is a ui-chip, the record card's chip row. A press on a chip does not open the card. Empty hides them.`,
			sample: [`coder`, `uwc`],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name that pins the face. Empty lets the id pick the glyph.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Session title. Blank falls back to the agent, then to the id. It also names the expanded dialog.`,
			sample: `Index pass`,
		},
		{
			name: `agent`,
			type: `string`,
			default: `''`,
			description: `Agent class, such as coder or advisor. A caption under the heading, hidden when the heading already reads it.`,
			sample: `coder`,
		},
		{
			name: `provider`,
			type: `string`,
			default: `''`,
			description: `The recorded provider token (claude, grok, lmstudio). A provider with a brand icon shows its logo (claude, openai, gemini, grok, lmstudio, mistral, ollama…); any other shows its name as a small text chip. The tooltip names it either way.`,
			sample: `claude`,
		},
		{
			name: `providerIcon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name for the provider. It wins over the brand lookup, for a provider with no brand icon or a host's own mark.`,
		},
		{
			name: `model`,
			type: `string`,
			default: `''`,
			description: `The requested model: an alias such as latest or sonnet, or a resolved id. Shown as text until contextModel is set.`,
			sample: `sonnet`,
		},
		{
			name: `contextModel`,
			type: `string`,
			default: `''`,
			description: `The model the provider reports running, such as grok-4.7 for latest. Shown in place of model. The tooltip names it in full, then the requested alias when the two differ.`,
		},
		{
			name: `effort`,
			type: `string`,
			default: `''`,
			description: `Reasoning effort, a token on the ladder in ai-effort-slider/efforts.js: none, minimal, low, medium, high, xhigh, max, ultra, ultra-code or i0Ultra. Case, spaces, hyphens and underscores do not matter, so Extra high and i0-ultra match. The needle sits at the low position for none and minimal, then sweeps to the right through to i0Ultra. The arc colour is that level's ladder colour, written inline as --effort-arc. An unknown token keeps an upright, muted needle and its own words. Blank hides the gauge.`,
			sample: `high`,
		},
		{
			name: `effortDescriptions`,
			type: `object`,
			default: `{}`,
			description: `Host words for a level, keyed by its ladder key (or the raw token of an unknown level). They replace the built-in description in the gauge tooltip.`,
		},
		{
			name: `phase`,
			type: `string`,
			default: `''`,
			description: `working, waiting, stalled, awaiting-mail, idle, dead, or unreachable. Sets the status cell (glyph, words, tone), the face status, and the top edge. The face rings in the status tone (ui-agent-icon tintBorder); its glyph stays ink. Any other value is a neutral cell with its own words and a question-mark icon.`,
			sample: `working`,
		},
		{
			name: `activity`,
			type: `string`,
			default: `''`,
			description: `What the in-flight turn is doing, shown on the card while the phase is working, waiting, or stalled. It paints as a ui-icon-tag in the phase tone: a glyph for the kind of work in a slant-cut cap, then the words, cut to one line with the full text as the words' tooltip. The glyph comes from the first word that names a kind of work: the agent's tool names (Edit, Bash, Grep, WebFetch…) or the verbs a host writes (editing a pencil, reading an open book, searching a magnifier, running a terminal, testing a flask, waiting an hourglass, exploring a telescope…). No such word shows the activity glyph. That word is the cap's tooltip (Working when none is found). When the activity starts with it and the next word is a target, a path or URL, a file name, or a shell program (Editing docs/menu/index.js, Running pnpm test), or a colon ends it (Bash: ls -la), the tag shows the target alone; a path or URL on its own cuts at its start, so its file name stays in view. A sentence (Searching for anchorRect, Reading the session log) keeps every word.`,
			sample: `Editing index.js`,
		},
		{
			name: `activityIcon`,
			type: `string`,
			default: `''`,
			description: `A Lucide name for the activity's cap. Empty reads the kind of work off the activity. A pinned glyph with no work word in the activity has no cap tooltip.`,
		},
		{
			name: `activityHold`,
			type: `number | boolean`,
			default: `0`,
			description: `Press and hold on the activity's cap (ui-icon-tag hold): milliseconds, or true for a second. It applies only while the activity names a target; a full hold emits ai-worker:activity-action with that target, and the host decides what it does (open the file, show the command). 0 keeps the cap passive.`,
		},
		{
			name: `changedFiles`,
			type: `Array<object>`,
			default: `[]`,
			description: `The files the session changed, as ui-file-edits items ({ path, action, added, removed }). The expanded surface lists them, open, where the activity no longer repeats. The list keeps ui-file-edits' own bound (18rem): a longer one scrolls under its summary, so a session that changed many files does not push the rest of the surface down. A press on a row copies its path, the new one for a rename or a move. Empty hides the list.`,
			sample: [
				{
					path: `docs/components/global/nav-section/index.js`,
					action: `edited`,
					added: 18,
					removed: 4,
				},
				{
					path: `docs/components/global/nav-section/index.css`,
					action: `edited`,
					added: 6,
					removed: 1,
				},
			],
		},
		{
			name: `lastError`,
			type: `string`,
			default: `''`,
			description: `A danger line in the activity's shape: a ui-icon-tag with an alert glyph, in the danger tone. When set, it takes the activity line's place.`,
		},
		{
			name: `contextPct`,
			type: `number|null`,
			default: `null`,
			description: `0..1. null derives the fill from contextTokens / contextWindow, and hides the bar when neither is known.`,
			sample: 0.36,
		},
		{
			name: `contextTokens`,
			type: `number|null`,
			default: `null`,
			description: `Tokens in the window: the caption's used figure and the Occupancy row. contextWindow is the window, Window row and the meter maximum.`,
			sample: 182000,
		},
		{
			name: `contextSource`,
			type: `string`,
			default: `''`,
			description: `Where the occupancy reading came from (restored, live, est), the note on the Occupancy row. windowSource is the note on the Window row. est reads as ~, the estimate mark.`,
		},
		{
			name: `contextBreakdown`,
			type: `array`,
			default: `[]`,
			description: `Parts of the window, { id, label, tokens, note, icon, tone }, such as the system prompt, messages, tool definitions and reasoning. Each is a table row and a meter segment. The card adds only Free (the window less the occupancy).`,
			sample: [
				{
					id: `system`,
					label: `System`,
					tokens: 12000,
				},
				{
					id: `messages`,
					label: `Messages`,
					tokens: 140000,
				},
				{
					id: `tools`,
					label: `Tools`,
					tokens: 30000,
				},
			],
		},
		{
			name: `costUsd`,
			type: `number|null`,
			default: `null`,
			description: `The session cost in US dollars. null with no costBreakdown hides the cost icon; 0 shows.`,
			sample: 0.42,
		},
		{
			name: `costSource`,
			type: `string`,
			default: `''`,
			description: `stated when the provider reported the cost; anything else reads as an estimate. The tooltip says Cost or Estimated cost.`,
		},
		{
			name: `costBreakdown`,
			type: `array`,
			default: `[]`,
			description: `Parts of the cost, { id, label, amount, note, icon, tone }, the rows of the cost table in the popover and the expanded surface.`,
			sample: [
				{
					id: `input`,
					label: `Input`,
					amount: 0.18,
				},
				{
					id: `output`,
					label: `Output`,
					amount: 0.24,
				},
			],
		},
		{
			name: `turns`,
			type: `number|null`,
			default: `null`,
			description: `A counter. turns, toolCalls, filesTouched, failures, pendingMail, queueDepth, and busyMs share the rule: null hides it, 0 shows. busyMs reads as a duration; the rest are compact numbers on the card and exact in the expanded surface.`,
			sample: 14,
		},
		{
			name: `lastEventAt`,
			type: `number`,
			default: `0`,
			description: `Epoch milliseconds. The stamp is a ui-time-ago that reads "Last event", then how long ago, keeps its words current, and shows the exact time as its tooltip. It sits under the activity or the error. 0 hides it.`,
		},
		{
			name: `cwd`,
			type: `string`,
			default: `''`,
			description: `The working directory. With gitRoot, gitRemote, gitBranch and gitHead it fills the project tooltip and the expanded Project section. The project name is the last segment of gitRoot, else of cwd; gitBranch follows it on the line.`,
			sample: `docs/components/global`,
		},
		{
			name: `subagents`,
			type: `array`,
			default: `[]`,
			description: `Provider-internal subagents, { toolCallId, label, title }. Each one is a small ui-agent-icon seeded by its toolCallId. Empty hides the row.`,
			sample: [
				{
					toolCallId: `call-explore`,
					label: `Explore`,
					title: `Find the nav strip`,
				},
				{
					toolCallId: `call-edit`,
					label: `Edit`,
					title: `Patch the manifest`,
				},
			],
		},
		{
			name: `pinned`,
			type: `boolean`,
			default: `false`,
			description: `The pin toggle in the status strip is pressed and shows a pin; false shows a crossed-out pin. The host owns it: a press emits ai-worker:pin with the next value.`,
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `The lock in the status strip is closed, pressed and glowing in the warning colour; false shows an open lock. The host owns it: a press emits ai-worker:lock with the next value.`,
		},
		{
			name: `device`,
			type: `object`,
			default: `null`,
			description: `The machine the worker runs on. The footer starts with its type icon and its name, cut with an ellipsis. Hovering shows the full name, the type and the operating system. Null leaves the area out.`,
			sample: {
				kind: `laptop`,
				name: `studio`,
				os: `macOS`,
			},
			fields: [
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `The device type: smartphone, laptop, desktop, server, router and the rest icon/devices.js names. Any other word draws the generic glyph.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `The device's own name, such as its host name.`,
				},
				{
					name: `os`,
					type: `string`,
					optional: true,
					description: `The operating system, such as macOS, Windows or Linux.`,
				},
			],
		},
		{
			name: `words`,
			type: `object`,
			default: `AI_WORKER_WORDS`,
			description: `The words the card paints that are not the record's own text, merged over the defaults: open (the open control's tooltip, Open session), stamp-prefix (what comes before the last event's age, Last event), and the footer device area's names for each device type (type-laptop, type-unknown…) and each operating system (os-macos, os-unknown…). A new object replaces the last whole, so pass every key you set.`,
		},
		{
			name: `show`,
			type: `object`,
			default: `{}`,
			description: `Parts to hide: status, open, pin, lock, hash, tags, provider, model, effort, cost, context, stats, subagents, project, branch, stamp, device, halt and delete. A key set to false hides that part; any other value shows it.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The card does not open, no event fires, and the controls are disabled.`,
		},
		{
			name: `frame`,
			type: `boolean`,
			default: `true`,
			description: `From ui-ai-record-card. False draws no frame of its own (no fill, border or corners) for a host that frames the card, such as a Metro tile; the host carries data-frameless. The edge, the strips and the body stay.`,
		},
		{
			name: `maximizable`,
			type: `boolean`,
			default: `false`,
			description: `From ui-expandable-card: the head's maximize, just inside its close, lays the open card over the viewport and back. maximized is the state; a press emits ai-worker:maximize.`,
		},
		{
			name: `movable`,
			type: `boolean`,
			default: `true`,
			description: `From ui-expandable-card: the open card is a window the user drags by its head, or moves with the arrow keys from the head's Move window handle. false keeps it over the card. A landed close puts it back over the card.`,
		},
		{
			name: `resizable`,
			type: `boolean`,
			default: `true`,
			description: `From ui-expandable-card: the user resizes the open card from its edges and corners, or with the arrow keys from its bottom-right grip. The grips are built with the detail and released with it. false keeps the size of its content.`,
		},
		{
			name: `tabStop`,
			type: `boolean`,
			default: `true`,
			description: `False takes every control on the closed card out of the Tab order (tab index -1) and leaves them to the pointer: open, pin, lock, the title, the cost and context triggers, the activity cap and the toolbar. The open card is a dialog and keeps its own.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--ai-worker-edge-size`,
			default: `2px`,
			description: `Thickness of the phase edge. The edge reads it as --surface-edge-size.`,
		},
	],
	events: [
		{
			name: `ai-worker:maximize`,
			data: {
				maximized: `boolean`,
			},
		},
		{
			name: `ai-worker:open`,
			data: {
				id: `string`,
			},
		},
		{
			name: `ai-worker:pin`,
			data: {
				id: `string`,
				pinned: `boolean`,
			},
		},
		{
			name: `ai-worker:lock`,
			data: {
				id: `string`,
				locked: `boolean`,
			},
		},
		{
			name: `ai-worker:cancel`,
			data: {
				id: `string`,
			},
		},
		{
			name: `ai-worker:dispose`,
			data: {
				id: `string`,
			},
		},
		{
			name: `ai-worker:activity-action`,
			data: {
				id: `string`,
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `Device area`,
			body: `The toolbar's footer starts with the device the worker runs on, from state.device { kind, name, os }: the device type's icon, then its name, cut with an ellipsis when it is long. Hovering the area shows the full name, the type and the operating system. The type is also read out for screen readers. With no device, or with show.device false, the area is not rendered. The names of the types and systems are words, so a host replaces any of them through words. A subclass changes what the card paints through the hooks it overrides: faceIcon, subtitleText, openLabel, stampPrefix, runtimeFold, bodyIdentity, deviceKind, deviceHidden, toolbarHidden and eventPrefix (the prefix of the card's own events). ui-hardware-panel is such a subclass.`,
		},
		{
			title: `Built on open`,
			body: `Everything inside the expanded surface (the status head, the identity, the changed files, the tables and the lists) is built when the card opens and released once it has closed, so a closed worker keeps only its face in the DOM. On the demo page 24 closed workers went from 16,441 elements to 9,057. The open waits for that content to mount before the surface is shown: about 70 ms for the first card opened on a page, about 15 ms after that. state.open is true at once. A host or a test that reads a part of the surface opens the card first: await card.runOpen(). The cost popover and the context panel on the face are lazy: each table is built on that surface's first open and kept after it closes.`,
		},
		{
			title: `Layout`,
			body: `A ui-surface-edge in the phase tone runs along the top, 2px unless --ai-worker-edge-size says otherwise. Under it the status strip (ui-region-bar) is one compact control tall: the status is a filled ui-status-cell that takes the strip's full height, its separator after it, and open session, pin and lock sit at the end. The edge lies over the strip's top, so the strip's top padding is its own (none) plus the edge's height, and the content is centred below the edge. The body follows the spacing standard: the identity, the runtime row, the activity or the error with the time of the last event under it, the context bar, the counters, the subagents and the tags, which sit on the bottom of the body with the free room above them. The project line (folder and branch, muted) follows the body on its text edge, and the toolbar (ui-toolbar) runs along the bottom when halt or delete shows. When neither shows, the toolbar is left out of the tree and the project line stays under the body. A row with nothing to show is not rendered, so it spends no padding, and a body with nothing after it ends on the surface padding. Both strips are a shade apart from the body and run edge to edge.`,
		},
		{
			title: `Status`,
			body: `Each phase has a glyph in the status cell: working a spinning loader, waiting a ui-hourglass whose sand runs onto a pile, stalled an octagon alert that pulses, awaiting-mail a mail, idle a moon, dead a skull, unreachable a crossed-out signal. The expanded head repeats the same cell, spinning loader and hourglass included. Reduced motion stops the motion. The cell's tooltip says what the phase means.`,
		},
		{
			title: `Effort`,
			body: `The gauge is two stacked ui-icon paths, the arc and the needle. The needle sweeps from the low position to far right (i0Ultra). none and minimal share that low position. The arc colour is the level's colour from the effort ladder in ai-effort-slider/efforts.js, written inline as --effort-arc, so a sheet rule keyed on data-effort does not set it. i0Ultra keeps a white needle and a soft glow on its strokes that moves through pink, yellow, green and blue, the cycle the animated AI icon runs; under reduced motion the glow holds its first colour. The tooltip is rich: the level as its title and what it does underneath. none and minimal through max say what the level does. ultra, ultra-code and i0Ultra say where they sit until a host passes effortDescriptions.`,
		},
		{
			title: `Cost`,
			body: `The cost icon is ui-popover's icon-only trigger. Its tooltip is the total alone (Estimated cost $0.42, or Cost $0.42 when stated). A press opens the breakdown. The table is built on that first open and kept: a ui-table whose title area holds the total and its source, with a row per costBreakdown part. The popover has no title row of its own, since the icon that opened it already says cost; the trigger words, Cost breakdown, name it. Each part's icon sits in the same cell as its label, and a Note column shows only when a part has a note. In the expanded surface the title area holds the Cost title with its source under it as a subtitle, and the total at the end.`,
		},
		{
			title: `Context`,
			body: `The context bar is a ui-progress-bar with ramp heat, so it warms past half full and turns red near the top, and valueTooltip, so the exact percent is its tooltip. The caption shows used / window. The bar is the plain trigger of a ui-floating-panel. The table is built on that first open and kept: a ui-table of occupancy, window, each part, and free, whose title area holds used / window and a ui-meter-group bar of the contextBreakdown parts (no legend: the rows below are the legend). Each row's icon sits in the same cell as its label, and a Note column shows only when a row has a note. In the expanded surface the table's title area holds the Context title, used / window and the bar.`,
		},
		{
			title: `Actions`,
			body: `A press anywhere on the card, other than its controls, opens the expanded surface. Its head is the window's own bar (ui-window-title-bar), with no heading: the status cell is the bar's start cell, from the start edge and clipped by its corner, then open session, the maximize when maximizable is on, and close, which is always last; under it, with room between sections, come the face and heading, the error when there is one, the changed files (ui-file-edits, open, scrolling by itself past 18rem) in place of the activity, the runtime, the context and cost tables, the exact counts under Stats, the project and the subagents. With activityHold, the activity's cap is a press-and-hold button: holding it emits ai-worker:activity-action { id, value } with the target, and never opens the card. Section titles are in the accent colour. Open session on the strip and in the head emits ai-worker:open. The heading is the keyboard target, and its tooltip shows all of it. Every other line the card cuts carries its full text as a tooltip too: the agent, the model, the activity, the error and the branch, and each value in the expanded lists (ui-detail-list). The branch tooltip shows the branch name as written (tooltipVerbatim). Open, pin, lock, the cost popover, the context panel and the toolbar keep their presses. Halt (ai-worker:cancel) shows only while the phase is working, waiting, or stalled; Delete (ai-worker:dispose) always shows. Both turn the danger colour on hover. A disabled card emits nothing.`,
		},
		{
			title: `On a Metro tile`,
			body: `UIAiWorker declares its tile as static metroTile: large, the room of four medium agent squares, with sizes wide and large, pressable false, bleed, and contentState { frame: false }. A ui-metro item that names it as content gets that tile with no other field, the item's own fields win over each, and the tile is the one frame. The face is then a group: Enter or Space selects the tile, F2 or Tab steps into the card, and Escape steps back. The class also declares tabStop, which the tile hands the card: only the card on the tile that holds the hub's Tab stop keeps its controls in the Tab order, so Tab walks that face and its card, then leaves the hub. The card cannot size the tile, so it folds to the tile's box through container queries on metro-tile. Under 27rem tall the body's gaps step down, under 21rem the tags and the counters go, and under 17rem the runtime and the project line go. The body keeps its one column on every tile, a wide one included, so nothing moves beside the face. A tile wider than 3:2 puts the context's label, bar and amount on one line. Under 14rem a wide tile tightens its gaps and shows one line of what the turn is doing: the activity or the error, else when the worker last moved. Under 11rem its face steps down to the small size with only the title, without the role and the hash, and under 10rem it keeps the face and the context. The status strip, the face and the toolbar always stay. Pin and lock still ask the page, which writes the new value into the item's contentState as a new object.`,
		},
		{
			title: `Data`,
			body: `A host builds one worker from a worker list row and its agent session record: subagentId is id, role is agent, kind is provider, model is model, activity.phase is phase, activity.current.text is activity, context.pct, tokens, and window are the bar, context.model is contextModel, pendingInboxCount is pendingMail, internalSubagents is subagents, and the session record adds heading, effort, cwd, gitRoot, gitRemote, gitBranch, gitHead, busyMs, toolCalls, filesTouched, and failures (tool failures plus errors). The current provider session adds costUsd and costSource, its context source and window source, and a context estimate's parts as contextBreakdown.`,
		},
	],
	related: [
		`ui-ai-effort-slider`,
		`ui-ai-worker-list`,
		`ui-metro`,
		`ui-metro-tile`,
		`ui-ai-record-card`,
		`ui-agent-icon`,
		`ui-progress-bar`,
		`ui-popover`,
		`ui-floating-panel`,
		`ui-meter-group`,
		`ui-toolbar`,
		`ui-region-bar`,
		`ui-status-cell`,
		`ui-hourglass`,
		`ui-table`,
		`ui-surface-edge`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `232232c9c6657333709df6a8e3ee0d3636a94c3a197311044d0acaa3c1ac806d`,
			'index.css': `634beefa6a4685763f0f6817c130f4af3c1f3dac21e8efb188b8aa5e37b21320`,
			'index.js': `691152854c655da4de279fb8540df6d76513c9e031e6ca7cd03ea2a0188e335e`,
			'manifest.js': `dbd91cbf44b15402c92ee22d80c39856dba270d04179682fb88eb585b18ca587`,
		},
	},
};
export default manifest;
