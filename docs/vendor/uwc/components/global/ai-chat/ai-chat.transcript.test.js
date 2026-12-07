/*
 * ui-ai-chat transcript opt-in. false keeps every row in the log as before.
 * 'virtual' windows the rows in a column of their own and writes streamed
 * text in place once a frame.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register({
	url: 'http://localhost/',
});
await import('../../core/tests/webcomponentSpecifierShim.js');
await import('../../core/tests/happyDomRefShim.js');
function emptyStylesheetText() {
	return '';
}
function stubbedFetch() {
	return Promise.resolve({
		ok: true,
		status: 200,
		text: emptyStylesheetText,
	});
}
globalThis.fetch = stubbedFetch;
await import('./index.js');
async function settle(element) {
	await Promise.resolve();
	await element.nextFrame();
	await Promise.resolve();
}
async function mountChat(state) {
	const element = document.createElement('ui-ai-chat');
	const keys = Object.keys(state);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		element.state[keys[index]] = state[keys[index]];
	}
	document.body.append(element);
	await element.pendingConnect;
	await element.lifecycle.whenRendered;
	await element.lifecycle.whenMounted;
	await settle(element);
	return element;
}
function rowsHostOf(element) {
	return element.shadowRoot.querySelector('.ai-chat-rows');
}
test('the default log keeps every row in its flow, unwindowed', async () => {
	const element = await mountChat({
		manual: true,
	});
	element.appendMessage('user', 'hi');
	await settle(element);
	const rows = rowsHostOf(element);
	assert.equal(rows.hasAttribute('data-direction'), false, 'a wrapper with no box');
	assert.equal(Boolean(element.list('items').spot.virtualController), false);
	assert.equal(element.findComponents('ui-ai-message').length, 1);
	element.remove();
});
test('a virtual transcript windows the rows in a column of their own', async () => {
	const element = await mountChat({
		manual: true,
		transcript: 'virtual',
	});
	element.appendMessage('user', 'hi');
	await settle(element);
	const rows = rowsHostOf(element);
	assert.equal(rows.getAttribute('data-direction'), 'column');
	assert.equal(rows.getAttribute('data-gap'), 'sm');
	assert.equal(Boolean(element.list('items').spot.virtualController), true);
	assert.equal(element.findComponents('ui-ai-message').length, 1);
	element.remove();
});
test('a virtual transcript writes streamed tokens once a frame, in place', async () => {
	const element = await mountChat({
		manual: true,
		transcript: 'virtual',
	});
	const id = element.beginAssistant();
	await settle(element);
	const row = element.findComponents('ui-ai-message').at(-1);
	const index = element.findMessage(id);
	element.streamToken(id, 'Hello');
	element.streamToken(id, ' world');
	element.streamThinking(id, 'Plan.');
	assert.equal(element.state.items[index].content, '', 'nothing lands before the frame');
	await settle(element);
	assert.equal(element.state.items[index].content, 'Hello world');
	assert.equal(element.state.items[index].reasoning, 'Plan.');
	assert.equal(element.pendingStream, null);
	assert.equal(element.findComponents('ui-ai-message').at(-1) === row, true, 'the same row repaints');
	assert.equal(row.state.content, 'Hello world');
	element.streamToken(id, '!');
	element.finishAssistant(id);
	assert.equal(element.state.items[index].content, 'Hello world!', 'finishing lands the waiting text first');
	assert.equal(element.state.items[index].streaming, false);
	element.remove();
});
test('a chat that leaves the page writes the stream still waiting', async () => {
	const element = await mountChat({
		manual: true,
		transcript: 'virtual',
	});
	const id = element.beginAssistant();
	await settle(element);
	element.streamToken(id, 'kept');
	element.remove();
	assert.equal(element.state.items[element.findMessage(id)].content, 'kept');
});
test('a virtual transcript takes the jump press as a pin, the default log eases', async () => {
	const windowed = await mountChat({
		manual: true,
		transcript: 'virtual',
	});
	windowed.stick.pinned = false;
	const pinned = windowed.refs.scrollbottom.emit('scroll-to:click', {
		direction: 'bottom',
	}, {
		cancelable: true,
	});
	assert.equal(pinned, false, 'the eased scroll is cancelled');
	assert.equal(windowed.stick.pinned, true);
	windowed.remove();
	const flowing = await mountChat({
		manual: true,
	});
	const eased = flowing.refs.scrollbottom.emit('scroll-to:click', {
		direction: 'bottom',
	}, {
		cancelable: true,
	});
	assert.equal(eased, true, 'the default log keeps its eased jump');
	flowing.remove();
});
