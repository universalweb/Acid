/*
	terminal/commandLine.js — a typed line becomes words, the way a shell
	reads one. Whitespace separates words. Double or single quotes keep a
	phrase together, and a pair with nothing inside is an empty word. A
	backslash keeps the next character, outside quotes and inside double
	quotes; single quotes are literal. A quote left open runs to the end.
	Author: Universal Web
	Date: 2026-10-11
*/
import { textOf } from 'uwc/core/format/text.js';
function isSpace(character) {
	return character === ' ' || character === '\t' || character === '\n' || character === '\r';
}
function isQuote(character) {
	return character === '"' || character === '\'';
}
/**
 * Split a command line into its words.
 * @param {*} line - What was typed. Anything that is not a string is no words.
 * @returns {Array<string>} The words in order. The first is the command.
 */
export function splitCommandLine(line) {
	const text = textOf(line);
	const words = [];
	const end = text.length;
	let word = '';
	// A word has started. An empty pair of quotes starts one with no characters.
	let started = false;
	let quote = '';
	for (let index = 0; index < end; index += 1) {
		const character = text[index];
		const escapes = character === '\\' && quote !== '\'' && index + 1 < end;
		if (escapes) {
			index += 1;
			word += text[index];
			started = true;
			continue;
		}
		if (quote !== '') {
			if (character === quote) {
				quote = '';
			} else {
				word += character;
			}
			continue;
		}
		if (isQuote(character)) {
			quote = character;
			started = true;
			continue;
		}
		if (isSpace(character)) {
			if (started) {
				words.push(word);
				word = '';
				started = false;
			}
			continue;
		}
		word += character;
		started = true;
	}
	if (started) {
		words.push(word);
	}
	return words;
}
