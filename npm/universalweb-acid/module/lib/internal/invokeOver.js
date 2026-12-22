// The channel is the argument after arrayLength, the slot mapArray and mapAsyncArray pass.
export function invokeOverArray(item, index, results, source, arrayLength, additionalArg) {
	return item(...additionalArg);
}
