/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-prompt`,
	tag: `ui-ai-prompt`,
	className: `UIAiPrompt`,
	dirName: `ai-prompt`,
	version: `5.0.0`,
	description: `Reusable chat composer: one framed field and a send button, a quiet icon button. Enter sends and Shift+Enter adds a line. A submit hands the draft to the host in ai-prompt:submit and empties the field. Send stays disabled while the field is empty. While streaming, the field stays open. A Stop button sits beside the send control, a red square that emits ai-prompt:stop, and the send arrow submits mode steer. Enter steers too. busyBorder turns a ring round the frame while streaming: basic, one bright tail in the text colour, or color, the two-tone flowing border. The ring fades in when a turn starts and out when it ends. sendModes turns that arrow into a split once there is a draft, so Stop stays on its left. The split button steers, and its menu submits a mode at once (Steer, Add to queue). speech opts in a microphone that only emits intent. speechActive shows recording: a red, pulsing, pressed microphone named Stop speech. Send, Stop, the microphone and the split have the face of the pickers on their row, a ghost icon button at size xs. The composer stacks, with or without opt-in controls. The top strip holds the effort slider at its start when effortPicker is strip, and history, settings and the usage ring at its end. A positive usageLimit fills that ring to the used share of usageItems. The field fills the middle. The toolbar holds the add menu (a plus: attach and add source), the Provider/Account/Harness/Model menu (a text button with the picked model's glyph and name, whose columns each list the rows that fit the picks to their left), effort, agent and permissions at the start, and the worker picker, speech, send and the busy split at the end. agents, permissions, workers and the effort menu are ui-icon-menu. Up on the first line of the field walks back through sent prompts, and Down on the last line walks forward. The history menu lists newest first. A cut row shows the whole prompt in a hover card, and a pick keeps the draft under Draft. Each icon-menu panel opens on a heading row that names what it picks. The permissions heading is Permissions. modelIcon, agentIcon, workerIcon and effortIcon show when the picked row has no icon of its own. The worker list always starts with Primary, whose glyph is workerIcon (square-terminal), and further rows are the host's child workers. efforts opts in the effort control: popover (a ghost icon button that opens the slider), strip (a mini slider on the top strip) or menu. A submit includes worker and effort. With none of those controls the strip hides and the toolbar row holds only Stop and send, so a bare composer keeps the structure of a full one.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ai-prompt .state.placeholder=\${'Send a message…'}></ui-ai-prompt>`,
			js: ``,
		},
		{
			title: `Agent`,
			html: `  <ui-ai-prompt
    .state.agents=\${this.state.agents}
    .state.agent=\${this.state.agent}
    @ai-prompt:agent-change=\${this.handleAgent}></ui-ai-prompt>`,
			js: `// ai-prompt:agent-change detail.data is agent.
static state = {
  agents: [
    { id: 'agent', label: 'Agent' },
    { id: 'plan', label: 'Plan' },
    { id: 'ask', label: 'Ask' },
  ],
  agent: 'agent',
};
handleAgent(domEvent) {
  this.state.agent = domEvent.detail.data.agent;
}`,
		},
		{
			title: `Workers`,
			html: `  <ui-ai-prompt
    .state.workers=\${true}
    .state.worker=\${this.state.worker}
    .state.workerItems=\${this.state.rows}
    @ai-prompt:worker-change=\${this.handleWorker}></ui-ai-prompt>`,
			js: `// ai-prompt:worker-change detail.data is worker. Primary is always the first row.
static state = {
  worker: 'primary',
  rows: [
    { id: 'grok-coder', label: 'Grok coder', icon: 'wrench' },
    { id: 'claude-advisor', label: 'Claude advisor', icon: 'sparkles' },
  ],
};
handleWorker(domEvent) {
  this.state.worker = domEvent.detail.data.worker;
}`,
		},
		{
			title: `Busy border`,
			html: `  <ui-ai-prompt
    .state.busyBorder=\${'basic'}
    .state.streaming=\${this.state.busy}
    @ai-prompt:submit=\${this.handleSubmit}
    @ai-prompt:stop=\${this.handleStop}></ui-ai-prompt>`,
			js: `// ai-prompt:submit detail.data is value, mode and the picks. ai-prompt:stop carries no data.
static state = {
  busy: true,
};
handleSubmit() {
  this.state.busy = true;
}
handleStop() {
  this.state.busy = false;
}`,
		},
		{
			title: `Effort`,
			html: `  <ui-ai-prompt
    .state.efforts=\${this.state.efforts}
    .state.effort=\${this.state.effort}
    .state.effortPicker=\${'popover'}
    @ai-prompt:effort-change=\${this.handleEffort}></ui-ai-prompt>`,
			js: `// ai-prompt:effort-change detail.data is effort.
static state = {
  efforts: ['low', 'medium', 'high'],
  effort: 'medium',
};
handleEffort(domEvent) {
  this.state.effort = domEvent.detail.data.effort;
}`,
		},
		{
			title: `Provider, account, harness and model`,
			html: `  <ui-ai-prompt
    .state.providers=\${this.state.providers}
    .state.provider=\${this.state.provider}
    .state.accounts=\${this.state.accounts}
    .state.account=\${this.state.account}
    .state.harnesses=\${this.state.harnesses}
    .state.harness=\${this.state.harness}
    .state.models=\${this.state.models}
    .state.model=\${this.state.model}
    @ai-prompt:provider-change=\${this.handleProvider}
    @ai-prompt:account-change=\${this.handleAccount}
    @ai-prompt:harness-change=\${this.handleHarness}
    @ai-prompt:model-change=\${this.handleModel}></ui-ai-prompt>`,
			js: `// Each column lists the rows that fit the picks to its left. ai-prompt:provider-change detail.data is provider, ai-prompt:account-change account, ai-prompt:harness-change harness and ai-prompt:model-change model. A pick that another pick moves goes to its column's default row, else its first row that fits, and fires after the pick that moved it.
static state = {
  providers: [
    { value: 'anthropic', label: 'Anthropic', icon: 'sparkles' },
    { value: 'xai', label: 'xAI', icon: 'orbit', harnesses: ['grok-cli', 'copilot', 'api'] },
    { value: 'local', label: 'Local', icon: 'hard-drive', harnesses: ['api'], models: ['qwen'] },
  ],
  provider: 'anthropic',
  accounts: [
    { value: 'anthropic-personal', label: 'Personal', icon: 'user', provider: 'anthropic' },
    { value: 'anthropic-studio', label: 'Studio team', icon: 'users', provider: 'anthropic', default: true },
    { value: 'xai-personal', label: 'Personal', icon: 'user', provider: 'xai', default: true },
    { value: 'xai-research', label: 'Research lab', icon: 'flask-conical', provider: 'xai' },
  ],
  account: 'anthropic-studio',
  harnesses: [
    { value: 'claude-code', label: 'Claude Code', icon: 'square-terminal', provider: 'anthropic' },
    { value: 'grok-cli', label: 'Grok CLI', icon: 'terminal', providers: ['xai'] },
    { value: 'copilot', label: 'Copilot', icon: 'bot', models: ['opus', 'sonnet', 'grok'] },
    { value: 'api', label: 'API', icon: 'plug' },
  ],
  harness: 'claude-code',
  models: [
    { value: 'opus', label: 'Opus', icon: 'brain', provider: 'anthropic' },
    { value: 'sonnet', label: 'Sonnet', icon: 'feather', provider: 'anthropic' },
    { value: 'grok', label: 'Grok', icon: 'zap', provider: 'xai' },
    { value: 'qwen', label: 'Qwen', icon: 'cpu', provider: 'local' },
  ],
  model: 'opus',
};
handleProvider(domEvent) {
  this.state.provider = domEvent.detail.data.provider;
}
handleAccount(domEvent) {
  this.state.account = domEvent.detail.data.account;
}
handleHarness(domEvent) {
  this.state.harness = domEvent.detail.data.harness;
}
handleModel(domEvent) {
  this.state.model = domEvent.detail.data.model;
}`,
		},
		{
			title: `History`,
			html: `  <ui-ai-prompt
    .state.history=\${this.state.history}
    .state.historyScroll=\${true}
    @ai-prompt:history-change=\${this.handleHistory}
    @ai-prompt:history-scroll=\${this.handleHistoryScroll}></ui-ai-prompt>`,
			js: `// ai-prompt:history-change detail.data is history, the whole list, oldest first.
// A submit adds { text, time }. An entry may carry the host's own fields, such as id.
static state = {
  history: [
    { text: 'Plan the swap route', time: 1795944360000, id: 'turn-1' },
    { text: 'Summarize the failing tests and list the files they touch', time: 1796185440000, id: 'turn-2' },
  ],
};
handleHistory(domEvent) {
  this.state.history = domEvent.detail.data.history;
}
// item is the entry as the host gave it. scrollToMessage is the host's own method.
handleHistoryScroll(domEvent) {
  this.scrollToMessage(domEvent.detail.data.item.id);
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Draft text. The field's height follows it, including a value set from code. A submit empties it. el.value reads and writes it; a write from code sends no event.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `Empty-field hint.`,
			sample: `Send a message…`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The attribute and the state key are the same value. Disables the field and send.`,
		},
		{
			name: `streaming`,
			type: `boolean`,
			default: `false`,
			description: `The busy state: a turn is running. The field stays open. Stop sits beside the send control, a red square that emits ai-prompt:stop. The send arrow submits mode steer, and Enter does too. With sendModes a draft shows that arrow as a split after Stop. busyBorder draws its ring while it is true.`,
		},
		{
			name: `busyBorder`,
			type: `string`,
			default: `''`,
			description: `The ring round the frame while streaming. basic is one bright tail in the text colour: white in a dark theme, ink in a light one. color is the two-tone ring the theme shows on a flowing border: the theme's own pair, or info into success where the accent is plain ink. Empty or any other value draws none.`,
			values: [`basic`, `color`],
		},
		{
			name: `maxLength`,
			type: `number`,
			default: `0`,
			description: `0 means unlimited.`,
		},
		{
			name: `showCounter`,
			type: `boolean`,
			default: `false`,
			description: `Show n/maxLength when maxLength is set.`,
		},
		{
			name: `sendModes`,
			type: `array`,
			default: `[]`,
			description: `Opt-in. Entries { id, label, description?, icon? } apply while streaming. Once the draft has text, an icon split button sits just after Stop, neutral at size xs. Its primary submits mode steer, and choosing a menu entry submits at once with that id as mode; it does not only select. steer takes the compass icon and queue list-plus unless an entry names its own. The split hides again while the draft is empty. While idle the send button submits mode send.`,
			sample: [
				{
					id: `steer`,
					label: `Steer`,
					description: `Redirect the running turn`,
				},
				{
					id: `queue`,
					label: `Add to queue`,
					description: `Send after the running turn`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The mode a press submits. A row with no id is dropped.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words. Empty uses the id.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line on the menu row.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph. steer defaults to compass and queue to list-plus.`,
				},
			],
		},
		{
			name: `speech`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in microphone just before send, with the send button's face. A press emits ai-prompt:speech { active } with the next state. The component never calls the Web Speech API.`,
		},
		{
			name: `speechActive`,
			type: `boolean`,
			default: `false`,
			description: `Host-owned recording state. true turns the microphone red, pulses it, sets it pressed and names it Stop speech. Reduced motion drops the pulse and keeps the rest.`,
		},
		{
			name: `models`,
			type: `array`,
			default: `[]`,
			description: `The Model column of the one pick menu: the rows that fit the provider, the account and the harness. Empty leaves the column out. A row's efforts are that model's levels (an empty array hides the effort control) and its effort is that model's default. A pick emits ai-prompt:model-change { model }.`,
			sample: [
				{
					value: `opus`,
					label: `Opus`,
					icon: `brain`,
					provider: `anthropic`,
				},
				{
					value: `sonnet`,
					label: `Sonnet`,
					icon: `feather`,
					provider: `anthropic`,
				},
				{
					value: `grok`,
					label: `Grok`,
					icon: `zap`,
					provider: `xai`,
				},
				{
					value: `qwen`,
					label: `Qwen`,
					icon: `cpu`,
					provider: `local`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The row value. Empty uses id. A row with neither is dropped.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row value when value is empty.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row's glyph. The trigger can show it once the row is picked.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
				{
					name: `efforts`,
					type: `array`,
					optional: true,
					description: `That model's levels. An empty array hides the effort control. Each entry is a token or { value, label?, icon?, iconBase?, color?, description? }.`,
				},
				{
					name: `effort`,
					type: `string`,
					optional: true,
					description: `That model's default level. A pick that the model lacks moves to the nearest level it has.`,
				},
				{
					name: `provider`,
					type: `string`,
					optional: true,
					description: `One provider this model works with.`,
				},
				{
					name: `providers`,
					type: `array`,
					optional: true,
					description: `The providers this model works with.`,
				},
				{
					name: `harness`,
					type: `string`,
					optional: true,
					description: `One harness this model works with.`,
				},
				{
					name: `harnesses`,
					type: `array`,
					optional: true,
					description: `The harnesses this model works with.`,
				},
				{
					name: `default`,
					type: `boolean`,
					optional: true,
					description: `The model this column moves to when its pick no longer fits, and the pick while there is none.`,
				},
			],
		},
		{
			name: `model`,
			type: `string`,
			default: `''`,
			description: `The picked model. A pick that another pick rules out reads as the first fitting model marked default, else the first model that fits. The menu and a submit carry that settled pick.`,
			sample: `opus`,
		},
		{
			name: `providers`,
			type: `array`,
			default: `[]`,
			description: `The Provider column of the one pick menu, which lists every row and narrows the columns to its right. Empty leaves the column out. A row's value is the pick, and id works the same way. A row names what it works with in the other groups, a list or one value.`,
			sample: [
				{
					value: `anthropic`,
					label: `Anthropic`,
					icon: `sparkles`,
				},
				{
					value: `xai`,
					label: `xAI`,
					icon: `orbit`,
					harnesses: [
						`grok-cli`,
						`copilot`,
						`api`,
					],
				},
				{
					value: `local`,
					label: `Local`,
					icon: `hard-drive`,
					harnesses: [`api`],
					models: [`qwen`],
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The pick. Empty uses id. A row with neither is dropped.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The pick when value is empty.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row's glyph.`,
				},
				{
					name: `harnesses`,
					type: `array`,
					optional: true,
					description: `The harnesses this provider works with.`,
				},
				{
					name: `harness`,
					type: `string`,
					optional: true,
					description: `One harness this provider works with.`,
				},
				{
					name: `models`,
					type: `array`,
					optional: true,
					description: `The models this provider works with.`,
				},
				{
					name: `model`,
					type: `string`,
					optional: true,
					description: `One model this provider works with.`,
				},
				{
					name: `default`,
					type: `boolean`,
					optional: true,
					description: `The provider this column moves to when its pick no longer fits, and the pick while there is none.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
			],
		},
		{
			name: `provider`,
			type: `string`,
			default: `''`,
			description: `The picked provider. A pick that another pick rules out reads as the first fitting provider marked default, else the first provider that fits. The menu and a submit carry that settled pick.`,
			sample: `anthropic`,
		},
		{
			name: `providerLabel`,
			type: `string`,
			default: `'Provider'`,
			description: `The Provider column heading.`,
		},
		{
			name: `harnesses`,
			type: `array`,
			default: `[]`,
			description: `The Harness column of the one pick menu: the rows that fit the provider and the account. Empty leaves the column out. A row's value is the pick, and id works the same way. A row names what it works with in the other groups, a list or one value.`,
			sample: [
				{
					value: `claude-code`,
					label: `Claude Code`,
					icon: `square-terminal`,
					provider: `anthropic`,
				},
				{
					value: `grok-cli`,
					label: `Grok CLI`,
					icon: `terminal`,
					providers: [`xai`],
				},
				{
					value: `copilot`,
					label: `Copilot`,
					icon: `bot`,
					models: [
						`opus`,
						`sonnet`,
						`grok`,
					],
				},
				{
					value: `api`,
					label: `API`,
					icon: `plug`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The pick. Empty uses id. A row with neither is dropped.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The pick when value is empty.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row's glyph.`,
				},
				{
					name: `providers`,
					type: `array`,
					optional: true,
					description: `The providers this harness works with.`,
				},
				{
					name: `provider`,
					type: `string`,
					optional: true,
					description: `One provider this harness works with.`,
				},
				{
					name: `models`,
					type: `array`,
					optional: true,
					description: `The models this harness works with.`,
				},
				{
					name: `model`,
					type: `string`,
					optional: true,
					description: `One model this harness works with.`,
				},
				{
					name: `default`,
					type: `boolean`,
					optional: true,
					description: `The harness this column moves to when its pick no longer fits, and the pick while there is none.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
			],
		},
		{
			name: `harness`,
			type: `string`,
			default: `''`,
			description: `The picked harness. A pick that another pick rules out reads as the first fitting harness marked default, else the first harness that fits. The menu and a submit carry that settled pick.`,
			sample: `claude-code`,
		},
		{
			name: `harnessLabel`,
			type: `string`,
			default: `'Harness'`,
			description: `The Harness column heading.`,
		},
		{
			name: `pickNoneLabel`,
			type: `string`,
			default: `'None'`,
			description: `The one disabled row of a pick menu column whose rows all fall out under the picks to its left, so the open panel keeps its columns.`,
		},
		{
			name: `modelLabel`,
			type: `string`,
			default: `'Model'`,
			description: `The Model column heading, and the menu's text. The button shows the picked row's glyph and the model's name. With no row to show, the name falls back to the settled model, then to this.`,
		},
		{
			name: `modelIcon`,
			type: `string`,
			default: `'cpu'`,
			description: `The glyph on the menu button when the shown row has no icon of its own. The button shows the model's row, else the harness's, else the account's, else the provider's.`,
		},
		{
			name: `efforts`,
			type: `array`,
			default: `[]`,
			description: `The prompt's effort levels when the picked model names none of its own. Tokens or { value, label?, icon?, color?, description? }, as effortLevels() takes them. Empty hides the control.`,
			sample: [
				`low`,
				`medium`,
				`high`,
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The level's value. A string item is this token. Empty is dropped.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words. Empty uses the ladder's label, then the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph. Empty uses the ladder's.`,
				},
				{
					name: `iconBase`,
					type: `string`,
					optional: true,
					description: `A faint base under the glyph.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The level's colour. Empty uses the ladder's.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The level's longer line. The effort control can show it.`,
				},
			],
		},
		{
			name: `effort`,
			type: `string`,
			default: `''`,
			description: `The picked effort. On a model switch it stays when that model has it. Otherwise it moves to the nearest rank, then the model's effort, then the first level. A submit carries the resolved level.`,
		},
		{
			name: `effortLabel`,
			type: `string`,
			default: `'Effort'`,
			description: `Accessible name of the effort control, and the heading of its menu. The popover trigger stays an icon.`,
		},
		{
			name: `effortIcon`,
			type: `string`,
			default: `'gauge'`,
			description: `Fallback glyph when the picked level has no icon. The menu trigger uses it. The popover trigger uses the level's glyph.`,
		},
		{
			name: `effortPicker`,
			type: `string`,
			default: `'popover'`,
			description: `popover opens ui-ai-effort-slider from a ghost icon button (inherit, xs). strip draws that slider at xs on the top strip. menu lists the levels in an icon menu. Any other value, including empty, is popover.`,
			values: [
				`strip`,
				`popover`,
				`menu`,
			],
		},
		{
			name: `agents`,
			type: `array`,
			default: `[]`,
			description: `Opt-in agent type, the one mode a submit carries (Agent, Plan, Ask, or the host's own). Empty omits the picker. Entries { id, label, icon?, description? } compose ui-icon-menu. id is the row value. description is not a menu row. Choosing a row emits ai-prompt:agent-change { agent }.`,
			sample: [
				{
					id: `agent`,
					label: `Agent`,
					icon: `bot`,
				},
				{
					id: `plan`,
					label: `Plan`,
					icon: `list-checks`,
				},
				{
					id: `ask`,
					label: `Ask`,
					icon: `message-circle-question`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The row value. Empty uses id. A row with neither is dropped.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row value when value is empty.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row's glyph. The trigger can show it once the row is picked.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
			],
		},
		{
			name: `agent`,
			type: `string`,
			default: `''`,
			description: `Selected agent id. A submit carries it as agent. The host owns the value.`,
		},
		{
			name: `agentLabel`,
			type: `string`,
			default: `'Agent'`,
			description: `Accessible name of the agent picker. The trigger stays an icon. Empty leaves the name as the selected label.`,
		},
		{
			name: `agentIcon`,
			type: `string`,
			default: `'bot'`,
			description: `Fallback glyph when the picked agent row has no icon. agentLabel names the control.`,
		},
		{
			name: `accounts`,
			type: `array`,
			default: `[]`,
			description: `The Account column of the one pick menu, between Provider and Harness: the rows that fit the provider. Empty leaves the column out. A provider with no account shows one disabled row, pickNoneLabel, so the open panel keeps its columns. A row's value is the pick and is unique across the whole list, and id works the same way. A row names what it works with in the other groups, a list or one value, so an account names its provider. A pick emits ai-prompt:account-change { account }.`,
			sample: [
				{
					value: `anthropic-personal`,
					label: `Personal`,
					icon: `user`,
					provider: `anthropic`,
				},
				{
					value: `anthropic-studio`,
					label: `Studio team`,
					icon: `users`,
					provider: `anthropic`,
					default: true,
				},
				{
					value: `xai-personal`,
					label: `Personal`,
					icon: `user`,
					provider: `xai`,
					default: true,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The pick, unique across the whole list. Empty uses id. A row with neither is dropped.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The pick when value is empty.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row's glyph.`,
				},
				{
					name: `provider`,
					type: `string`,
					optional: true,
					description: `One provider this account works with.`,
				},
				{
					name: `providers`,
					type: `array`,
					optional: true,
					description: `The providers this account works with.`,
				},
				{
					name: `harness`,
					type: `string`,
					optional: true,
					description: `One harness this account works with.`,
				},
				{
					name: `harnesses`,
					type: `array`,
					optional: true,
					description: `The harnesses this account works with.`,
				},
				{
					name: `model`,
					type: `string`,
					optional: true,
					description: `One model this account works with.`,
				},
				{
					name: `models`,
					type: `array`,
					optional: true,
					description: `The models this account works with.`,
				},
				{
					name: `default`,
					type: `boolean`,
					optional: true,
					description: `The account this column moves to when its pick no longer fits, and the pick while there is none.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
			],
		},
		{
			name: `account`,
			type: `string`,
			default: `''`,
			description: `The picked account. An empty pick takes the first fitting account marked default. A pick that another pick rules out reads as the first fitting account marked default, else the first account that fits, and as '' when none fits. The menu and a submit carry that settled pick.`,
			sample: `anthropic-studio`,
		},
		{
			name: `accountLabel`,
			type: `string`,
			default: `'Account'`,
			description: `The Account column heading.`,
		},
		{
			name: `workers`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in worker target. true shows the picker even when workerItems is empty. A non-empty workerItems shows it too.`,
		},
		{
			name: `worker`,
			type: `string`,
			default: `'primary'`,
			description: `The worker a submit goes to. primary is the first row. A pick writes it and a submit includes it.`,
		},
		{
			name: `workerLabel`,
			type: `string`,
			default: `'Worker'`,
			description: `Accessible name of the worker picker, and the heading of its panel. The trigger stays an icon.`,
		},
		{
			name: `workerIcon`,
			type: `string`,
			default: `'square-terminal'`,
			description: `Glyph of the Primary row, and the fallback when a child row has no icon.`,
		},
		{
			name: `workerItems`,
			type: `array`,
			default: `[]`,
			description: `Child workers { value or id, label, icon? }. Primary is always the first row and is not taken from this list. A worker whose id is primary is skipped.`,
			sample: [
				{
					id: `grok-coder`,
					label: `Grok coder`,
					icon: `wrench`,
				},
				{
					id: `claude-advisor`,
					label: `Claude advisor`,
					icon: `sparkles`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The row value. Empty uses id. A row with neither is dropped.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row value when value is empty.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row's glyph. The trigger can show it once the row is picked.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
			],
		},
		{
			name: `settings`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in settings icon button on the top strip. Emits ai-prompt:settings. The prompt does not open or own ui-ai-settings.`,
		},
		{
			name: `permissions`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in icon menu for the standing permission mode. The trigger is the current mode's icon. Hover shows its name. This is not ui-ai-approval's per-call decision.`,
		},
		{
			name: `permission`,
			type: `string`,
			default: `'default'`,
			description: `The current mode's value. A pick writes it and emits ai-prompt:permission-change. Empty is default on a submit. The built-in modes are default, allow-all and autopilot. Any other word is kept when permissionModes names it.`,
			values: [
				`default`,
				`allow-all`,
				`autopilot`,
			],
		},
		{
			name: `permissionModes`,
			type: `array`,
			default: `[]`,
			description: `[{ value, label, icon? }]. Empty offers the core set: Default (shield), Allow All (shield-check), Autopilot (rocket).`,
			sample: [
				{
					value: `default`,
					label: `Default`,
					icon: `shield`,
				},
				{
					value: `allow-all`,
					label: `Allow All`,
					icon: `shield-check`,
				},
				{
					value: `autopilot`,
					label: `Autopilot`,
					icon: `rocket`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The pick this row stands for. The menu matches a row by it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line under the label.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The lead glyph.`,
				},
				{
					name: `activeIcon`,
					type: `string`,
					optional: true,
					description: `The lead glyph while the row is picked. Empty keeps the icon.`,
				},
				{
					name: `leadText`,
					type: `string`,
					optional: true,
					description: `A short text lead. It wins over the icon.`,
				},
				{
					name: `avatar`,
					type: `string|boolean`,
					optional: true,
					description: `A photo address, or true for the label's initials. It wins over the text lead and the icon.`,
				},
				{
					name: `iconTone`,
					type: `string`,
					optional: true,
					description: `The lead glyph's tone. Empty uses the row's own ink.`,
				},
				{
					name: `keyboard`,
					type: `string`,
					optional: true,
					description: `Shortcut words at the end of the row.`,
				},
				{
					name: `endIcon`,
					type: `string`,
					optional: true,
					description: `A glyph after the shortcut.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `Makes the row a link.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `The link's target. _blank also sets rel.`,
				},
				{
					name: `danger`,
					type: `boolean`,
					optional: true,
					description: `Paints the row as a danger action.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
				{
					name: `separator`,
					type: `boolean`,
					optional: true,
					description: `A rule, not a choice.`,
				},
				{
					name: `heading`,
					type: `boolean`,
					optional: true,
					description: `A group label, not a choice.`,
				},
				{
					name: `checkable`,
					type: `boolean`,
					optional: true,
					description: `The row is a checkbox.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The row starts checked.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The row starts as the picked one.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `Nested rows. The row opens them as a submenu.`,
				},
				{
					name: `closeOnSelect`,
					type: `boolean`,
					optional: true,
					description: `True closes the panel after the pick. False keeps it open. Empty follows the menu.`,
				},
				{
					name: `visible`,
					type: `boolean`,
					optional: true,
					description: `False hides the row.`,
				},
				{
					name: `command`,
					type: `function`,
					optional: true,
					description: `Called with the item and the event when the row is picked.`,
				},
			],
		},
		{
			name: `attach`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in row in the add menu, a plus at the start of the toolbar. Emits ai-prompt:attach. The prompt does not read files.`,
		},
		{
			name: `addSource`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in row in that add menu, named Add source. Emits ai-prompt:add-source. The prompt does not know what a source is: the host opens its own picker.`,
		},
		{
			name: `usageItems`,
			type: `array`,
			default: `[]`,
			description: `The session's context parts, as ui-usage-table takes them: { id, label, value, icon?, tone? }. A new array repaints the ring and the open table.`,
			sample: [
				{
					id: `system`,
					label: `System prompt`,
					icon: `scroll-text`,
					tone: `info`,
					value: 3100,
				},
				{
					id: `tools`,
					label: `Tool definitions`,
					icon: `wrench`,
					tone: `accent`,
					value: 11800,
				},
				{
					id: `messages`,
					label: `Messages`,
					icon: `messages-square`,
					tone: `success`,
					value: 30300,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The part id. Empty uses the row's place.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row.`,
				},
				{
					name: `value`,
					type: `number`,
					optional: true,
					description: `How much this part uses. A value that is not above zero counts as nothing.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row's glyph.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The row's tone. Empty uses the table's tone, or a segment cycle.`,
				},
			],
		},
		{
			name: `usageLimit`,
			type: `number`,
			default: `0`,
			description: `The whole the parts fill. A positive limit renders the ring at the far end of the top strip. 0 removes it.`,
		},
		{
			name: `usageLabel`,
			type: `string`,
			default: `'Context'`,
			description: `Names the ring and heads the usage table. The ring's button reads "<label> · <compact used> of <compact limit> · <share>".`,
		},
		{
			name: `usageThresholds`,
			type: `array`,
			default: `[{ at: 75, tone: 'warning' }, { at: 90, tone: 'danger' }]`,
			description: `The ring's tone from the used share, in percent. The highest at the value has reached wins.`,
			sample: [
				{
					at: 75,
					tone: `warning`,
				},
				{
					at: 90,
					tone: `danger`,
				},
			],
			fields: [
				{
					name: `at`,
					type: `number`,
					description: `The used share, in percent, this rule starts at.`,
				},
				{
					name: `tone`,
					type: `string`,
					description: `The ring's tone once the share has reached at. A rule with no tone cannot win.`,
				},
			],
		},
		{
			name: `mentions`,
			type: `array`,
			default: `[]`,
			description: `Rows { id, label, kind, description? }. kind is context, agent, or command. A trailing #, @, or / opens a triggerless menu on the field, filtered by the token.`,
			sample: [
				{
					id: `route`,
					label: `Route`,
					kind: `context`,
				},
				{
					id: `agent`,
					label: `Agent`,
					kind: `agent`,
				},
				{
					id: `quote`,
					label: `Quote`,
					kind: `command`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The mention id. With the kind it is the menu value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words. Empty uses the id. The filter matches the start of this or the id.`,
				},
				{
					name: `kind`,
					type: `string`,
					description: `context, agent, or command. The open token picks which kind the menu shows.`,
				},
			],
		},
		{
			name: `history`,
			type: `Array<{ text, time } | string>`,
			default: `[]`,
			description: `Sent prompts, oldest first: { text, time } with time in epoch ms, or a bare string. A submit adds { text, time }, drops an earlier copy of the text and keeps the newest historyLimit. An entry may carry fields of the host's own, such as an id, and they ride along. A row's hover card says when its prompt was sent. The host seeds a saved list and hears ai-prompt:history-change.`,
			sample: [
				{
					text: `Plan the swap route`,
					time: 1795944360000,
				},
				{
					text: `Summarize the failing tests and list the files they touch`,
					time: 1796185440000,
				},
				{
					text: `Why does the quote expire after thirty seconds when the route has three hops?
Check the settlement timing as well.`,
					time: 1796202720000,
				},
			],
			fields: [
				{
					name: `text`,
					type: `string`,
					description: `The prompt as sent.`,
				},
				{
					name: `time`,
					type: `number`,
					optional: true,
					description: `When it was sent, in epoch ms. A date string works too. None leaves the card's sent line out.`,
				},
			],
		},
		{
			name: `historyLimit`,
			type: `number`,
			default: `50`,
			description: `Entries kept. 0 turns history off: no menu, no walk, nothing recorded.`,
		},
		{
			name: `historyLabel`,
			type: `string`,
			default: `'History'`,
			description: `The history menu's name, tooltip and heading.`,
		},
		{
			name: `historyIcon`,
			type: `string`,
			default: `'history'`,
			description: `The history menu's glyph.`,
		},
		{
			name: `historyScroll`,
			type: `boolean`,
			default: `false`,
			description: `A scroll button on each sent prompt's history row. It shows on the row under the pointer or the keys, and the deeper arrow moves onto it. A press emits ai-prompt:history-scroll with the entry, and the host brings that prompt into view in its chat. The draft has none: it was never sent.`,
		},
		{
			name: `historyScrollLabel`,
			type: `string`,
			default: `'Scroll to prompt'`,
			description: `The scroll button's name and tooltip.`,
		},
		{
			name: `historyScrollIcon`,
			type: `string`,
			default: `'locate-fixed'`,
			description: `The scroll button's glyph.`,
		},
		{
			name: `historyIndex`,
			type: `number`,
			default: `-1`,
			derived: true,
			description: `The entry the field shows while walking. -1 is the draft.`,
		},
		{
			name: `mentionKind`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The open token's kind: context for #, agent for @, command for /. Empty when the draft has no trailing token.`,
		},
		{
			name: `mentionQuery`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The text after the open token. The menu keeps rows whose label or id starts with it. Empty when no token is open.`,
		},
		{
			name: `mentionRows`,
			type: `array`,
			default: `[]`,
			derived: true,
			description: `The menu rows for the open kind and query. Each row is { value, label, id, kind }. Empty closes the menu.`,
		},
		{
			name: `mentionOpen`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `True while the mention menu is open. Written from the menu's open and close. The prompt does not read the menu's open flag.`,
		},
	],
	slots: [
		{
			name: `leading`,
			description: `Before the field, in the field row.`,
		},
		{
			name: `trailing`,
			description: `After the field, in the field row.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `ai-prompt:submit`,
			data: {
				value: `string`,
				time: `number`,
				mode: `string`,
				provider: `string`,
				harness: `string`,
				model: `string`,
				effort: `string`,
				agent: `string`,
				permission: `string`,
				account: `string`,
				worker: `string`,
			},
		},
		{
			name: `ai-prompt:history-change`,
			data: {
				history: `Array<{ text, time } | string>`,
			},
		},
		{
			name: `ai-prompt:history-scroll`,
			data: {
				value: `string`,
				index: `number`,
				item: `object|string`,
			},
		},
		{
			name: `ai-prompt:stop`,
		},
		{
			name: `ai-prompt:speech`,
			data: {
				active: `boolean`,
			},
		},
		{
			name: `ai-prompt:provider-change`,
			data: {
				provider: `string`,
			},
		},
		{
			name: `ai-prompt:harness-change`,
			data: {
				harness: `string`,
			},
		},
		{
			name: `ai-prompt:model-change`,
			data: {
				model: `string`,
			},
		},
		{
			name: `ai-prompt:agent-change`,
			data: {
				agent: `string`,
			},
		},
		{
			name: `ai-prompt:account-change`,
			data: {
				account: `string`,
			},
		},
		{
			name: `ai-prompt:worker-change`,
			data: {
				worker: `string`,
			},
		},
		{
			name: `ai-prompt:effort-change`,
			data: {
				effort: `string`,
			},
		},
		{
			name: `ai-prompt:settings`,
		},
		{
			name: `ai-prompt:permission-change`,
			data: {
				permission: `string`,
			},
		},
		{
			name: `ai-prompt:attach`,
		},
		{
			name: `ai-prompt:add-source`,
		},
		{
			name: `ai-prompt:context`,
			data: {
				item: `object`,
			},
		},
		{
			name: `ai-prompt:command`,
			data: {
				id: `string`,
				args: `string`,
			},
		},
	],
	sections: [
		{
			title: `Send and stop`,
			body: `The send slot is one ui-icon-button with the face of the pickers on its row: ghost, neutral tone, size xs. Idle, it shows corner-down-left, is named Send, and is disabled while the draft is empty. While streaming the field stays open and that arrow is named Steer: it submits mode steer, and it stays disabled until the draft has text. Stop is a second button of the same face, a red square named Stop, and it emits ai-prompt:stop. It sits just before the arrow. With sendModes the arrow becomes the busy split once there is a draft: a ui-split-button with an icon, variant text, neutral, size xs, so its primary is the same square and its caret the same height. Its button steers, and a menu entry submits that mode at once. Stop stays on its left. Without a draft the split hides and Stop is the last control.`,
		},
		{
			title: `Busy border`,
			body: `busyBorder puts the core flowing border (effects.css) on the frame as data-flow-border, the ring a hypr panel turns on hover. It lies on the frame's border (--flow-border-box-inset and --flow-border-box-width) and lights the border itself, so the strip and the field keep all their room under it, and it takes no pointer. While streaming is true the frame carries always, so the ring turns. Between turns it carries off: the ring keeps its box but hides, so it fades in when a turn starts and fades out when it ends, holding its angle as it goes. basic adds beam, one bright tail in --text-main. color is the two-tone ring in the theme's --flow-border-from and --flow-border-to (hypr's aqua into spring); a theme that names no pair gives --color-info into --color-success, because its accent pair is plain ink. Reduced motion keeps the ring and stops its turn.`,
		},
		{
			title: `Top strip`,
			body: `The strip is ui-region-bar with --bar-bg set to the shared --strip-fill token and a --strip-rule hairline beneath it, the same shade ui-ai-worker's strips use. It runs edge to edge and rounds its own top corners to the frame's inner corner through the region bar's cap, so the frame clips nothing and the busy ring can lie on its border. Its inline inset is the body padding, as the toolbar row's is, so its end icons line up with the send column. effortPicker strip draws the mini slider in the start slot, and the strip then takes a row's block padding (--row-padding-block) so the slider has room to be grabbed. The end holds history, settings and the usage ring. The strip is not drawn when none of that slider, history, settings and the usage ring is set.`,
		},
		{
			title: `Mentions`,
			body: `# opens context and emits ai-prompt:context { item }. @ writes agent and emits ai-prompt:agent-change { agent }. / emits ai-prompt:command { id, args }. The menu opens with showFrom(field, { focus: false }). ArrowDown moves into the menu. Enter on a row picks it. Enter in the field does not submit while the menu is open. Escape closes and returns focus to the field. An empty filter closes the menu.`,
		},
		{
			title: `Workers`,
			body: `workers true shows the picker before any child exists. A non-empty workerItems shows it too. Primary is always the first row, value primary, glyph workerIcon. A worker whose id is primary is skipped. ai-prompt:worker-change { worker } fires on a pick. The submit payload carries worker.`,
		},
		{
			title: `Effort`,
			body: `efforts are the levels when the picked model's row has no efforts of its own. A model row's efforts replace them, and an empty array hides the control. Its effort is that model's default. On a model switch the pick stays when that model has it. Otherwise it moves to the nearest rank, a tie going higher, then the model's effort, then the first level. ai-prompt:effort-change { effort } fires on a pick and when a model switch moves the pick. A drag writes effort as the thumb passes and the change event carries the level it lands on. The submit payload carries the resolved effort. popover is a ui-popover trigger, ghost, inherit and xs, tinted with the level's colour, and the panel holds ui-ai-effort-slider at sm, shape knob, with the level names under the track and the glyph in the thumb. strip is that slider at xs, shape unibody, on the top strip, with the level's name drawn at its end and no tooltip. menu is an icon menu of the levels.`,
		},
		{
			title: `Provider, account, harness and model`,
			body: `One menu holds the provider, the account, the harness and the model, a column each, side by side, so every choice shows at once, and the panel scrolls sideways when the columns do not fit. The button is text, and it shows the picked model's glyph and name. Each column lists only the rows that fit the picks to its left: the provider lists every row, the account and the harness fit the provider, and the model fits all three. A row names what it works with in the other groups, a list or one value, and default marks the row its column moves to. The last pick wins. Each other pick that no longer fits moves to its column's first fitting default row, else its first fitting row, and an empty pick takes its column's default. A column with no rows is not drawn. A column whose rows all fall out shows one disabled row, pickNoneLabel, so the open panel keeps its columns. A provider, account or harness pick keeps the panel open. The menu and a submit carry the settled picks. When one pick moves another, that other's event fires after the event of the pick that moved it, in column order.`,
		},
		{
			title: `History`,
			body: `Sent prompts are kept oldest first, each as { text, time }. A submit adds its text with the time it was sent, drops an earlier copy of it and keeps the newest historyLimit, and the submit carries that time too. 0 turns history off: no menu, no walk, and nothing is recorded. Up on the first line of the field walks back, and Down on the last line walks forward, ending at the draft. A walk or a pick puts a copy of the entry in the field: an edit changes only the field, leaving the entry drops the edit, and a submit adds the edited prompt as a new entry. The history menu lists newest first. A row's hover card leads with when its prompt was sent: the full date and time, a rule, and how long ago, which keeps itself current. It shows the whole prompt when the row cuts it short. historyScroll puts a scroll button on each sent row, never on the draft: a press emits ai-prompt:history-scroll { value, index, item }, item being the entry as the host gave it, and the host brings that prompt into view in its chat. No row is marked: a pick fills the field, and the field holds the one current prompt. A pick keeps the draft under Draft. ai-prompt:history-change carries the whole list, oldest first. The host seeds a saved list, an entry may carry fields of its own such as an id, and the host hears that event.`,
		},
		{
			title: `Picker headings`,
			body: `Every icon-menu picker opens on a heading row that names what it picks: agentLabel, workerLabel, effortLabel, and Permissions for the permission modes. The Provider, Account, Harness and Model menu is not an icon menu. Each of its columns opens on its own heading: providerLabel, accountLabel, harnessLabel and modelLabel. A heading row is not a choice, and the keys pass over it.`,
		},
	],
	related: [
		`ui-ai-effort-slider`,
		`ui-popover`,
		`ui-usage-table`,
		`ui-progress-ring`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f201eceff6a0ac9e1f3dcf3a8e07de33327afcdde6c2e15479e3fa16f68192de`,
			'index.css': `d3ac661ba15105bfe91bea56ed4a1656aa705ae95d7a533e4b84d808a75940e7`,
			'index.js': `2384aa480b65bdb1eba393167f6c839f5c360fdfe140b7d7664faf1483cc5410`,
			'manifest.js': `fc456a8d61863cc7262a0821f957856e9200ae7f6ba5508d35a98047c1c4abab`,
		},
	},
};
export default manifest;
