/*
 * ListHandle rows(): the drawn rows of a list, in source order. A row a
 * keep-test dropped is left out.
 */
import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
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
const { WebComponent } = await import('../../base.js');
const { componentHTML } = await import('../../template.js');
const { HeightIndex } = await import('../../template/heightIndex.js');
function settle() {
	return new Promise(setImmediate);
}
function itemKey(item) {
	return item.id;
}
function row(item) {
	return componentHTML`<div class="row" data-id=${item.id}></div>`;
}
class RowsProbe extends WebComponent {
	static state = {
		items: [],
	};
	render() {
		this.html`<div class="grid">${this.list('items', row, itemKey)}</div>`;
	}
}
customElements.define('rows-probe', RowsProbe);
class KeptRowsProbe extends WebComponent {
	static state = {
		items: [],
	};
	render() {
		this.html`<div class="grid">${this.filter('items', row, 'hidden', itemKey)}</div>`;
	}
}
customElements.define('kept-rows-probe', KeptRowsProbe);
async function mount(Klass, items) {
	const host = new Klass();
	host.state.items = items;
	document.body.append(host);
	await host.pendingConnect;
	await settle();
	return host;
}
function rowIds(host) {
	const rows = host.list('items').rows();
	const count = rows.length;
	const ids = new Array(count);
	for (let index = 0; index < count; index += 1) {
		ids[index] = rows[index].dataset.id;
	}
	return ids;
}
afterEach(() => {
	document.body.replaceChildren();
});
test('rows are the drawn row elements in source order', async () => {
	const host = await mount(RowsProbe, [
		{
			id: 'a',
		},
		{
			id: 'b',
		},
		{
			id: 'c',
		},
	]);
	assert.deepEqual(rowIds(host), [
		'a',
		'b',
		'c',
	]);
	const grid = host.shadowRoot.querySelector('.grid');
	assert.equal(host.list('items').rows()[1] === grid.children[1], true, 'each entry is the row on the page');
});
test('rows follow a removal and a reorder', async () => {
	const host = await mount(RowsProbe, [
		{
			id: 'a',
		},
		{
			id: 'b',
		},
		{
			id: 'c',
		},
	]);
	host.state.items = [
		{
			id: 'c',
		},
		{
			id: 'a',
		},
	];
	await settle();
	assert.deepEqual(rowIds(host), [
		'c',
		'a',
	]);
	host.state.items = [];
	await settle();
	assert.equal(host.list('items').rows().length, 0);
});
test('a row the keep-test dropped is left out', async () => {
	const host = await mount(KeptRowsProbe, [
		{
			id: 'a',
		},
		{
			hidden: true,
			id: 'b',
		},
		{
			id: 'c',
		},
	]);
	assert.deepEqual(rowIds(host), [
		'a',
		'c',
	]);
});
function indexOfKeys(keys, height) {
	const index = new HeightIndex();
	const count = keys.length;
	index.reset(count, 0);
	for (let position = 0; position < count; position += 1) {
		index.place(position, keys[position], height);
	}
	return index;
}
test('keyAtDistance reads the row at a distance from either edge', async () => {
	const host = await mount(RowsProbe, [
		{
			id: 'a',
		},
		{
			id: 'b',
		},
		{
			id: 'c',
		},
	]);
	const handle = host.list('items');
	handle.spot.virtual = {
		estimatedHeight: 10,
	};
	handle.spot.virtualController = {
		heightIndex: indexOfKeys([
			'a',
			'b',
			'c',
		], 10),
	};
	assert.equal(handle.keyAtDistance(10, 'end'), 'c');
	assert.equal(handle.keyAtDistance(10, 'start'), 'b');
	assert.equal(handle.keyAtDistance(31, 'end'), null);
	assert.equal(handle.keyAtDistance(31, 'start'), null);
});
test('a non-virtual list and a list with no index answer null', async () => {
	const host = await mount(RowsProbe, [
		{
			id: 'a',
		},
	]);
	const handle = host.list('items');
	assert.equal(handle.spot.virtual, null);
	assert.equal(handle.keyAtDistance(1, 'end'), null);
	handle.spot.virtual = {
		estimatedHeight: 10,
	};
	handle.spot.virtualController = {
		heightIndex: new HeightIndex(),
	};
	assert.equal(handle.keyAtDistance(1, 'start'), null);
});
