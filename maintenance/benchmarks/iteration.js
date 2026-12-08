/*
	Times the iteration core and prints one markdown row per case: the median of
	the timed runs, in microseconds per call.
	Run with: node maintenance/benchmarks/iteration.js
*/
import { compactMapArray } from '../../source/arrays/compactMap.js';
import { eachArray } from '../../source/arrays/each.js';
import { filterArray } from '../../source/arrays/filter.js';
import { mapArray } from '../../source/arrays/map.js';
import { mapAsyncArray } from '../../source/arrays/mapAsync.js';
import { median } from '../../source/math/stats.js';
import { isEven } from '../../source/numbers/isEven.js';
import { compactMapObject } from '../../source/objects/compactMap.js';
import { eachObject } from '../../source/objects/each.js';
import { everyObject } from '../../source/objects/every.js';
import { filterObject } from '../../source/objects/filter.js';
import { mapObject } from '../../source/objects/map.js';
import { each } from '../../source/utilities/each.js';
import { filter } from '../../source/utilities/filter.js';
import { map } from '../../source/utilities/map.js';
const WARMUP_RUNS = 5;
const TIMED_RUNS = 7;
const largeArray = buildArray(100_000);
const smallArray = buildArray(10_000);
const largeObject = buildObject(10_000);
// Every case writes here, so the engine cannot discard the work being timed.
const sink = {
	total: 0,
	last: undefined,
};
function buildArray(itemCount) {
	const items = [];
	for (let index = 0; index < itemCount; index++) {
		items.push(index);
	}
	return items;
}
function buildObject(propertyCount) {
	const properties = {};
	for (let index = 0; index < propertyCount; index++) {
		properties[`key${index}`] = index;
	}
	return properties;
}
function addToSink(item) {
	sink.total += item;
}
function double(item) {
	return item * 2;
}
async function doubleAsync(item) {
	return item * 2;
}
function keepEven(item) {
	if (isEven(item)) {
		return item;
	}
}
function isNotNegative(item) {
	return item >= 0;
}
function runEachArray() {
	eachArray(largeArray, addToSink);
}
function runMapArray() {
	sink.last = mapArray(largeArray, double);
}
function runFilterArray() {
	sink.last = filterArray(largeArray, isEven);
}
function runCompactMapArray() {
	sink.last = compactMapArray(largeArray, keepEven);
}
function runMapAsyncArray() {
	return mapAsyncArray(smallArray, doubleAsync);
}
function runEachObject() {
	eachObject(largeObject, addToSink);
}
function runMapObject() {
	sink.last = mapObject(largeObject, double);
}
function runFilterObject() {
	sink.last = filterObject(largeObject, isEven);
}
function runCompactMapObject() {
	sink.last = compactMapObject(largeObject, keepEven);
}
function runEveryObject() {
	sink.last = everyObject(largeObject, isNotNegative);
}
function runEach() {
	each(smallArray, addToSink);
}
function runMap() {
	sink.last = map(smallArray, double);
}
function runFilter() {
	sink.last = filter(smallArray, isEven);
}
class BenchmarkCase {
	constructor(label, workload, calls, task) {
		this.label = label;
		this.workload = workload;
		this.calls = calls;
		this.task = task;
	}
	async timeRun() {
		const startTime = process.hrtime.bigint();
		for (let call = 0; call < this.calls; call++) {
			// Only the async cases return a value; awaiting the others would time the await.
			const pending = this.task();
			if (pending) {
				await pending;
			}
		}
		return Number(process.hrtime.bigint() - startTime) / this.calls / 1000;
	}
	async measure() {
		for (let warmup = 0; warmup < WARMUP_RUNS; warmup++) {
			await this.timeRun();
		}
		const samples = [];
		for (let sample = 0; sample < TIMED_RUNS; sample++) {
			samples.push(await this.timeRun());
		}
		return median(samples);
	}
}
const benchmarkCases = [
	new BenchmarkCase('eachArray', '100k array', 20, runEachArray),
	new BenchmarkCase('mapArray', '100k array', 20, runMapArray),
	new BenchmarkCase('filterArray', '100k array', 20, runFilterArray),
	new BenchmarkCase('compactMapArray', '100k array', 20, runCompactMapArray),
	new BenchmarkCase('mapAsyncArray', '10k array', 5, runMapAsyncArray),
	new BenchmarkCase('eachObject', '10k-key object', 50, runEachObject),
	new BenchmarkCase('mapObject', '10k-key object', 50, runMapObject),
	new BenchmarkCase('filterObject', '10k-key object', 50, runFilterObject),
	new BenchmarkCase('compactMapObject', '10k-key object', 50, runCompactMapObject),
	new BenchmarkCase('everyObject', '10k-key object', 50, runEveryObject),
	new BenchmarkCase('each', '10k array', 200, runEach),
	new BenchmarkCase('map', '10k array', 200, runMap),
	new BenchmarkCase('filter', '10k array', 200, runFilter),
];
console.log('| Case | Workload | Calls per run | Median µs per call |');
console.log('| --- | --- | ---: | ---: |');
const caseCount = benchmarkCases.length;
for (let caseIndex = 0; caseIndex < caseCount; caseIndex++) {
	const benchmark = benchmarkCases[caseIndex];
	const medianTime = await benchmark.measure();
	console.log(`| ${benchmark.label} | ${benchmark.workload} | ${benchmark.calls} | ${medianTime.toFixed(2)} |`);
}
