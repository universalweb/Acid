/*
	Display-time ANSI stripper. The stored buffer stays raw, so a sequence
	split across chunks is whole when it is read. A sequence still open at
	the end of the string is dropped. OSC, DCS, SOS, PM, and APC end at
	BEL, ST, CAN, or SUB. LF aborts the string and stays in the text, so a
	malformed title cannot hide later lines. An ESC that starts no sequence
	is dropped. Plain runs are copied with slice.
*/
import { isString } from 'uwc/core/utilities.js';
const ESC = 0x1B;
const BEL = 0x07;
const CAN = 0x18;
const SUB = 0x1A;
const LF = 0x0A;
const ST_C1 = 0x9C;
const CSI_C1 = 0x9B;
const OSC_C1 = 0x9D;
const DCS_C1 = 0x90;
const SOS_C1 = 0x98;
const PM_C1 = 0x9E;
const APC_C1 = 0x9F;
function isParam(code) {
	return code >= 0x30 && code <= 0x3F;
}
function isIntermediate(code) {
	return code >= 0x20 && code <= 0x2F;
}
function isFinal(code) {
	return code >= 0x40 && code <= 0x7E;
}
function consumeCsi(text, bodyIndex) {
	const end = text.length;
	let cursor = bodyIndex;
	while (cursor < end && isParam(text.charCodeAt(cursor))) {
		cursor += 1;
	}
	while (cursor < end && isIntermediate(text.charCodeAt(cursor))) {
		cursor += 1;
	}
	if (cursor >= end) {
		return end;
	}
	if (isFinal(text.charCodeAt(cursor))) {
		return cursor + 1;
	}
	return cursor;
}
function consumeString(text, bodyIndex) {
	const end = text.length;
	let cursor = bodyIndex;
	while (cursor < end) {
		const code = text.charCodeAt(cursor);
		if (code === BEL || code === ST_C1 || code === CAN || code === SUB) {
			return cursor + 1;
		}
		if (code === LF) {
			return cursor;
		}
		if (code === ESC) {
			if (cursor + 1 >= end) {
				return end;
			}
			if (text.charCodeAt(cursor + 1) === 0x5C) {
				return cursor + 2;
			}
			return cursor;
		}
		cursor += 1;
	}
	return end;
}
function consumeNf(text, bodyIndex) {
	const end = text.length;
	let cursor = bodyIndex;
	while (cursor < end && isIntermediate(text.charCodeAt(cursor))) {
		cursor += 1;
	}
	if (cursor >= end) {
		return end;
	}
	if (text.charCodeAt(cursor) >= 0x30 && text.charCodeAt(cursor) <= 0x7E) {
		return cursor + 1;
	}
	return cursor;
}
function isStringIntroducer(code) {
	return code === 0x5D || code === 0x50 || code === 0x58 || code === 0x5E || code === 0x5F;
}
function consumeEscape(text, index) {
	const end = text.length;
	const nextIndex = index + 1;
	if (nextIndex >= end) {
		return end;
	}
	const code = text.charCodeAt(nextIndex);
	if (isIntermediate(code)) {
		return consumeNf(text, nextIndex);
	}
	if (code === 0x5B) {
		return consumeCsi(text, nextIndex + 1);
	}
	if (isStringIntroducer(code)) {
		return consumeString(text, nextIndex + 1);
	}
	if (code >= 0x30 && code <= 0x7E) {
		return nextIndex + 1;
	}
	return -1;
}
function consumeC1(text, index) {
	const code = text.charCodeAt(index);
	if (code === ST_C1) {
		return index + 1;
	}
	if (code === CSI_C1) {
		return consumeCsi(text, index + 1);
	}
	if (code === DCS_C1 || code === SOS_C1 || code === OSC_C1 || code === PM_C1 || code === APC_C1) {
		return consumeString(text, index + 1);
	}
	return -1;
}
function keepRun(plain, text, runStart, index) {
	if (runStart < index) {
		return plain + text.slice(runStart, index);
	}
	return plain;
}
export function stripAnsi(text) {
	if (!isString(text) || text.length === 0) {
		return '';
	}
	let plain = '';
	let index = 0;
	let runStart = 0;
	const end = text.length;
	while (index < end) {
		const code = text.charCodeAt(index);
		if (code === ESC) {
			plain = keepRun(plain, text, runStart, index);
			const nextIndex = consumeEscape(text, index);
			index = nextIndex < 0 ? index + 1 : nextIndex;
			runStart = index;
			continue;
		}
		const c1End = consumeC1(text, index);
		if (c1End >= 0) {
			plain = keepRun(plain, text, runStart, index);
			index = c1End;
			runStart = index;
			continue;
		}
		index += 1;
	}
	if (runStart === 0) {
		return text;
	}
	return keepRun(plain, text, runStart, end);
}
