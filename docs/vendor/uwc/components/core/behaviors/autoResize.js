// Auto-resize a <textarea> to fit its content as the user types.
function resize(element) {
	element.style.height = 'auto';
	element.style.height = `${element.scrollHeight}px`;
}
/*
 * One shared `EventListener`-object singleton — `currentTarget` identifies the
 * element, so no per-element listener instance is ever allocated.
 */
const resizeOnInput = {
	handleEvent(inputEvent) {
		resize(inputEvent.currentTarget);
	},
};
/*
 * A measure needs layout, so it waits a frame. Installs and value changes
 * within the same frame share ONE rAF and one measure per element instead of
 * allocating a callback arrow each; elements removed before the frame are
 * skipped by the `isConnected` check.
 */
const pendingResize = new Set();
function flushPendingResize() {
	for (const element of pendingResize) {
		if (element.isConnected) {
			resize(element);
		}
	}
	pendingResize.clear();
}
function scheduleResize(element) {
	pendingResize.add(element);
	if (pendingResize.size === 1) {
		requestAnimationFrame(flushPendingResize);
	}
}
class AutoResizeBehavior {
	name = 'auto-resize';
	install(element) {
		element.addEventListener('input', resizeOnInput);
		scheduleResize(element);
	}
	/*
	 * A value written from code (a host seeding a draft, a composer emptying
	 * after send) fires no input event. Bind the field's value to the
	 * attribute, `auto-resize=${draft}`, and each change re-measures.
	 */
	applyValue(element) {
		scheduleResize(element);
	}
	uninstall(element) {
		element.removeEventListener('input', resizeOnInput);
	}
}
export const autoResize = new AutoResizeBehavior();
