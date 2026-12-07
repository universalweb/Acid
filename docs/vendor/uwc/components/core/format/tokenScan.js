/*
	DESCRIPTION: The character tests and readers the code block's tokenizers
	share. A reader takes the source and a start index and returns the text
	it read. A name is a markup or style name: a letter or an underscore,
	then letters, digits and underscores. codeTokens keeps JavaScript's own
	identifier test, which also takes a dollar sign.
	── USAGE ────────────────────────────────────────────────────────────
	  readQuote('a "b" c', 2, '"') → '"b"'
	  pushToken(tokens, 'string', '"b"')
	─────────────────────────────────────────────────────────────────────
*/
// Adds a token unless its text is empty.
export function pushToken(tokens, kind, text) {
	if (text === '') {
		return;
	}
	tokens.push({
		kind,
		text,
	});
}
// A quoted string from its opening quote. A backslash escapes the next character; an unclosed string runs to the end.
export function readQuote(value, index, quote) {
	const sourceLength = value.length;
	let cursor = index + 1;
	while (cursor < sourceLength) {
		if (value[cursor] === '\\') {
			cursor += 2;
			continue;
		}
		if (value[cursor] === quote) {
			return value.slice(index, cursor + 1);
		}
		cursor += 1;
	}
	return value.slice(index);
}
export function readSpace(value, index) {
	let cursor = index;
	const sourceLength = value.length;
	while (cursor < sourceLength && isSpace(value[cursor])) {
		cursor += 1;
	}
	return value.slice(index, cursor);
}
export function isSpace(char) {
	return char === ' ' || char === '\n' || char === '\t' || char === '\r';
}
export function isDigit(char) {
	return char >= '0' && char <= '9';
}
export function isHex(char) {
	return isDigit(char) || (char >= 'a' && char <= 'f') || (char >= 'A' && char <= 'F');
}
export function isNameStart(char) {
	return (char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z') || char === '_';
}
export function isNameChar(char) {
	return isNameStart(char) || isDigit(char);
}
