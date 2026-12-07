/**
 * <i0-component name="terminal" tag="ui-terminal" version="1.2.8">
 *
 * NAME: terminal
 * TAG: ui-terminal
 * VERSION: 1.2.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-terminal — a terminal window. A title bar with three decorative
 * dots, the title and a copy button, over a screen that scrolls and
 * follows new output. By default it shows a command and what it
 * printed: the prompt is painted text, and a cursor pulses while
 * running is set. interactive puts a real input on the prompt line: the
 * reader types, Enter runs a command the developer registered, and what
 * the command prints goes on the screen.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-terminal
 *   .state.title=${'Build'}
 *   .state.cwd=${'~/uwc'}
 *   .state.command=${'pnpm test'}
 *   .state.output=${this.state.output}
 *   .state.running=${this.state.running}></ui-terminal>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   output: 'ok\n1 passed',
 *   running: false,
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * terminal:submit { value:string, command:string, args:Array<string> }
 * terminal:complete { value:string, command:string, ok }
 * terminal:interrupt { value:string, command:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-terminal-output
 * ui-code-block
 * ui-copy-button
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/copy-button/index.js';
import 'uwc/text/index.js';
import { componentHTML, isArray, WebComponent } from 'uwc';
import { FOCUS_IN_PLACE, focusIfConnected } from 'uwc/core/dom/focus.js';
import { rafCoalesce, rafCoalesceCancel } from 'uwc/core/dom/rafCoalesce.js';
import { StickToBottom } from 'uwc/core/dom/stickToBottom.js';
import { blank, textOf } from 'uwc/core/format/text.js';
import { isFunction, isString } from 'uwc/core/utilities.js';
import { stripAnsi } from 'uwc/terminal-output/stripAnsi.js';
import { splitCommandLine } from './commandLine.js';
import { TerminalRun } from './terminalRun.js';
const HISTORY_LIMIT = 100;
const DEFAULT_SCROLLBACK = 500;
// What a value prints as. A command may return a number; nothing prints as ''.
function printable(value) {
	if (isString(value)) {
		return value;
	}
	if (value === undefined || value === null) {
		return '';
	}
	return String(value);
}
// The words to print for a command that threw. A thrown string is its own message.
function failureMessage(error) {
	const message = textOf(error?.message);
	if (message !== '') {
		return message;
	}
	return printable(error);
}
function byCommandName(left, right) {
	return left.name.localeCompare(right.name);
}
// The longest start every name shares.
function sharedStart(names) {
	let shared = names[0];
	const nameCount = names.length;
	for (let index = 1; index < nameCount; index += 1) {
		const candidate = names[index];
		let common = 0;
		while (common < shared.length && common < candidate.length && shared[common] === candidate[common]) {
			common += 1;
		}
		shared = shared.slice(0, common);
	}
	return shared;
}
function helpCommand(run) {
	return run.terminal.helpText();
}
function clearCommand(run) {
	run.clear();
}
const HELP_COMMAND = {
	name: 'help',
	description: 'List the commands',
	handler: helpCommand,
	receiver: null,
};
const CLEAR_COMMAND = {
	name: 'clear',
	description: 'Clear the screen',
	handler: clearCommand,
	receiver: null,
};
// A table of its own for each terminal: a developer command may replace a built-in.
function builtinCommands() {
	return new Map([
		[
			CLEAR_COMMAND.name,
			CLEAR_COMMAND,
		],
		[
			HELP_COMMAND.name,
			HELP_COMMAND,
		],
	]);
}
// Ctrl+C alone. With Shift, Alt or the command key it is another shortcut.
function isInterruptKey(domEvent) {
	if (domEvent.ctrlKey !== true || domEvent.metaKey === true || domEvent.altKey === true || domEvent.shiftKey === true) {
		return false;
	}
	return textOf(domEvent.key).toLowerCase() === 'c';
}
/*
 * True while the reader has text selected, in the input or on the page.
 * Ctrl+C is copy on some systems, and a click that ends a drag must not
 * take the selection away.
 */
