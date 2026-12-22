/*
	Each partial owns its collected arguments, so one partial can be completed any
	number of times. prependFlag places a new batch before the collected ones.
*/
function curryStep(callable, arity, collected, prependFlag, batch) {
	const args = prependFlag ? [...batch, ...collected] : [...collected, ...batch];
	if (args.length >= arity) {
		return callable(...args);
	}
	return createPartial(callable, arity, args, prependFlag);
}
export function createPartial(callable, arity, collected, prependFlag) {
	function partial(...batch) {
		return curryStep(callable, arity, collected, prependFlag, batch);
	}
	return partial;
}
