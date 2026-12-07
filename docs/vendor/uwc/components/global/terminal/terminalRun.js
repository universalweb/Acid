/*
	terminal/terminalRun.js — one command in flight on a ui-terminal.
	A command handler receives it as its only argument. It carries the typed
	line and its words, the signal an interrupt fires, and the two ways to
	write on the screen.
	Author: Universal Web
	Date: 2026-10-11
*/
export class TerminalRun {
	/**
	 * The terminal makes one for each line it runs.
	 * @param {HTMLElement} terminal - The ui-terminal the line was typed in.
	 * @param {string} line - The whole line, trimmed.
	 * @param {string} commandName - The first word of the line.
	 * @param {Array<string>} args - The words after it.
	 */
	constructor(terminal, line, commandName, args) {
		this.terminal = terminal;
		this.line = line;
		this.command = commandName;
		this.args = args;
		this.controller = new AbortController();
		// Fires when the reader interrupts. Hand it to fetch, or read aborted between steps.
		this.signal = this.controller.signal;
	}
	/**
	 * Write a block under the command. After an interrupt the command owns
	 * no part of the screen, so what it prints then is dropped.
	 * @param {*} text - What to print. Colour codes are stripped.
	 * @returns {void}
	 */
	print(text) {
		if (this.signal.aborted) {
			return;
		}
		this.terminal.print(text);
	}
	/**
	 * Empty the screen. Dropped after an interrupt, like print.
	 * @returns {void}
	 */
	clear() {
		if (this.signal.aborted) {
			return;
		}
		this.terminal.clear();
	}
	/**
	 * End the command from the terminal's side. The handler may still be
	 * running: it sees the signal, and nothing it prints is shown.
	 * @returns {void}
	 */
	abort() {
		this.controller.abort();
	}
}