function hasSelectedText(entry) {
	if (entry?.selectionStart !== entry?.selectionEnd) {
		return true;
	}
	return textOf(globalThis.getSelection?.()?.toString()) !== '';
}
export class UITerminal extends WebComponent {
	static url = import.meta.url;
	static styles = {
		terminal: './index.css',
	};
	static state = {
		title: '',
		// Three window dots at the start of the bar, with the title on the centre line. Off: the title starts the bar.
		windowControls: false,
		prompt: '$',
		cwd: '',
		command: '',
		output: '',
		running: false,
		// A real input on the prompt line, and a session under the seed block.
		interactive: false,
		// The line being typed. Two-way with the input.
		draft: '',
		// The session, oldest first: an echoed command line, or one printed block.
		entries: [],
		// The most entries the session keeps. Older ones leave from the top.
		scrollback: DEFAULT_SCROLLBACK,
		// Names the input for a screen reader.
		inputLabel: 'Command',
		placeholder: '',
		// Printed after the name of a command nobody registered.
		unknownText: 'command not found',
	};
	stick = new StickToBottom();
	/*
	 * Command name to record. A handler is read when a line runs and is never
	 * rendered, so the table is a plain field: reactive state would call a
	 * function it was handed through a template.
	 */
	commandTable = builtinCommands();
	// The command in flight, or null.
	activeRun = null;
	entryCount = 0;
	// Lines that were run, oldest first, and where ArrowUp and ArrowDown stand among them.
	inputHistory = [];
	historyCursor = 0;
	// The line being typed when the reader stepped back into the history.
	heldDraft = '';
	// The last line that was echoed. An interrupt of work a host took over names it.
	lastLine = '';
	lastCommand = '';
	/**
	 * Every command, the built-ins included. A template binds an array of
	 * records here: .commands=${records}.
	 * @returns {Array<object>} The records.
	 */
	get commands() {
		return Array.from(this.commandTable.values());
	}
	/**
	 * Replace the developer's commands. help and clear come back unless a
	 * record takes their name.
	 * @param {Array<object>} records - { name, handler, description, receiver }.
	 */
	set commands(records) {
		this.commandTable = builtinCommands();
		if (!isArray(records)) {
			return;
		}
		const recordCount = records.length;
		for (let index = 0; index < recordCount; index += 1) {
			this.addCommand(records[index]);
		}
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'output',
			'running',
		], this.followOutput);
	}
	// A command cannot outlive the screen it prints on.
	onDisconnect() {
		rafCoalesceCancel(this);
		if (!this.activeRun) {
			return;
		}
		this.activeRun.abort();
		this.activeRun = null;
		this.state.running = false;
	}
	/**
	 * Register one command. The handler is called with the receiver as this,
	 * or the terminal when there is none, and one TerminalRun. What it
	 * returns is printed. It may be async: the terminal stays busy until
	 * it settles.
	 * @param {object} record - { name, handler, description, receiver }.
	 * @returns {boolean} False when the name is empty or has a space, or there is no handler.
	 */
	addCommand(record) {
		const commandName = textOf(record?.name).trim();
		if (commandName === '' || splitCommandLine(commandName).length !== 1 || !isFunction(record?.handler)) {
			return false;
		}
		this.commandTable.set(commandName, {
			name: commandName,
			description: textOf(record.description),
			handler: record.handler,
			receiver: record.receiver ?? null,
		});
		return true;
	}
	/**
	 * Drop one command, a built-in included.
	 * @param {string} commandName - The name it was registered under.
	 * @returns {boolean} True when there was one.
	 */
	removeCommand(commandName) {
		return this.commandTable.delete(commandName);
	}
	/**
	 * The help built-in: every command on its own line, by name, with its description.
	 * @returns {string} The listing.
	 */
	helpText() {
		const records = this.commands.sort(byCommandName);
		const recordCount = records.length;
		let width = 0;
		for (let index = 0; index < recordCount; index += 1) {
			width = Math.max(width, records[index].name.length);
		}
		const lines = [];
		for (let index = 0; index < recordCount; index += 1) {
			const record = records[index];
			if (blank(record.description)) {
				lines.push(record.name);
			} else {
				lines.push(`${record.name.padEnd(width)}  ${record.description}`);
			}
		}
		return lines.join('\n');
	}
	/**
	 * Run a line as if it was typed and entered. The line is echoed,
	 * terminal:submit is emitted, and unless a listener cancels it the
	 * registered command runs.
	 * @param {string} line - The command line.
	 * @returns {Promise<boolean>} False when the line is blank or work is in flight. True once the line has run.
	 */
	async run(line) {
		const text = textOf(line).trim();
		// running covers both a registered command and work a host took over through terminal:submit.
		if (text === '' || this.activeRun || this.state.running === true) {
			return false;
		}
		const words = splitCommandLine(text);
		const commandName = words[0] ?? '';
		const args = words.slice(1);
		this.lastLine = text;
		this.lastCommand = commandName;
		this.rememberLine(text);
		// The reader acted, so the screen goes to the end whatever it was scrolled to.
		this.stick.pin();
		this.echoLine(text);
		this.state.draft = '';
		const proceed = this.emit('terminal:submit', {
			value: text,
			command: commandName,
			args,
		}, {
			cancelable: true,
		});
		if (proceed === false) {
			return true;
		}
		const record = this.commandTable.get(commandName);
		if (!record) {
			this.print(`${commandName}: ${this.state.unknownText}`);
			return true;
		}
		const session = new TerminalRun(this, text, commandName, args);
		this.activeRun = session;
		this.state.running = true;
		const outcome = await this.callCommand(record, session);
		// Interrupted while it ran: the interrupt already ended it.
		if (this.activeRun !== session) {
			return true;
		}
		if (outcome.ok) {
			const answer = printable(outcome.value);
			if (answer !== '') {
				this.print(answer);
			}
		} else {
			this.print(`${commandName}: ${outcome.message}`);
		}
		this.endRun();
		this.emit('terminal:complete', {
			value: text,
			command: commandName,
			ok: outcome.ok,
		});
		return true;
	}
	/**
	 * Call one handler. A command is the developer's code, so this is the one
	 * place a throw or a rejection is caught. It becomes a failed outcome,
	 * the message is printed, and the terminal stays usable.
	 * @param {object} record - The command.
	 * @param {TerminalRun} session - This run of it.
	 * @returns {Promise<{ok: boolean, value: *, message: string}>} The outcome.
	 */
	async callCommand(record, session) {
		try {
			const value = await record.handler.call(record.receiver ?? this, session);
			return {
				ok: true,
				value,
				message: '',
			};
		} catch (error) {
			return {
				ok: false,
				value: undefined,
				message: failureMessage(error),
			};
		}
	}
	endRun() {
		this.activeRun = null;
		this.state.running = false;
	}
	/**
	 * Stop the work in flight and give the prompt back. ^C is printed and
	 * terminal:interrupt is emitted. A registered command's signal fires,
	 * and nothing it prints afterwards is shown. Work a host took over
	 * through terminal:submit has no signal: the host stops it on the event.
	 * @returns {boolean} True when something was running.
	 */
	interrupt() {
		const session = this.activeRun;
		if (!session && this.state.running !== true) {
			return false;
		}
		session?.abort();
		this.print('^C');
		this.endRun();
		this.emit('terminal:interrupt', {
			value: session?.line ?? this.lastLine,
			command: session?.command ?? this.lastCommand,
		});
		return true;
	}
	// Ctrl+C on a typed line: the line is dropped, and the screen shows that it was.
	discardDraft() {
		const text = textOf(this.state.draft);
		if (blank(text)) {
			return false;
		}
		this.echoLine(`${text}^C`);
		this.state.draft = '';
		this.historyCursor = this.inputHistory.length;
		this.heldDraft = '';
		return true;
	}
	/**
	 * Write one block at the end of the session.
	 * @param {*} text - What to print. Colour codes are stripped once, here.
	 * @returns {void}
	 */
	print(text) {
		this.appendEntry({
			kind: 'output',
			text: stripAnsi(printable(text)),
		});
	}
	/**
	 * Empty the screen: the session and the seed block.
	 * @returns {void}
	 */
	clear() {
		this.assignState({
			entries: [],
			command: '',
			output: '',
		});
	}
	// A command line as it was typed, with the cwd and the prompt it was typed at.
	echoLine(text) {
		this.appendEntry({
			kind: 'command',
			cwd: textOf(this.state.cwd),
			mark: textOf(this.state.prompt),
			text,
		});
	}
	appendEntry(entry) {
		this.entryCount += 1;
		entry.id = this.entryCount;
		if (!isArray(this.state.entries)) {
			this.state.entries = [];
		}
		const entries = this.state.entries;
		entries.push(entry);
		const overflow = entries.length - this.scrollbackLimit();
		if (overflow > 0) {
			entries.splice(0, overflow);
		}
		// The new row is laid out by the next frame. Many prints in one frame are one follow.
		rafCoalesce(this, this.followOutput);
	}
	scrollbackLimit() {
		const limit = Math.floor(Number(this.state.scrollback));
		if (limit > 0) {
			return limit;
		}
		return DEFAULT_SCROLLBACK;
	}
	rememberLine(text) {
		const lines = this.inputHistory;
		if (lines.at(-1) !== text) {
			lines.push(text);
		}
		if (lines.length > HISTORY_LIMIT) {
			lines.shift();
		}
		this.historyCursor = lines.length;
		this.heldDraft = '';
	}
	// ArrowUp is -1, ArrowDown is 1. One step past the newest line is the line being typed.
	stepHistory(delta) {
		const lineCount = this.inputHistory.length;
		const next = Math.min(Math.max(this.historyCursor + delta, 0), lineCount);
		if (lineCount === 0 || next === this.historyCursor) {
			return;
		}
		if (this.historyCursor === lineCount) {
			this.heldDraft = textOf(this.state.draft);
		}
		this.historyCursor = next;
		if (next === lineCount) {
			this.state.draft = this.heldDraft;
		} else {
			this.state.draft = this.inputHistory[next];
		}
	}
	handleEntryKey(domEvent) {
		// The Enter that ends an IME composition picks a candidate. It is not a submit.
		if (domEvent.isComposing === true) {
			return;
		}
		switch (domEvent.key) {
			case 'Enter': {
				domEvent.preventDefault();
				this.run(this.state.draft);
				break;
			}
			case 'ArrowUp': {
				domEvent.preventDefault();
				this.stepHistory(-1);
				break;
			}
			case 'ArrowDown': {
				domEvent.preventDefault();
				this.stepHistory(1);
				break;
			}
			case 'Tab': {
				// With nothing to complete, Tab leaves the terminal as usual.
				if (!domEvent.shiftKey && this.completeCommand()) {
					domEvent.preventDefault();
				}
				break;
			}
			default: {
				break;
			}
		}
	}
	/**
	 * Complete the command name being typed, as Tab does. One match takes
	 * the name and a space. Several take the start they share, and when that
	 * adds nothing their names are printed under the line.
	 * @returns {boolean} False when there is nothing to complete: an empty
	 * line, a line past its first word, or no name that starts with it.
	 */
	completeCommand() {
		const draft = textOf(this.state.draft);
		if (draft === '' || (/\s/u).test(draft)) {
			return false;
		}
		const matches = [];
		const records = this.commands.sort(byCommandName);
		const recordCount = records.length;
		for (let index = 0; index < recordCount; index += 1) {
			if (records[index].name.startsWith(draft)) {
				matches.push(records[index].name);
			}
		}
		if (matches.length === 0) {
			return false;
		}
		if (matches.length === 1) {
			this.state.draft = `${matches[0]} `;
			return true;
		}
		const shared = sharedStart(matches);
		if (shared.length > draft.length) {
			this.state.draft = shared;
			return true;
		}
		this.echoLine(draft);
		this.print(matches.join('  '));
		return true;
	}
	// Ctrl+C from the input, which keeps focus while a command runs, or from the screen.
	handleScreenKey(domEvent) {
		if (this.state.interactive !== true || !isInterruptKey(domEvent) || hasSelectedText(this.refs.entry)) {
			return;
		}
		if (this.interrupt() || this.discardDraft()) {
			domEvent.preventDefault();
		}
	}
	// A click anywhere on the screen types into the terminal, unless it ended a text selection.
	handleScreenClick() {
		if (this.state.interactive !== true || hasSelectedText(null)) {
			return;
		}
		focusIfConnected(this.refs.entry, FOCUS_IN_PLACE);
	}
	/**
	 * Host focus lands on the input of an interactive terminal.
	 * @param {FocusOptions} [options] - Native focus options.
	 * @returns {void}
	 */
	focus(options) {
		const entry = this.refs.entry;
		if (this.state.interactive === true && entry) {
			entry.focus(options);
			return;
		}
		super.focus(options);
	}
	barLabel() {
		if (blank(this.state.title)) {
			return textOf(this.state.cwd).trim();
		}
		return textOf(this.state.title).trim();
	}
	screenText() {
		return stripAnsi(textOf(this.state.output));
	}
	/*
	 * What the copy button takes: each command as typed, then what it
	 * printed. The seed block comes first, then the session.
	 */
	transcript() {
		const parts = [];
		const command = textOf(this.state.command);
		const output = this.screenText();
		if (!blank(command)) {
			parts.push(command);
		}
		if (output !== '') {
			parts.push(output);
		}
		const entries = isArray(this.state.entries) ? this.state.entries : [];
		const entryCount = entries.length;
		for (let index = 0; index < entryCount; index += 1) {
			parts.push(entries[index].text);
		}
		return parts.join('\n');
	}
	// The screen is a log: appended output is announced, and the region is named.
	screenAria() {
		return {
			label: this.barLabel() || 'Terminal',
		};
	}
	/*
	 * A default terminal's screen is the log. An interactive one holds an
	 * input, which must sit outside the live region, so the session is the
	 * log and the screen is the group around both.
	 */
	screenRole() {
		if (this.state.interactive === true) {
			return 'group';
		}
		return 'log';
	}
	sessionRole() {
		if (this.state.interactive === true) {
			return 'log';
		}
		return undefined;
	}
	sessionAria() {
		return {
			label: this.state.interactive === true ? 'Output' : null,
		};
	}
	entryAria() {
		return {
			label: this.state.inputLabel || 'Command',
		};
	}
	/*
	 * The seed block is the default terminal's whole screen. An interactive
	 * terminal with nothing seeded hides it, so the session shows one prompt.
	 */
	hideSeed() {
		if (this.state.interactive !== true) {
			return false;
		}
		return blank(this.state.command) && this.screenText() === '';
	}
	// The seed cursor is the default terminal's. A session shows its own, on the busy line.
	hideSeedCursor() {
		return this.state.running !== true || this.state.interactive === true;
	}
	followOutput() {
		this.stick.follow(this.refs.screen);
	}
	handleScroll() {
		this.stick.noteScroll(this.refs.screen);
	}
	/*
	 * One session row. A light row: an entry is appended once and never
	 * edited, so it needs no reactive state of its own.
	 */
	entryRow(entry) {
		if (entry.kind === 'command') {
			// A list row is built once and takes no part, so its cwd and mark keep ?hidden (light).
			return componentHTML`<p class="terminal-line" data-direction="row" data-align="baseline" data-gap="sm" data-wrap><span class="terminal-cwd" ?hidden=${blank(entry.cwd)}>${entry.cwd}</span><span class="terminal-prompt" ?hidden=${blank(entry.mark)}>${entry.mark}</span><span class="terminal-command">${entry.text}</span></p>`;
		}
		return componentHTML`<pre class="terminal-output">${entry.text}</pre>`;
	}
	/*
	 * The busy cursor and the input line. Out of the DOM unless interactive,
	 * so a default terminal carries no field. The input line is a paragraph,
	 * the element an echoed line is, so both read in one type: a label would
	 * take the form caption's size, colour and tracking.
	 */
	/*
	 * While a command runs the input line leaves the eye and nothing else:
	 * the input keeps focus. A phone keeps its keyboard, Ctrl+C still lands
	 * in the terminal, and what is typed ahead waits for the prompt. The
	 * hidden attribute would drop the focus, and a script cannot reopen a
	 * phone keyboard.
	 */
	entryLineClass() {
		if (this.state.running === true) {
			return 'terminal-line terminal-entry visually-hidden';
		}
		return 'terminal-line terminal-entry';
	}
	hideBusy() {
		return this.state.running !== true;
	}
	hideCwd() {
		return blank(this.state.cwd);
	}
	hidePrompt() {
		return blank(this.state.prompt);
	}
	hideDots() {
		return !this.state.windowControls;
	}
	busyPart() {
		if (this.hideBusy()) {
			return '';
		}
		return this.htmlElement`<p class="terminal-busy"><span class="terminal-cursor animation-pulse"></span></p>`;
	}
	sessionCwdPart() {
		if (this.hideCwd()) {
			return '';
		}
		return this.htmlElement`<span class="terminal-cwd">${this.state.cwd}</span>`;
	}
	sessionPromptPart() {
		if (this.hidePrompt()) {
			return '';
		}
		return this.htmlElement`<span class="terminal-prompt">${this.state.prompt}</span>`;
	}
	seedCwdPart() {
		if (this.hideCwd()) {
			return '';
		}
		return this.htmlElement`<span class="terminal-cwd">${this.state.cwd}</span>`;
	}
	seedPromptPart() {
		if (this.hidePrompt()) {
			return '';
		}
		return this.htmlElement`<span class="terminal-prompt">${this.state.prompt}</span>`;
	}
	seedCursorPart() {
		if (this.hideSeedCursor()) {
			return '';
		}
		return this.htmlElement`<span class="terminal-cursor animation-pulse"></span>`;
	}
	seedLinePart() {
		if (this.hideSeed()) {
			return '';
		}
		return this.htmlElement`<p class="terminal-line" data-direction="row" data-align="baseline" data-gap="sm" data-wrap>
			${this.seedCwdPart}
			${this.seedPromptPart}
			<span class="terminal-command">${this.state.command}</span>
		</p>`;
	}
	seedOutputPart() {
		if (this.hideSeed()) {
			return '';
		}
		return this.htmlElement`<pre class="terminal-output">${this.screenText}${this.seedCursorPart}</pre>`;
	}
	dotsPart() {
		if (this.hideDots()) {
			return '';
		}
		return this.htmlElement`<span class="terminal-dots" aria-hidden="true" data-direction="row" data-align="center" data-gap="xs">
			<span class="terminal-dot" data-tone="danger"></span>
			<span class="terminal-dot" data-tone="warning"></span>
			<span class="terminal-dot" data-tone="success"></span>
		</span>`;
	}
	sessionFace() {
		if (this.state.interactive !== true) {
			return '';
		}
		return this.htmlElement`
			<div class="terminal-session">
				${this.busyPart}
				<p class=${this.entryLineClass()} data-direction="row" data-align="baseline" data-gap="sm" data-wrap>
					${this.sessionCwdPart}
					${this.sessionPromptPart}
					<input #entry class="terminal-input" part="input" type="text" dir="auto" $value="draft"
						aria=${this.entryAria()}
						placeholder=${this.state.placeholder}
						autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"
						@keydown=${this.handleEntryKey}>
				</p>
			</div>
		`;
	}
	render() {
		this.html`
			<div class="terminal" part="window" data-user-select="text" ?data-interactive=${this.state.interactive}>
				<div class="terminal-bar" part="bar" ?data-window-controls=${this.state.windowControls}>
					${this.dotsPart}
					<ui-text class="terminal-title" part="title" .state.text=${this.barLabel()} .state.variant=${'caption'} .state.tone=${'muted'} .state.align=${this.state.windowControls ? 'center' : 'start'} .state.truncate=${true}></ui-text>
					<ui-copy-button class="terminal-copy" part="copy" .state.value=${this.transcript} .state.display=${'icon'} .state.variant=${'ghost'} .state.size=${'sm'}></ui-copy-button>
				</div>
				<div class="terminal-screen" part="screen" role=${this.screenRole()} tabindex="0" aria=${this.screenAria()} #screen @scroll=${this.handleScroll} @keydown=${this.handleScreenKey} @click=${this.handleScreenClick}>
					${this.seedLinePart}
					${this.seedOutputPart}
					<div class="terminal-entries" role=${this.sessionRole()} aria=${this.sessionAria()}>${this.list('entries', this.entryRow)}</div>
					${this.sessionFace}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-terminal', UITerminal);
