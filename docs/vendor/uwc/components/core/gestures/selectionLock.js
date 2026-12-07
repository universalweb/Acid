/*
	selectionLock — drag-selection suppression shared by the pointer gesture
	engines (createPointerDrag, the snap/track verdicts that compose it, and
	DragReorder). While a gesture tracks document-wide pointer moves, the
	browser paints a text selection across whatever the pointer sweeps — the
	top bar's own shadow text ("VIAT" / "COMMAND TERMINAL"), the sidebar, a
	carousel, a window's body. Two complementary vetoes hold for the drag's
	lifetime, because neither alone is complete:
	  - `user-select: none` on the document root is the PRIMARY guard. It
	    reaches every element whose own user-select is auto, across every
	    shadow boundary, so it stops the selection a sweep would paint. It is
	    applied at pointerdown, before the first move can paint anything.
	  - the `selectstart` veto is the SECONDARY guard, for an element that
	    re-asserts `user-select: text` under the root: a component's own
	    selectable text (ai-chat), and every modal <dialog>, which the
	    browser's own sheet gives user-select text. A press there would start a
	    selection at the press point and the drag would extend it, as a
	    ui-modal resize grip once did. selectstart is not composed, so it never
	    leaves the tree it starts in: the veto listens on the document and in
	    the tree the press landed in, read from the press while it dispatches.
	Ref-counted so overlapping gestures (multi-touch, nested tracks) release the
	lock only when the LAST one ends — a leaked lock would disable selection
	app-wide with no obvious cause, so the acquire/release calls must stay
	balanced at the call sites. The trees a lock armed keep their veto until
	that last release.
*/
import { isFunction } from '../utilities.js';
let lockCount = 0;
let previousUserSelect = '';
let previousWebkitUserSelect = '';
// The shadow trees a locked press landed in, each with the veto armed.
const vetoTrees = new Set();
function vetoSelection(domEvent) {
	domEvent.preventDefault();
}
// The tree a press landed in. A press whose dispatch has ended has an empty path, and names none.
function pressTree(press) {
	const target = isFunction(press?.composedPath) ? press.composedPath()[0] : null;
	return isFunction(target?.getRootNode) ? target.getRootNode() : null;
}
// A shadow tree hears its own selectstart, which never reaches the document.
function armPressTree(press) {
	const tree = pressTree(press);
	if (!tree || tree === globalThis.document || vetoTrees.has(tree)) {
		return;
	}
	vetoTrees.add(tree);
	tree.addEventListener('selectstart', vetoSelection, true);
}
/**
 * Keep text selection off while a drag runs. Pass the press while it
 * dispatches, so the veto also listens in the tree it landed in.
 * @param {Event} [press] - The press that starts the drag.
 * @returns {void}
 */
export function lockSelection(press) {
	lockCount += 1;
	if (lockCount === 1) {
		const root = globalThis.document.documentElement;
		previousUserSelect = root.style.userSelect;
		previousWebkitUserSelect = root.style.webkitUserSelect;
		root.style.userSelect = 'none';
		root.style.webkitUserSelect = 'none';
		globalThis.document.addEventListener('selectstart', vetoSelection);
	}
	armPressTree(press);
}
/**
 * Release one lock. The last release puts the root's user-select back and
 * lets every veto go.
 * @returns {void}
 */
export function unlockSelection() {
	if (lockCount === 0) {
		return;
	}
	lockCount -= 1;
	if (lockCount !== 0) {
		return;
	}
	const root = globalThis.document.documentElement;
	root.style.userSelect = previousUserSelect;
	root.style.webkitUserSelect = previousWebkitUserSelect;
	globalThis.document.removeEventListener('selectstart', vetoSelection);
	for (const tree of vetoTrees) {
		tree.removeEventListener('selectstart', vetoSelection, true);
	}
	vetoTrees.clear();
}
