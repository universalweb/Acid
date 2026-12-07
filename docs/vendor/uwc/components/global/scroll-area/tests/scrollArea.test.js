/*
 * ui-scroll-area — the bound and the edge fade.
 *
 * Two things had made this component look inert. The max-height was written to
 * the OUTER box and picked up by the scrolling viewport through
 * `max-block-size: inherit` — but max-block-size is not an inherited property,
 * so that only ever worked by copying a used value and broke the moment the
 * outer box was sized by anything else. And the box carried no edge fade, so
 * with thin themed scrollbars (hidden entirely on a trackpad until you move)
 * nothing signalled that the content continued.
 *
 * The fade is the shared `.scroll-fade` utility rather than a private mask, so
 * these tests assert the CLASS the component chooses; util-scroll-fade.css owns
 * what that class paints, and styles/tests/moduleParity.test.js keeps it loaded
 * in both the document and every shadow root.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { blockOf, blocksOf } from '../../../core/tests/cssBlocks.js';
GlobalRegistrator.register();
registerHooks({
	resolve(specifier, context, nextResolve) {
		if (specifier === 'webcomponent') {
			return {
				shortCircuit: true,
				url: new URL('../../../core/index.js', import.meta.url).href,
			};
		}
		return nextResolve(specifier, context);
	},
});
await import('../../../core/tests/happyDomRefShim.js');
await import('../../../core/tests/animationShim.js');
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
const {
	UIScrollArea, paddingSides,
} = await import('../index.js');
const { WebComponent } = await import('../../../core/index.js');
async function settle(domElement) {
	await Promise.resolve();
	if (domElement?.nextFrame) {
		await domElement.nextFrame();
	}
	await Promise.resolve();
}
async function mount(state) {
	const element = new UIScrollArea(state);
	document.body.append(element);
	await element.pendingConnect;
	await settle(element);
	return element;
}
function root(domElement) {
	return domElement.shadowRoot ?? domElement;
}
function scrollBox(element) {
	return root(element).querySelector('.scroll-area-viewport');
}
function fadeClasses(element) {
	return [...scrollBox(element).classList].filter(isFadeClass);
}
function isFadeClass(className) {
	return className.startsWith('scroll-fade');
}
// One property of the scrolling box's own inline style; '' when it is not set.
function inlineValue(element, property) {
	return scrollBox(element).style.getPropertyValue(property);
}
/* ── the bound lands on the element that scrolls ────────────────────────── */
test('max-height is written to the VIEWPORT, not the outer box', async () => {
	/*
	 * The regression: it used to sit on `.scroll-area` and reach the viewport
	 * via `max-block-size: inherit`, which is not how a non-inherited property
	 * behaves. The bound has to be on the overflow element itself.
	 */
	const element = await mount({
		maxHeight: '10rem',
	});
	assert.equal(inlineValue(element, 'max-block-size'), '10rem');
	assert.equal(root(element).querySelector('.scroll-area').hasAttribute('style'), false, 'the outer box carries no bound');
	element.remove();
});
test('a numeric max-height is treated as pixels', async () => {
	const element = await mount({
		maxHeight: 320,
	});
	assert.equal(inlineValue(element, 'max-block-size'), '320px');
	element.remove();
});
test('an empty max-height leaves the box unbounded rather than writing nothing-px', async () => {
	/* An empty declaration string means the spot writes NO style attribute at
	   all, so the check is "nothing bound", not "bound to an empty value". */
	for (const value of [
		'', null, false,
	]) {
		const element = await mount({
			maxHeight: value,
		});
		const style = scrollBox(element).getAttribute('style') ?? '';
		assert.equal(style.includes('max-block-size'), false, `maxHeight ${String(value)} must not bound the box`);
		element.remove();
	}
});
test('the CSS no longer tries to inherit the bound', () => {
	const css = readFileSync(fileURLToPath(new URL('../index.css', import.meta.url)), 'utf8');
	assert.equal(
		(/max-block-size:\s*inherit/).test(css),
		false,
		'max-block-size is not an inherited property; it cannot be handed down'
	);
});
/* ── the edge fade ──────────────────────────────────────────────────────── */
test('a vertical area fades both block edges by default', async () => {
	const element = await mount({});
	assert.deepEqual(fadeClasses(element), ['scroll-fade', 'scroll-fade-adaptive']);
	element.remove();
});
test('a horizontal area fades the INLINE axis for the same setting', async () => {
	/* .scroll-fade masks top/bottom; a sideways scroller needs left/right or the
	   fade appears on the axis that does not move. */
	const element = await mount({
		orientation: 'horizontal',
	});
	assert.deepEqual(fadeClasses(element), ['scroll-fade-inline', 'scroll-fade-adaptive']);
	element.remove();
});
test('single-edge fades follow the orientation too', async () => {
	const verticalEnd = await mount({
		fade: 'end',
	});
	assert.deepEqual(fadeClasses(verticalEnd), ['scroll-fade-end', 'scroll-fade-adaptive']);
	verticalEnd.remove();
	const horizontalEnd = await mount({
		orientation: 'horizontal',
		fade: 'end',
	});
	assert.deepEqual(fadeClasses(horizontalEnd), ['scroll-fade-inline-end', 'scroll-fade-adaptive'], 'inline axis, trailing edge');
	horizontalEnd.remove();
	const horizontalStart = await mount({
		orientation: 'horizontal',
		fade: 'start',
	});
	assert.deepEqual(fadeClasses(horizontalStart), ['scroll-fade-inline-start', 'scroll-fade-adaptive']);
	horizontalStart.remove();
});
test('fade none opts out entirely', async () => {
	const element = await mount({
		fade: 'none',
	});
	assert.deepEqual(fadeClasses(element), []);
	element.remove();
});
test('the fade follows a runtime orientation change', async () => {
	const element = await mount({});
	assert.deepEqual(fadeClasses(element).sort(), ['scroll-fade', 'scroll-fade-adaptive']);
	element.state.orientation = 'horizontal';
	await settle(element);
	assert.deepEqual(fadeClasses(element).sort(), ['scroll-fade-adaptive', 'scroll-fade-inline']);
	element.remove();
});
test('EVERY fade variant is self-sufficient in the utility', () => {
	/*
	 * The directional classes carried only a mask-image; the size token and the
	 * mask-size / mask-repeat plumbing lived on the base `.scroll-fade` alone.
	 * So `class="scroll-fade-inline"` on its own computed to NO mask — the utility
	 * looked broken unless you happened to add both classes.
	 */
	const css = readFileSync(
		fileURLToPath(new URL('../../../core/styles/modules/util-scroll-fade.css', import.meta.url)),
		'utf8'
	);
	for (const variant of [
		'.scroll-fade-inline',
		'.scroll-fade-start',
		'.scroll-fade-end',
		'.scroll-fade-inline-start',
		'.scroll-fade-inline-end',
	]) {
		assert.notEqual(css.indexOf(variant), -1, `${variant} should exist`);
		/*
		 * Every variant must reach the plumbing — either by being named in the
		 * shared block that declares mask-size / mask-repeat, or by declaring it
		 * itself. A variant that only sets mask-image computes to NO mask.
		 */
		assert.equal(hasPlumbing(css, variant), true, `${variant} must carry mask-size + mask-repeat`);
	}
});
function hasPlumbing(css, selector) {
	/* Any rule that names the selector. The first mention can be a direction group. */
	let from = 0;
	while (from < css.length) {
		const start = css.indexOf(selector, from);
		if (start < 0) {
			return false;
		}
		const blockEnd = css.indexOf('}', start);
		if (blockEnd < 0) {
			return false;
		}
		const block = css.slice(start, blockEnd);
		if (block.includes('mask-repeat') && block.includes('mask-size')) {
			return true;
		}
		from = blockEnd + 1;
	}
	return false;
}
test('the orientation flag still reaches the box for its overflow rules', async () => {
	const element = await mount({
		orientation: 'both',
	});
	assert.equal(root(element).querySelector('.scroll-area').getAttribute('data-orientation'), 'both');
	element.remove();
});
/* ── the wheel hand-off ─────────────────────────────────────────────────── */
test('scrollChain marks the scrolling box, and the core rule hands the block wheel on at either end', async () => {
	const element = await mount({
		orientation: 'both',
	});
	assert.equal(scrollBox(element).hasAttribute('data-scroll-chain'), false, 'off by default: the box keeps the wheel while it overflows');
	element.state.scrollChain = true;
	await settle(element);
	assert.equal(scrollBox(element).hasAttribute('data-scroll-chain'), true);
	element.state.scrollChain = false;
	await settle(element);
	assert.equal(scrollBox(element).hasAttribute('data-scroll-chain'), false);
	element.remove();
	/*
	 * The containment is a custom property the frame animates, so a value set
	 * on the host never reaches the box. The hand-off is a plain declaration on
	 * the box, in the last layer.
	 */
	const util = readFileSync(fileURLToPath(new URL('../../../core/styles/modules/util-scroll-fade.css', import.meta.url)), 'utf8');
	assert.equal((/@layer uwc\.util\s*\{[\s\S]*\[data-scroll-chain\]\s*\{\s*overscroll-behavior-block:\s*auto;\s*\}/).test(util), true);
});
/* ── the adaptive fade ──────────────────────────────────────────────────── */
test('adaptiveFade adds the adaptive modifier beside the edge fade, and fade none draws nothing', async () => {
	const element = await mount({
		adaptiveFade: true,
	});
	assert.deepEqual(fadeClasses(element), [
		'scroll-fade',
		'scroll-fade-adaptive',
	]);
	element.state.fade = 'end';
	await settle(element);
	assert.deepEqual(fadeClasses(element).sort(), [
		'scroll-fade-adaptive',
		'scroll-fade-end',
	]);
	element.state.fade = 'none';
	await settle(element);
	assert.deepEqual(fadeClasses(element), []);
	element.state.fade = 'both';
	element.state.adaptiveFade = false;
	await settle(element);
	assert.deepEqual(fadeClasses(element), ['scroll-fade']);
	element.remove();
});
test('every edge reads its strength, and the adaptive modifier rides the scroll timeline', () => {
	const css = readFileSync(
		fileURLToPath(new URL('../../../core/styles/modules/util-scroll-fade.css', import.meta.url)),
		'utf8'
	);
	assert.equal(css.includes('transparent'), false, 'a hard transparent edge ignores the strength');
	assert.equal((css.match(/var\(--scroll-fade-start-strength, 1\)/g) || []).length, 4);
	assert.equal((css.match(/var\(--scroll-fade-end-strength, 1\)/g) || []).length, 4);
	const supports = css.slice(css.indexOf('@supports (animation-timeline: scroll())'));
	/*
	 * A strength is its edge's level times the overflowing flag. A ramp finishes, and a
	 * finished animation keeps a value on a box that stopped overflowing. The flag's range
	 * ends past the end of the scroll, so it never finishes and is 0 on such a box.
	 */
	assert.match(supports, /\.scroll-fade-adaptive \{\s*--scroll-fade-start-strength: calc\(var\(--scroll-fade-start-level, 0\) \* var\(--scroll-fade-overflowing, 0\)\);\s*--scroll-fade-end-strength: calc\(var\(--scroll-fade-end-level, 0\) \* var\(--scroll-fade-overflowing, 0\)\);/);
	assert.match(supports, /animation:\s*uwc-scroll-fade-overflowing linear both,\s*uwc-scroll-fade-start linear both,\s*uwc-scroll-fade-end linear both;/);
	assert.match(supports, /animation-timeline: scroll\(self block\), scroll\(self block\), scroll\(self block\);/);
	assert.match(supports, /animation-timeline: scroll\(self inline\), scroll\(self inline\), scroll\(self inline\);/);
	assert.match(supports, /animation-range:\s*0% 200%,\s*0 var\(--scroll-fade-ramp, 4rem\),\s*calc\(100% - var\(--scroll-fade-ramp, 4rem\)\) 100%;/);
	assert.match(css, /@keyframes uwc-scroll-fade-overflowing \{\s*from,\s*to \{\s*--scroll-fade-overflowing: 1;/);
	assert.match(css, /@keyframes uwc-scroll-fade-start \{\s*from \{\s*--scroll-fade-start-level: 0;\s*\}\s*to \{\s*--scroll-fade-start-level: 1;/);
	assert.match(css, /@keyframes uwc-scroll-fade-end \{\s*from \{\s*--scroll-fade-end-level: 1;\s*\}\s*to \{\s*--scroll-fade-end-level: 0;/);
	const properties = readFileSync(
		fileURLToPath(new URL('../../../core/styles/modules/properties.css', import.meta.url)),
		'utf8'
	);
	assert.match(properties, /@property --scroll-fade-start-strength \{\s*syntax: '<number>';\s*inherits: false;\s*initial-value: 1;/);
	assert.match(properties, /@property --scroll-fade-end-strength \{\s*syntax: '<number>';\s*inherits: false;\s*initial-value: 1;/);
	// What the adaptive modifier animates rests at 0, so a box that never overflowed has no fade.
	const animated = [
		'--scroll-fade-start-level',
		'--scroll-fade-end-level',
		'--scroll-fade-overflowing',
	];
	const animatedCount = animated.length;
	for (let index = 0; index < animatedCount; index += 1) {
		assert.match(properties, new RegExp(`@property ${animated[index]} \\{\\s*syntax: '<number>';\\s*inherits: false;\\s*initial-value: 0;`));
	}
});
test('without scroll timelines the adaptive fade reads the edges that can still scroll', async () => {
	const engineHas = UIScrollArea.scrollTimelines;
	UIScrollArea.scrollTimelines = false;
	const element = await mount({
		adaptiveFade: true,
	});
	assert.equal(element.fadesByEdge(), true);
	assert.equal(Boolean(element.blockScroller?.node), true, 'the scrolling box is read');
	assert.equal(arrowsOf(element).length, 0, 'no arrow is drawn for it');
	giveMetrics(element, {
		clientHeight: 100,
		scrollHeight: 400,
		scrollTop: 0,
	});
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'block-end', 'at the start only the end can scroll');
	// fade none leaves no edge to follow, so nothing listens.
	element.state.fade = 'none';
	await settle(element);
	await settle(element);
	assert.equal(element.fadesByEdge(), false);
	assert.equal(element.blockScroller.node === null, true);
	assert.equal(element.hasAttribute('data-can-scroll'), false);
	element.remove();
	// With scroll timelines the utility's own ramp runs, and nothing listens.
	UIScrollArea.scrollTimelines = true;
	const timed = await mount({
		adaptiveFade: true,
	});
	assert.equal(timed.fadesByEdge(), false);
	assert.equal(timed.blockScroller, null);
	assert.equal(timed.sizeWatch, null);
	timed.remove();
	UIScrollArea.scrollTimelines = engineHas;
});
test('the sheet drops an adaptive fade at an edge that cannot scroll, only where there are no scroll timelines', () => {
	const css = readFileSync(fileURLToPath(new URL('../index.css', import.meta.url)), 'utf8');
	const gate = css.indexOf('@supports not (animation-timeline: scroll())');
	assert.equal(gate > 0, true);
	const gated = css.slice(gate);
	assert.match(gated, /:host\(:not\(\[data-can-scroll~='block-start'\]\)\) \.scroll-fade-adaptive:is\(\.scroll-fade, \.scroll-fade-start\) \{\s*--scroll-fade-start-strength: 0;/);
	assert.match(gated, /:host\(:not\(\[data-can-scroll~='block-end'\]\)\) \.scroll-fade-adaptive:is\(\.scroll-fade, \.scroll-fade-end\) \{\s*--scroll-fade-end-strength: 0;/);
	assert.match(gated, /:host\(:not\(\[data-can-scroll~='inline-start'\]\)\) \.scroll-fade-adaptive:is\(\.scroll-fade-inline, \.scroll-fade-inline-start\) \{\s*--scroll-fade-start-strength: 0;/);
	assert.match(gated, /:host\(:not\(\[data-can-scroll~='inline-end'\]\)\) \.scroll-fade-adaptive:is\(\.scroll-fade-inline, \.scroll-fade-inline-end\) \{\s*--scroll-fade-end-strength: 0;/);
	// The step is eased: the two strengths are registered numbers.
	assert.match(gated, /\.scroll-fade-adaptive \{\s*transition:\s*--scroll-fade-start-strength [^;]*,\s*--scroll-fade-end-strength [^;]*;/);
});
test('a sized host hands its size to the viewport', () => {
	const css = readFileSync(fileURLToPath(new URL('../index.css', import.meta.url)), 'utf8');
	assert.match(css, /:host \{\s*display: flex;\s*flex-direction: column;\s*min-block-size: 0;/);
	assert.match(css, /\.scroll-area-viewport \{\s*flex: 1 1 auto;\s*min-block-size: 0;/);
});
test('scrollPaddingStart keeps room clear at the start, beside the bound; empty keeps none', async () => {
	const element = await mount({
		maxHeight: '10rem',
		scrollPaddingStart: '3rem',
	});
	assert.equal(inlineValue(element, 'max-block-size'), '10rem');
	assert.equal(inlineValue(element, 'scroll-padding-block-start'), '3rem');
	element.state.scrollPaddingStart = 48;
	await settle(element);
	assert.equal(inlineValue(element, 'max-block-size'), '10rem');
	assert.equal(inlineValue(element, 'scroll-padding-block-start'), '48px');
	element.state.scrollPaddingStart = '';
	element.state.maxHeight = '';
	await settle(element);
	assert.equal(scrollBox(element).getAttribute('style') ?? '', '');
	element.remove();
});
test('the bound and the room are the only inline styles the area writes: another one on the box is left alone', async () => {
	/*
	 * The box also carries what a helper writes on it (the grab cursor). The
	 * binding sets its own two properties one by one, so a new bound never
	 * replaces the whole attribute.
	 */
	const element = await mount({
		maxHeight: '10rem',
	});
	const box = scrollBox(element);
	box.style.cursor = 'grab';
	element.state.maxHeight = '20rem';
	await settle(element);
	assert.equal(inlineValue(element, 'max-block-size'), '20rem');
	assert.equal(box.style.cursor, 'grab');
	element.state.maxHeight = '';
	await settle(element);
	assert.equal(inlineValue(element, 'max-block-size'), '');
	assert.equal(box.style.cursor, 'grab');
	element.remove();
});
/* ── padding ────────────────────────────────────────────────────────────── */
const AREA_CSS = readFileSync(fileURLToPath(new URL('../index.css', import.meta.url)), 'utf8');
test('the slot sits in the content box, inside the scrolling box', async () => {
	const element = await mount();
	const content = scrollBox(element).querySelector(':scope > .scroll-area-content');
	assert.equal(Boolean(content), true);
	assert.equal(scrollBox(element).hasAttribute('data-padded'), false, 'flush by default');
	assert.equal(content.querySelector(':scope > slot') === element.refs.slot, true);
	assert.equal(scrollBox(element).children.length, 1);
	element.remove();
});
test('adaptiveFade is on by default', async () => {
	const element = await mount();
	assert.equal(element.state.adaptiveFade, true);
	assert.equal(fadeClasses(element).includes('scroll-fade-adaptive'), true);
	element.remove();
});
test('paddingSides reads one, two, three and four values like the CSS shorthand', () => {
	assert.equal(paddingSides(''), null);
	assert.equal(paddingSides(undefined), null);
	assert.equal(paddingSides('none'), null, 'every side zero keeps no room');
	assert.equal(paddingSides('0 0px'), null);
	assert.equal(paddingSides(0), null);
	assert.deepEqual(paddingSides(12), {
		blockStart: '12px',
		inlineEnd: '12px',
		blockEnd: '12px',
		inlineStart: '12px',
	});
	assert.deepEqual(paddingSides('md'), {
		blockStart: 'var(--space-4, 0.75rem)',
		inlineEnd: 'var(--space-4, 0.75rem)',
		blockEnd: 'var(--space-4, 0.75rem)',
		inlineStart: 'var(--space-4, 0.75rem)',
	});
	assert.deepEqual(paddingSides('lg sm'), {
		blockStart: 'var(--space-6, 1.25rem)',
		inlineEnd: 'var(--space-3, 0.5rem)',
		blockEnd: 'var(--space-6, 1.25rem)',
		inlineStart: 'var(--space-3, 0.5rem)',
	});
	assert.deepEqual(paddingSides('md sm lg'), {
		blockStart: 'var(--space-4, 0.75rem)',
		inlineEnd: 'var(--space-3, 0.5rem)',
		blockEnd: 'var(--space-6, 1.25rem)',
		inlineStart: 'var(--space-3, 0.5rem)',
	});
	assert.deepEqual(paddingSides('md sm lg xs'), {
		blockStart: 'var(--space-4, 0.75rem)',
		inlineEnd: 'var(--space-3, 0.5rem)',
		blockEnd: 'var(--space-6, 1.25rem)',
		inlineStart: 'var(--space-2, 0.25rem)',
	});
	assert.deepEqual(paddingSides('1.5rem 0'), {
		blockStart: '1.5rem',
		inlineEnd: '0',
		blockEnd: '1.5rem',
		inlineStart: '0',
	});
	assert.deepEqual(paddingSides('calc(1rem + 2px) var(--space-7, 1.5rem)'), {
		blockStart: 'calc(1rem + 2px)',
		inlineEnd: 'var(--space-7, 1.5rem)',
		blockEnd: 'calc(1rem + 2px)',
		inlineStart: 'var(--space-7, 1.5rem)',
	}, 'a space inside parentheses does not split a value');
	assert.equal(paddingSides('md sm lg xs xl'), null, 'five values is not a shorthand');
});
test('padding writes one property per side on the scrolling box and marks it padded', async () => {
	const element = await mount({
		padding: 'md sm',
	});
	const box = scrollBox(element);
	assert.equal(box.hasAttribute('data-padded'), true);
	assert.equal(inlineValue(element, '--scroll-area-padding-block-start'), 'var(--space-4, 0.75rem)');
	assert.equal(inlineValue(element, '--scroll-area-padding-inline-end'), 'var(--space-3, 0.5rem)');
	assert.equal(inlineValue(element, '--scroll-area-padding-block-end'), 'var(--space-4, 0.75rem)');
	assert.equal(inlineValue(element, '--scroll-area-padding-inline-start'), 'var(--space-3, 0.5rem)');
	element.state.padding = '';
	await settle(element);
	assert.equal(box.hasAttribute('data-padded'), false);
	assert.equal(inlineValue(element, '--scroll-area-padding-block-start'), '');
	assert.equal(inlineValue(element, '--scroll-area-padding-inline-start'), '');
	element.remove();
});
test('the sheet keeps the content flush until padding is set, and a faded or padded strip stays as wide as its content', () => {
	assert.equal(AREA_CSS.includes('fade-room'), false);
	assert.equal(AREA_CSS.includes('--scroll-area-room'), false);
	assert.match(AREA_CSS, /\.scroll-area-content \{\s*display: contents;\s*\}/);
	assert.match(AREA_CSS, /\.scroll-area-viewport\[data-padded\] > \.scroll-area-content \{\s*display: block;\s*padding-block: var\(--scroll-area-padding-block-start, 0\) var\(--scroll-area-padding-block-end, 0\);\s*padding-inline: var\(--scroll-area-padding-inline-start, 0\) var\(--scroll-area-padding-inline-end, 0\);/);
	assert.match(AREA_CSS, /\.scroll-area-viewport \{[^}]*scroll-padding-block:\s*calc\(var\(--scroll-area-padding-block-start, 0px\) \+ var\(--scroll-area-scroll-padding-block, 0px\)\)\s*calc\(var\(--scroll-area-padding-block-end, 0px\) \+ var\(--scroll-area-scroll-padding-block, 0px\)\);/);
	assert.match(AREA_CSS, /\.scroll-area-viewport:is\(\.scroll-fade-inline, \.scroll-fade-inline-start, \.scroll-fade-inline-end\) > \.scroll-area-content,\s*\.scroll-area:not\(\[data-orientation='vertical'\]\) \.scroll-area-viewport\[data-padded\] > \.scroll-area-content \{\s*display: block;\s*inline-size: max-content;/);
});
test('on paper a strip lays its content out at the page\'s width, so what can wrap does', () => {
	const printRules = blockOf(AREA_CSS, '@media print').body;
	assert.match(printRules, /\.scroll-area-viewport:is\(\.scroll-fade-inline, \.scroll-fade-inline-start, \.scroll-fade-inline-end\) > \.scroll-area-content,\s*\.scroll-area:not\(\[data-orientation='vertical'\]\) \.scroll-area-viewport\[data-padded\] > \.scroll-area-content,\s*\.scroll-area\[data-synthetic\]:not\(\[data-orientation='vertical'\]\) \.scroll-area-content \{\s*inline-size: auto;\s*\}/);
	assert.match(AREA_CSS, /\.scroll-area\[data-synthetic\]:not\(\[data-orientation='vertical'\]\) \.scroll-area-content \{\s*inline-size: max-content;/, 'the screen lays each of them out at the content\'s own width');
});
test('beside an edge, auto drops a finished arrow and its track; over an edge it only fades', () => {
	const collapse = AREA_CSS.match(/:host\(:not\(\[data-can-scroll~='inline-start'\]\)\) \.scroll-area\[data-arrows='auto'\]:not\(\[data-arrow-limit\]\)\[data-arrow-placement='edges'\] \[data-edge='inline-start'\],[^{]*\{\s*([^}]*)\}/);
	assert.ok(collapse, 'the edges rule exists');
	assert.match(collapse[1], /^display: none;/);
	const fade = AREA_CSS.match(/:host\(:not\(\[data-can-scroll~='inline-start'\]\)\) \.scroll-area\[data-arrows='auto'\]:not\(\[data-arrow-limit\]\)\[data-arrow-placement='overlay'\] \[data-edge='inline-start'\],[^{]*\{\s*([^}]*)\}/);
	assert.ok(fade, 'the overlay rule exists');
	assert.match(fade[1], /^opacity: 0;\s*scale: 0\.6;\s*visibility: hidden;/);
});
/* ── arrows ─────────────────────────────────────────────────────────────── */
function frameOf(element) {
	return root(element).querySelector('.scroll-area');
}
function groupOf(element) {
	return root(element).querySelector('.scroll-area-arrows');
}
function arrowsOf(element) {
	return [...root(element).querySelectorAll('ui-arrow-button')];
}
function directionOf(arrow) {
	return arrow.state.direction;
}
function edgeOf(cell) {
	return cell.getAttribute('data-edge');
}
/*
 * What the frame holds, in page order, which is the order Tab meets it: each
 * loose arrow by its edge, the scrolling box as 'box', and a bar with the
 * edges it holds.
 */
function pageOrder(element) {
	const box = scrollBox(element);
	const order = [];
	const children = [...frameOf(element).children];
	const childCount = children.length;
	for (let index = 0; index < childCount; index += 1) {
		const child = children[index];
		if (child === box) {
			order.push('box');
		} else if (child.classList.contains('scroll-area-arrows')) {
			order.push(`bar(${[...child.children].map(edgeOf).join(' ')})`);
		} else {
			order.push(edgeOf(child));
		}
	}
	return order;
}
// One frame, then the patch the frame's state writes ask for.
async function nextRead(element) {
	await element.nextFrame();
	await settle(element);
	await settle(element);
}
/*
 * happy-dom lays nothing out, so the scrolling box is given its metrics. Its
 * scrollTo moves the offset at once and records what it was asked for.
 */
function giveMetrics(element, metrics) {
	const box = scrollBox(element);
	const asked = [];
	const fields = {
		clientWidth: 0,
		clientHeight: 0,
		scrollWidth: 0,
		scrollHeight: 0,
		scrollLeft: 0,
		scrollTop: 0,
		clientLeft: 0,
		clientTop: 0,
		...metrics,
	};
	const keys = Object.keys(fields);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		Object.defineProperty(box, keys[index], {
			configurable: true,
			writable: true,
			value: fields[keys[index]],
		});
	}
	box.getBoundingClientRect = function boxRect() {
		return {
			left: 0,
			top: 0,
			right: box.clientWidth,
			bottom: box.clientHeight,
			width: box.clientWidth,
			height: box.clientHeight,
		};
	};
	box.scrollTo = function recordedScrollTo(spec) {
		asked.push(spec);
		if (spec.left !== undefined) {
			box.scrollLeft = spec.left;
		}
		if (spec.top !== undefined) {
			box.scrollTop = spec.top;
		}
	};
	return asked;
}
// Slotted items in a row or a column, each `size` long, drawn where the box has scrolled them to.
function addItems(element, count, size, block, rtl) {
	const box = scrollBox(element);
	const items = [];
	for (let index = 0; index < count; index += 1) {
		const item = document.createElement('div');
		item.className = 'item';
		const start = index * size;
		item.getBoundingClientRect = function itemRect() {
			if (block) {
				const edge = start - box.scrollTop;
				return {
					left: 0,
					top: edge,
					right: 100,
					bottom: edge + size,
					width: 100,
					height: size,
				};
			}
			const left = rtl ? box.clientWidth - start - size - box.scrollLeft : start - box.scrollLeft;
			return {
				left,
				top: 0,
				right: left + size,
				bottom: 40,
				width: size,
				height: 40,
			};
		};
		element.append(item);
		items.push(item);
	}
	return items;
}
async function scrolled(element) {
	scrollBox(element).dispatchEvent(new Event('scroll'));
	await nextRead(element);
}
// The scrolling box's scroll-padding on one axis, as a sheet or an owner would set it.
function giveRoom(element, start, end, block) {
	const style = scrollBox(element).style;
	const axis = block ? 'block' : 'inline';
	style.setProperty(`scroll-padding-${axis}-start`, start);
	style.setProperty(`scroll-padding-${axis}-end`, end);
}
test('with arrows off the frame is a column holding only the scrolling box, and nothing listens', async () => {
	const element = await mount({});
	const frame = frameOf(element);
	assert.equal(frame.getAttribute('data-direction'), 'column');
	assert.equal(frame.hasAttribute('data-grid'), false);
	assert.equal(frame.hasAttribute('data-arrows'), false);
	assert.equal(frame.hasAttribute('data-arrow-placement'), false);
	assert.equal(frame.hasAttribute('data-arrow-align'), false);
	assert.equal(frame.hasAttribute('data-scrollbar'), false);
	assert.deepEqual(pageOrder(element), ['box'], 'no arrow, no bar');
	assert.equal(arrowsOf(element).length, 0);
	assert.equal(element.blockScroller, null);
	assert.equal(element.inlineScroller, null);
	assert.equal(element.sizeWatch, null);
	assert.equal(element.hasAttribute('data-can-scroll'), false);
	element.remove();
});
test('arrows draw the pair of the axis that scrolls, and both pairs when both do', async () => {
	const vertical = await mount({
		arrows: 'auto',
	});
	const frame = frameOf(vertical);
	assert.equal(frame.hasAttribute('data-direction'), false, 'a grid once it places arrows');
	assert.equal(frame.hasAttribute('data-grid'), true);
	assert.equal(frame.getAttribute('data-arrows'), 'auto');
	assert.equal(frame.getAttribute('data-arrow-placement'), 'overlay');
	assert.equal(frame.getAttribute('data-arrow-align'), 'center');
	assert.deepEqual(arrowsOf(vertical).map(directionOf), [
		'up',
		'down',
	]);
	vertical.remove();
	const horizontal = await mount({
		arrows: 'always',
		orientation: 'horizontal',
	});
	assert.equal(frameOf(horizontal).getAttribute('data-arrows'), 'always');
	assert.deepEqual(arrowsOf(horizontal).map(directionOf), [
		'start',
		'end',
	]);
	horizontal.remove();
	const both = await mount({
		arrows: 'auto',
		orientation: 'both',
	});
	assert.deepEqual(arrowsOf(both).map(directionOf), [
		'start',
		'up',
		'end',
		'down',
	]);
	both.remove();
});
test('Tab meets the arrows that scroll back, then the content, then the arrows that scroll on', async () => {
	const element = await mount({
		arrows: 'always',
		orientation: 'both',
	});
	const loose = [
		'inline-start',
		'block-start',
		'box',
		'inline-end',
		'block-end',
	];
	const bar = 'bar(inline-start inline-end block-start block-end)';
	assert.deepEqual(pageOrder(element), loose, 'over an edge');
	const built = arrowsOf(element);
	element.state.arrowPlacement = 'edges';
	await settle(element);
	assert.deepEqual(pageOrder(element), loose, 'beside an edge');
	element.state.arrowPlacement = 'top';
	await settle(element);
	assert.deepEqual(pageOrder(element), [
		bar,
		'box',
	], 'a bar above comes first');
	element.state.arrowPlacement = 'bottom';
	await settle(element);
	assert.deepEqual(pageOrder(element), [
		'box',
		bar,
	], 'a bar below comes last');
	element.state.arrowPlacement = 'start';
	await settle(element);
	assert.deepEqual(pageOrder(element), [
		bar,
		'box',
	]);
	element.state.arrowPlacement = 'end';
	await settle(element);
	assert.deepEqual(pageOrder(element), [
		'box',
		bar,
	]);
	element.state.arrowPlacement = 'overlay';
	await settle(element);
	assert.deepEqual(pageOrder(element), loose, 'and back');
	const moved = arrowsOf(element);
	assert.equal(moved.length, 4);
	assert.equal(moved.every((arrow) => {
		return built.includes(arrow);
	}), true, 'the same four arrows, moved and never rebuilt');
	element.state.orientation = 'horizontal';
	await settle(element);
	assert.deepEqual(pageOrder(element), [
		'inline-start',
		'box',
		'inline-end',
	]);
	element.remove();
});
test('an arrow still scrolls after its placement moved it', async () => {
	const element = await mount({
		arrows: 'always',
		orientation: 'horizontal',
	});
	const asked = giveMetrics(element, {
		clientWidth: 200,
		scrollWidth: 900,
	});
	await scrolled(element);
	element.state.arrowPlacement = 'bottom';
	await settle(element);
	await settle(element);
	const [
		back,
		forward,
	] = arrowsOf(element);
	assert.equal(directionOf(back), 'start');
	assert.equal(back.state.disabled, true);
	assert.equal(forward.state.disabled, false);
	forward.handleActivate();
	assert.equal(asked[0].left, 200);
	await scrolled(element);
	assert.equal(back.state.disabled, false, 'and the edges still reach it');
	element.state.arrowPlacement = 'overlay';
	await settle(element);
	await settle(element);
	arrowsOf(element)[0].handleActivate();
	assert.equal(asked[1].left, 0);
	element.remove();
});
test('an unknown arrows value draws none, and turning arrows on later builds them', async () => {
	const element = await mount({
		arrows: 'sometimes',
	});
	assert.equal(arrowsOf(element).length, 0);
	assert.equal(frameOf(element).getAttribute('data-direction'), 'column');
	element.state.arrows = 'auto';
	await settle(element);
	await settle(element);
	assert.equal(arrowsOf(element).length, 2);
	assert.equal(frameOf(element).hasAttribute('data-grid'), true);
	assert.equal(Boolean(element.blockScroller?.node), true, 'and the box is listened to');
	element.remove();
});
test('over or beside an edge the arrows are loose; a bar is a named group laid out by the vocabulary', async () => {
	const element = await mount({
		arrows: 'always',
		orientation: 'horizontal',
	});
	assert.equal(Boolean(groupOf(element)), false, 'no group over an edge');
	assert.equal(arrowsOf(element)[0].parentElement.parentElement === frameOf(element), true, 'each cell is the frame\'s own item');
	element.state.arrowPlacement = 'edges';
	await settle(element);
	assert.equal(frameOf(element).getAttribute('data-arrow-placement'), 'edges');
	assert.equal(Boolean(groupOf(element)), false, 'nor beside one');
	element.state.arrowPlacement = 'top';
	await settle(element);
	const group = groupOf(element);
	assert.equal(frameOf(element).getAttribute('data-arrow-placement'), 'top');
	assert.equal(frameOf(element).getAttribute('data-arrow-align'), 'end', 'a bar puts its pair at the end');
	assert.equal(group.getAttribute('role'), 'group');
	assert.equal(group.getAttribute('aria-label'), 'Scroll');
	assert.equal(group.getAttribute('data-direction'), 'row');
	assert.equal(group.getAttribute('data-gap'), 'xs');
	assert.equal(group.getAttribute('data-justify'), 'end');
	assert.equal(group.getAttribute('data-align'), 'center');
	element.state.arrowPlacement = 'start';
	element.state.arrowAlign = 'center';
	await settle(element);
	assert.equal(group.getAttribute('data-direction'), 'column', 'a side bar stacks');
	assert.equal(group.getAttribute('data-justify'), 'center');
	element.state.arrowPlacement = 'somewhere';
	await settle(element);
	assert.equal(frameOf(element).getAttribute('data-arrow-placement'), 'overlay');
	assert.equal(Boolean(groupOf(element)), false, 'the bar leaves with its placement');
	element.remove();
});
test('the arrows take the size, variant, shape and names asked for', async () => {
	const element = await mount({
		arrows: 'always',
		arrowSize: 'md',
		arrowVariant: 'solid',
		arrowShape: 'square',
		arrowLabels: {
			up: 'Earlier',
		},
	});
	const [
		up,
		down,
	] = arrowsOf(element);
	assert.equal(up.state.size, 'md');
	assert.equal(up.state.variant, 'solid');
	assert.equal(up.state.circle, false);
	assert.equal(frameOf(element).getAttribute('data-arrow-shape'), 'square');
	assert.equal(up.state.tooltip, 'Earlier');
	assert.equal(down.state.tooltip, 'Scroll down', 'a missing name keeps its default');
	const shapes = [
		[
			'circle',
			'circle',
			true,
		],
		[
			'rounded',
			'rounded',
			false,
		],
		[
			'square',
			'square',
			false,
		],
		[
			'open',
			'open',
			true,
		],
		[
			'blob',
			'circle',
			true,
		],
	];
	const shapeCount = shapes.length;
	for (let index = 0; index < shapeCount; index += 1) {
		const row = shapes[index];
		element.state.arrowShape = row[0];
		await settle(element);
		assert.equal(frameOf(element).getAttribute('data-arrow-shape'), row[1], row[0]);
		assert.equal(up.state.circle, row[2], row[0]);
		assert.equal(down.state.circle, row[2], row[0]);
	}
	element.remove();
	const plain = await mount({
		arrows: 'always',
		orientation: 'horizontal',
	});
	const [
		back,
		forward,
	] = arrowsOf(plain);
	assert.equal(back.state.size, 'sm');
	assert.equal(back.state.variant, 'ghost');
	assert.equal(back.state.circle, true);
	assert.equal(back.state.tooltip, 'Scroll back');
	assert.equal(forward.state.tooltip, 'Scroll forward');
	assert.equal(frameOf(plain).getAttribute('data-arrow-shape'), 'circle');
	plain.remove();
});
test('the sheet sizes a rounded or square disc and lifts an open chevron with a shadow in the opposite tone', () => {
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-shape='rounded'\]\s*\{\s*--scroll-area-arrow-radius:\s*var\(--radius-md,\s*0\.5rem\);/);
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-shape='square'\]\s*\{\s*--scroll-area-arrow-radius:\s*0;/);
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-shape='open'\] \.scroll-area-arrow\s*\{\s*filter:\s*drop-shadow\(0 1px 2px light-dark\(oklch\(1 0 0 \/ 0\.9\), oklch\(0 0 0 \/ 0\.55\)\)\);\s*--arrow-button-disc:\s*transparent;\s*--arrow-button-glass:\s*none;/);
});
test('auto arrows stay off when nothing overflows, even with a stale offset', async () => {
	const element = await mount({
		orientation: 'horizontal',
		arrows: 'auto',
	});
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 300,
		scrollLeft: 40,
	});
	await scrolled(element);
	assert.equal(element.hasAttribute('data-can-scroll'), false);
	assert.equal(element.state.canScrollInlineStart, false);
	assert.equal(element.state.canScrollInlineEnd, false);
	element.remove();
});
test('a motion that overflows only while it runs does not leave the arrows up', async () => {
	const element = await mount({
		orientation: 'horizontal',
		arrows: 'auto',
	});
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 300,
		scrollLeft: 0,
	});
	await scrolled(element);
	const box = scrollBox(element);
	box.scrollWidth = 480;
	box.scrollLeft = 40;
	const listeners = new Map();
	const motion = {
		playState: 'running',
		effect: {
			getComputedTiming() {
				return {
					iterations: 1,
					activeDuration: 200,
				};
			},
		},
		addEventListener(type, handler) {
			listeners.set(type, handler);
		},
		removeEventListener(type) {
			listeners.delete(type);
		},
	};
	element.noteMotion([motion]);
	await scrolled(element);
	assert.equal(element.hasAttribute('data-can-scroll'), false, 'the read waits for the motion');
	box.scrollWidth = 300;
	box.scrollLeft = 0;
	motion.playState = 'finished';
	const finish = listeners.get('finish');
	finish({
		currentTarget: motion,
	});
	await nextRead(element);
	assert.equal(element.hasAttribute('data-can-scroll'), false);
	element.remove();
});
test('the box says which edges can scroll: arrows enable, the host lists them, one event reports them', async () => {
	const element = await mount({
		arrows: 'always',
	});
	const reports = [];
	element.addEventListener('scroll-area:edges', (domEvent) => {
		reports.push(domEvent.detail.data);
	});
	const box = scrollBox(element);
	giveMetrics(element, {
		clientHeight: 100,
		scrollHeight: 400,
	});
	const [
		up,
		down,
	] = arrowsOf(element);
	assert.equal(up.state.disabled, true, 'nothing is known before the first read');
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'block-end');
	assert.equal(up.state.disabled, true);
	assert.equal(down.state.disabled, false);
	assert.deepEqual(reports, [
		{
			canScrollInlineStart: false,
			canScrollInlineEnd: false,
			canScrollBlockStart: false,
			canScrollBlockEnd: true,
		},
	]);
	box.scrollTop = 120;
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'block-start block-end');
	assert.equal(up.state.disabled, false);
	box.scrollTop = 300;
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'block-start');
	assert.equal(down.state.disabled, true);
	assert.equal(reports.length, 3);
	await scrolled(element);
	assert.equal(reports.length, 3, 'no report while nothing changed');
	box.scrollHeight = 100;
	box.scrollTop = 0;
	await scrolled(element);
	assert.equal(element.hasAttribute('data-can-scroll'), false, 'a box that fits lists no edge');
	element.remove();
});
test('arrowLimit sets what an arrow does at a reached edge; empty or unknown keeps each placement\'s own way', async () => {
	const cases = [
		[
			'',
			true,
			false,
			false,
		],
		[
			'show',
			false,
			false,
			false,
		],
		[
			'dull',
			true,
			false,
			false,
		],
		[
			'disable',
			false,
			true,
			false,
		],
		[
			'hide',
			true,
			false,
			false,
		],
		[
			'remove',
			true,
			false,
			true,
		],
		[
			'sideways',
			true,
			false,
			false,
		],
	];
	const caseCount = cases.length;
	for (let index = 0; index < caseCount; index += 1) {
		const [
			limit,
			disabled,
			inert,
			removed,
		] = cases[index];
		const element = await mount({
			arrows: 'always',
			arrowLimit: limit,
		});
		const limitName = limit || 'empty';
		assert.equal(element.arrowDisabled(false), disabled, `${limitName}: a finished arrow is disabled`);
		assert.equal(element.arrowInert(false), inert, `${limitName}: a finished arrow is inert`);
		assert.equal(element.arrowRemoved(false), removed, `${limitName}: a finished arrow leaves the DOM`);
		assert.equal(element.arrowDisabled(true) || element.arrowInert(true) || element.arrowRemoved(true), false, `${limitName}: an arrow that can scroll is untouched`);
		const known = limit !== '' && limit !== 'sideways';
		assert.equal(element.limitAttr(), known ? limit : undefined, `${limitName}: the box carries data-arrow-limit only for a known limit`);
		element.remove();
	}
});
test('beside its edges, a box resting at its end goes back to it when its own arrows change its size', async () => {
	const element = await mount({
		orientation: 'horizontal',
		arrows: 'auto',
		arrowPlacement: 'edges',
	});
	const box = scrollBox(element);
	const asked = giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1000,
		scrollLeft: 700,
	});
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'inline-start', 'resting at the end');
	// The start arrow arrives and takes its track: the box is narrower, so the end moved.
	box.clientWidth = 267;
	element.onContentResize();
	assert.deepEqual(asked.at(-1), {
		behavior: 'instant',
		left: 733,
	});
	assert.equal(box.scrollLeft, 733);
	// Scrolled away from the end, a resize leaves the offset alone.
	box.scrollLeft = 300;
	await scrolled(element);
	const before = asked.length;
	box.clientWidth = 300;
	element.onContentResize();
	assert.equal(asked.length, before);
	assert.equal(box.scrollLeft, 300);
	element.remove();
	// Over the edges an arrow takes no room, so nothing is held.
	const overlay = await mount({
		orientation: 'horizontal',
		arrows: 'auto',
	});
	const overlayBox = scrollBox(overlay);
	const overlayAsked = giveMetrics(overlay, {
		clientWidth: 300,
		scrollWidth: 1000,
		scrollLeft: 700,
	});
	await scrolled(overlay);
	overlayBox.clientWidth = 267;
	overlay.onContentResize();
	assert.equal(overlayAsked.length, 0);
	overlay.remove();
});
test('reportEdges tracks the edges with no arrow drawn, and stops when it is turned off', async () => {
	const element = await mount({
		reportEdges: true,
		orientation: 'horizontal',
	});
	assert.equal(arrowsOf(element).length, 0);
	assert.equal(frameOf(element).getAttribute('data-direction'), 'column');
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 900,
		scrollLeft: 100,
	});
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'inline-start inline-end');
	assert.equal(element.state.canScrollInlineStart, true);
	element.state.reportEdges = false;
	await settle(element);
	await settle(element);
	assert.equal(element.hasAttribute('data-can-scroll'), false);
	assert.equal(element.state.canScrollInlineStart, false);
	assert.equal(element.inlineScroller.node === null, true, 'nothing listens');
	element.remove();
});
test('a press scrolls one pane and lands on the first item that was not fully shown', async () => {
	const element = await mount({
		arrows: 'always',
		orientation: 'horizontal',
	});
	const asked = giveMetrics(element, {
		clientWidth: 350,
		scrollWidth: 1200,
	});
	addItems(element, 12, 100);
	await settle(element);
	await scrolled(element);
	const [
		back,
		forward,
	] = arrowsOf(element);
	forward.handleActivate();
	assert.equal(asked.length, 1);
	assert.equal(asked[0].left, 300, 'the fourth item was cut, so it becomes the first');
	assert.equal(asked[0].behavior, 'smooth');
	await scrolled(element);
	forward.handleActivate();
	assert.equal(asked[1].left, 600);
	await scrolled(element);
	back.handleActivate();
	assert.equal(asked[2].left, 250, 'back: the window ends where the old one began');
	element.remove();
});
test('step item scrolls by items, stepItems at a time', async () => {
	const element = await mount({
		arrows: 'always',
		step: 'item',
	});
	const asked = giveMetrics(element, {
		clientHeight: 350,
		scrollHeight: 1200,
	});
	addItems(element, 12, 100, true);
	await settle(element);
	await scrolled(element);
	const [
		up,
		down,
	] = arrowsOf(element);
	down.handleActivate();
	assert.equal(asked[0].top, 100);
	await scrolled(element);
	element.state.stepItems = 2;
	down.handleActivate();
	assert.equal(asked[1].top, 300);
	await scrolled(element);
	up.handleActivate();
	assert.equal(asked[2].top, 100);
	element.remove();
});
test('with no items a pane is exactly one view of the box', async () => {
	const element = await mount({
		arrows: 'always',
	});
	const asked = giveMetrics(element, {
		clientHeight: 200,
		scrollHeight: 900,
	});
	element.append('Only words, no elements.');
	await settle(element);
	await scrolled(element);
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[0].top, 200);
	element.remove();
});
test('an arrow press stops at the area, and answers itself: stepBy launches the arrow for a step no press made', async () => {
	const element = await mount({
		arrows: 'always',
	});
	giveMetrics(element, {
		clientHeight: 200,
		scrollHeight: 900,
	});
	await scrolled(element);
	const [
		up,
		down,
	] = arrowsOf(element);
	const launched = [];
	down.launch = function recordedLaunch() {
		launched.push('down');
	};
	up.launch = function recordedLaunch() {
		launched.push('up');
	};
	let leaked = 0;
	element.addEventListener('arrow-button:step', () => {
		leaked += 1;
	});
	down.handleActivate();
	assert.equal(leaked, 0);
	assert.deepEqual(launched, ['down'], 'the press launched it once, itself');
	await scrolled(element);
	element.stepBy(1);
	assert.deepEqual(launched, [
		'down',
		'down',
	], 'a step from the owner is answered too');
	await scrolled(element);
	element.stepBy(-1, 'block');
	assert.equal(launched[2], 'up');
	element.remove();
});
test('a lone slotted element is the track: its children are the items, read from layout offsets', async () => {
	const element = await mount({
		orientation: 'horizontal',
		itemSelector: '.item',
	});
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 800,
		scrollLeft: 50,
	});
	const track = document.createElement('div');
	track.getBoundingClientRect = function trackRect() {
		return {
			left: -40,
			top: 0,
			right: 760,
			bottom: 40,
			width: 800,
			height: 40,
		};
	};
	Object.defineProperty(track, 'clientLeft', {
		value: 2,
	});
	const mark = document.createElement('span');
	mark.className = 'indicator';
	track.append(mark);
	const items = [];
	for (let index = 0; index < 3; index += 1) {
		const item = document.createElement('div');
		item.className = 'item';
		Object.defineProperties(item, {
			offsetParent: {
				value: track,
			},
			offsetLeft: {
				value: index * 110,
			},
			offsetWidth: {
				value: 100,
			},
		});
		// A lifted item: its drawn box is not where its layout box is.
		item.getBoundingClientRect = function liftedRect() {
			return {
				left: 999,
				top: 0,
				right: 1200,
				bottom: 40,
				width: 201,
				height: 40,
			};
		};
		track.append(item);
		items.push(item);
	}
	element.append(track);
	await settle(element);
	const measured = element.measureItems('inline');
	assert.equal(measured.elements.length, 3, 'the mark does not match the selector');
	assert.equal(measured.elements.every((node, index) => {
		return node === items[index];
	}), true);
	assert.deepEqual(measured.boxes, [
		{
			offsetLeft: 12,
			offsetWidth: 100,
		},
		{
			offsetLeft: 122,
			offsetWidth: 100,
		},
		{
			offsetLeft: 232,
			offsetWidth: 100,
		},
	], 'the track starts 10 into the content, plus its 2 of border');
	element.remove();
});
test('loose slotted items are read from their drawn boxes, and one that draws no box is left out', async () => {
	const element = await mount({
		orientation: 'horizontal',
	});
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 900,
		scrollLeft: 150,
		clientLeft: 1,
	});
	const items = addItems(element, 3, 100);
	const hidden = document.createElement('div');
	element.append(hidden);
	await settle(element);
	const measured = element.measureItems('inline');
	assert.deepEqual(measured.elements, items);
	assert.deepEqual(measured.boxes.map((box) => {
		return box.offsetLeft;
	}), [
		-1,
		99,
		199,
	], 'from the padding edge of the box, with what has scrolled away added back');
	element.remove();
});
test('right to left measures from the right edge and scrolls with a negated offset', async () => {
	const element = await mount({
		arrows: 'always',
		orientation: 'horizontal',
	});
	const asked = giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1200,
	});
	scrollBox(element).style.direction = 'rtl';
	addItems(element, 12, 100, false, true);
	await settle(element);
	await scrolled(element);
	assert.equal(element.rtl, true, 'the direction is read with the edges, not once');
	assert.equal(element.inlineScroller.rtl, true);
	assert.deepEqual(element.measureItems('inline').boxes.slice(0, 3).map((box) => {
		return box.offsetLeft;
	}), [
		0,
		100,
		200,
	]);
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'inline-end');
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[0].left, -300, 'toward the end is a negative scrollLeft');
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'inline-start inline-end');
	element.remove();
});
test('scrollToItem brings an item into view; the first rests at the start and the last at the end', async () => {
	const element = await mount({
		orientation: 'horizontal',
	});
	const asked = giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1250,
		scrollLeft: 0,
	});
	const items = addItems(element, 12, 100);
	await settle(element);
	element.scrollToItem(items[5], 'nearest');
	assert.equal(asked[0].left, 300, 'the clipped item is pulled just into view');
	element.scrollToItem(items[5], 'nearest');
	assert.equal(asked.length, 1, 'an item already in view stays put');
	element.scrollToItem(items[8], 'center', 'instant');
	assert.equal(asked[1].left, 700);
	assert.equal(asked[1].behavior, 'instant');
	element.scrollToItem(items[11]);
	assert.equal(asked[2].left, 950, 'the last item rests at the very end');
	element.scrollToItem(items[0]);
	assert.equal(asked[3].left, 0);
	assert.equal(arrowsOf(element).length, 0, 'no arrows were needed for it');
	element.remove();
});
test('scrollToBox moves both axes in one scroll, and an axis in view or left out stays put', async () => {
	const element = await mount({
		orientation: 'both',
	});
	const asked = giveMetrics(element, {
		clientWidth: 300,
		clientHeight: 200,
		scrollWidth: 1200,
		scrollHeight: 900,
	});
	await settle(element);
	element.scrollToBox({
		inline: {
			start: 500,
			size: 100,
		},
		block: {
			start: 400,
			size: 50,
		},
	}, 'nearest');
	assert.equal(asked.length, 1, 'a smooth scroll ends the one in flight, so both axes ride one call');
	assert.equal(asked[0].left, 300);
	assert.equal(asked[0].top, 250);
	assert.equal(asked[0].behavior, 'smooth');
	assert.equal(element.stillAligned('inline'), true);
	assert.equal(element.stillAligned('block'), true);
	element.scrollToBox({
		inline: {
			start: 350,
			size: 100,
		},
		block: {
			start: 600,
			size: 50,
		},
	}, 'nearest', 'instant');
	assert.equal(asked.length, 2);
	assert.equal(Object.hasOwn(asked[1], 'left'), false, 'the inline stretch is already in view');
	assert.equal(asked[1].top, 450);
	assert.equal(asked[1].behavior, 'instant');
	element.scrollToSpan(0, 100, 'nearest', 'instant', 'inline');
	assert.equal(asked[2].left, 0);
	assert.equal(Object.hasOwn(asked[2], 'top'), false, 'one span moves one axis');
	element.remove();
});
test('scrollToEdge goes to an end', async () => {
	const element = await mount({});
	const asked = giveMetrics(element, {
		clientHeight: 200,
		scrollHeight: 900,
	});
	element.scrollToEdge(1);
	assert.equal(asked[0].top, 700);
	element.scrollToEdge(-1, 'block', 'instant');
	assert.equal(asked[1].top, 0);
	assert.equal(asked[1].behavior, 'instant');
	element.remove();
});
test('an arrow whose edge is reached hands its focus to the arrow that scrolls back', async () => {
	const element = await mount({
		arrows: 'always',
	});
	const box = scrollBox(element);
	giveMetrics(element, {
		clientHeight: 100,
		scrollHeight: 400,
		scrollTop: 150,
	});
	await scrolled(element);
	const [
		up,
		down,
	] = arrowsOf(element);
	const focused = [];
	down.matches = function holdsFocus(selector) {
		return selector === ':focus-within';
	};
	up.focus = function recordedFocus() {
		focused.push('up');
	};
	down.focus = function recordedFocus() {
		focused.push('down');
	};
	box.scrollTop = 300;
	await scrolled(element);
	assert.deepEqual(focused, ['up']);
	box.scrollTop = 0;
	await scrolled(element);
	assert.deepEqual(focused, ['up'], 'the arrow that did not hold focus hands nothing on');
	element.remove();
});
test('in a bar, auto hides the bar while nothing overflows', async () => {
	const element = await mount({
		arrows: 'auto',
		arrowPlacement: 'top',
	});
	assert.equal(groupOf(element) === null, true, 'nothing overflows, the bar is out');
	giveMetrics(element, {
		clientHeight: 100,
		scrollHeight: 400,
	});
	await scrolled(element);
	const group = groupOf(element);
	assert.equal(group !== null, true, 'overflow brings the bar in');
	element.state.arrows = 'always';
	scrollBox(element).scrollHeight = 100;
	await scrolled(element);
	assert.equal(groupOf(element) === group, true, 'always keeps it');
	element.state.arrows = 'auto';
	await scrolled(element);
	assert.equal(groupOf(element) === null, true, 'auto with nothing overflowing takes it out again');
	scrollBox(element).scrollHeight = 400;
	await scrolled(element);
	assert.equal(groupOf(element) === group, true, 'the same bar returns');
	element.remove();
});
test('turning arrows off, and leaving the page, stop the listening', async () => {
	const element = await mount({
		arrows: 'auto',
		orientation: 'both',
	});
	giveMetrics(element, {
		clientHeight: 100,
		scrollHeight: 400,
		clientWidth: 100,
		scrollWidth: 400,
	});
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'inline-end block-end');
	const inline = element.inlineScroller;
	const block = element.blockScroller;
	assert.equal(inline.node === scrollBox(element), true);
	assert.equal(block.axis, 'block');
	element.state.orientation = 'vertical';
	await settle(element);
	await settle(element);
	assert.equal(Boolean(inline.node), false, 'the axis that no longer scrolls is let go');
	assert.equal(block.node === scrollBox(element), true);
	await nextRead(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'block-end');
	element.state.arrows = 'none';
	await settle(element);
	await settle(element);
	assert.equal(Boolean(block.node), false);
	assert.equal(element.hasAttribute('data-can-scroll'), false);
	assert.equal(frameOf(element).getAttribute('data-direction'), 'column');
	assert.deepEqual(pageOrder(element), ['box'], 'and the arrows leave the frame');
	element.state.arrows = 'auto';
	await settle(element);
	await settle(element);
	assert.equal(block.node === scrollBox(element), true);
	element.remove();
	await settle(element);
	assert.equal(Boolean(block.node), false);
});
test('scrollbar none is marked on the frame', async () => {
	const element = await mount({
		scrollbar: 'none',
	});
	assert.equal(frameOf(element).getAttribute('data-scrollbar'), 'none');
	assert.match(AREA_CSS, /\.scroll-area:is\(\[data-scrollbar='none'\], \[data-scrollbar='rail'\]\) \.scroll-area-viewport \{\s*scrollbar-width: none;\s*scrollbar-gutter: auto;/);
	element.remove();
});
test('scrollbar rail draws the house rail over a box the platform scrolls', async () => {
	const element = await mount({
		scrollbar: 'rail',
		orientation: 'both',
	});
	assert.equal(element.state.synthetic, false);
	assert.equal(element.railsOn(), true);
	assert.equal(element.tracksEdges(), true);
	assert.equal(frameOf(element).getAttribute('data-scrollbar'), 'rail');
	const rails = [...root(element).querySelectorAll('.scroll-area-rail')];
	assert.deepEqual(rails.map((bar) => {
		return bar.getAttribute('data-axis');
	}), [
		'inline',
		'block',
	]);
	const asked = giveMetrics(element, {
		clientWidth: 100,
		scrollWidth: 400,
		scrollLeft: 100,
		clientHeight: 50,
		scrollHeight: 200,
		scrollTop: 75,
	});
	element.syncThumbs();
	assert.equal(element.state.thumbInlineSize, 0.25);
	assert.equal(element.state.thumbInlineOffset, 0.3333);
	assert.equal(element.state.thumbBlockSize, 0.25);
	assert.equal(element.state.thumbBlockOffset, 0.5);
	const box = scrollBox(element);
	box.scrollLeft = 0;
	const rail = element.refs.rail_inline;
	const thumb = element.refs.thumb_inline;
	rail.getBoundingClientRect = function railRect() {
		return {
			left: 0,
			top: 0,
			right: 100,
			bottom: 12,
			width: 100,
			height: 12,
		};
	};
	thumb.getBoundingClientRect = function thumbRect() {
		return {
			left: 0,
			top: 0,
			right: 20,
			bottom: 8,
			width: 20,
			height: 8,
		};
	};
	thumb.dispatchEvent(new PointerEvent('pointerdown', {
		button: 0,
		clientX: 0,
		clientY: 4,
		bubbles: true,
		composed: true,
		cancelable: true,
	}));
	rail.dispatchEvent(new PointerEvent('pointermove', {
		clientX: 8,
		clientY: 4,
		bubbles: true,
		composed: true,
	}));
	assert.equal(asked.at(-1).left, 30);
	assert.equal(asked.at(-1).behavior, 'instant');
	box.scrollLeft = 0;
	element.rtl = true;
	thumb.dispatchEvent(new PointerEvent('pointerdown', {
		button: 0,
		clientX: 8,
		clientY: 4,
		bubbles: true,
		composed: true,
		cancelable: true,
	}));
	rail.dispatchEvent(new PointerEvent('pointermove', {
		clientX: 0,
		clientY: 4,
		bubbles: true,
		composed: true,
	}));
	assert.equal(asked.at(-1).left, -30, 'the same move toward the end is a negative scrollLeft');
	assert.match(AREA_CSS, /\.scroll-area-rail\[data-axis='inline'\] \{[^}]*inset-block-end: var\(--scroll-area-rail-lift, 0\);/);
	assert.match(AREA_CSS, /\.scroll-area-rail\[data-axis='block'\] \{[^}]*inset-inline-end: var\(--scroll-area-rail-lift, 0\);/);
	assert.match(AREA_CSS, /@media \(hover: hover\) \{\s*\.scroll-area-rail \{\s*pointer-events: auto;\s*touch-action: none;/, 'a finger on a rail that takes presses drags the thumb, not the box');
	element.remove();
});
test('only the axis the box scrolls keeps the wheel, so a wheel across a strip still scrolls the page', () => {
	// Each axis reads its own containment. contain is what an engine without scroll timelines keeps.
	assert.match(AREA_CSS, /\.scroll-area-viewport \{[^}]*overscroll-behavior-block: var\(--scroll-area-contain-block, contain\);\s*overscroll-behavior-inline: var\(--scroll-area-contain-inline, contain\);/);
	assert.equal((/overscroll-behavior: contain/).test(AREA_CSS), false, 'no rule contains outright');
	assert.match(AREA_CSS, /\.scroll-area\[data-orientation='vertical'\] \.scroll-area-viewport \{[^}]*overscroll-behavior-inline: auto;/);
	assert.match(AREA_CSS, /\.scroll-area\[data-orientation='horizontal'\] \.scroll-area-viewport \{[^}]*overscroll-behavior-block: auto;/);
	const both = AREA_CSS.slice(AREA_CSS.indexOf('.scroll-area[data-orientation=\'both\']'));
	assert.equal(both.slice(0, both.indexOf('}')).includes('overscroll-behavior'), false, 'a box that scrolls both ways keeps both');
});
test('containment follows overflow: an axis keeps the wheel only while its own scroll timeline is active', () => {
	const gate = AREA_CSS.indexOf('@supports (timeline-scope: --scroll-area-block) and (animation-timeline: scroll())');
	assert.equal(gate > 0, true, 'the timeline rules are gated on support, so the fallback stays contained');
	const gated = AREA_CSS.slice(gate);
	// The frame starts each axis at auto, which also keeps a nested area from taking its parent's value.
	assert.match(gated, /\.scroll-area \{\s*timeline-scope: --scroll-area-block, --scroll-area-inline;\s*--scroll-area-contain-block: auto;\s*--scroll-area-contain-inline: auto;/);
	// The animation is the frame's: an adaptive fade takes the scrolling box's own animation list.
	// Each range ends past the end of the scroll: an animation that finished would keep an axis contained after it stopped overflowing.
	assert.match(gated, /\.scroll-area \{[^}]*animation:\s*scroll-area-contain-block linear both,\s*scroll-area-contain-inline linear both;\s*animation-timeline: --scroll-area-block, --scroll-area-inline;\s*animation-range: 0% 200%;/);
	assert.match(gated, /\.scroll-area-viewport \{\s*scroll-timeline: --scroll-area-block block, --scroll-area-inline inline;/);
	assert.match(AREA_CSS, /@keyframes scroll-area-contain-block \{\s*from,\s*to \{\s*--scroll-area-contain-block: contain;/);
	assert.match(AREA_CSS, /@keyframes scroll-area-contain-inline \{\s*from,\s*to \{\s*--scroll-area-contain-inline: contain;/);
});
test('the sheet lays the arrows out as a grid through the grid properties, one stretching cell at every level', () => {
	const framePreludes = [
		'.scroll-area',
		'.scroll-area[data-grid]',
		'.scroll-area-arrows',
		'.scroll-area[data-arrow-placement=\'overlay\']',
		'.scroll-area[data-arrow-placement=\'edges\']',
		'.scroll-area[data-arrow-placement=\'top\']',
		'.scroll-area[data-arrow-placement=\'bottom\']',
		'.scroll-area[data-arrow-placement=\'start\']',
		'.scroll-area[data-arrow-placement=\'end\']',
	];
	const preludeCount = framePreludes.length;
	for (let index = 0; index < preludeCount; index += 1) {
		const blocks = blocksOf(AREA_CSS, framePreludes[index]);
		const blockCount = blocks.length;
		for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
			assert.doesNotMatch(blocks[blockIndex].body, /display:/, `${framePreludes[index]}: the frame is a grid by data-grid and a bar is a row by data-direction`);
		}
	}
	assert.equal((/grid-template-(columns|rows):/).test(AREA_CSS), false, 'tracks go through --grid-columns and --grid-rows');
	assert.match(AREA_CSS, /\.scroll-area\[data-grid\] \{\s*--grid-columns: minmax\(0, 1fr\);\s*--grid-rows: minmax\(0, 1fr\);/);
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-placement='edges'\] \{\s*--grid-columns: auto minmax\(0, 1fr\) auto;\s*--grid-rows: auto minmax\(0, 1fr\) auto;/);
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-placement='top'\] \{\s*--grid-rows: auto minmax\(0, 1fr\);/);
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-placement='bottom'\] \{\s*--grid-rows: minmax\(0, 1fr\) auto;/);
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-placement='start'\] \{\s*--grid-columns: auto minmax\(0, 1fr\);/);
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-placement='end'\] \{\s*--grid-columns: minmax\(0, 1fr\) auto;/);
	assert.match(AREA_CSS, /\.scroll-area\[data-grid\] \{[^}]*--scroll-area-port: 1 \/ 1;/, 'the one cell is the first, unless a placement names another');
	assert.match(AREA_CSS, /\.scroll-area\[data-grid\] > \.scroll-area-viewport \{\s*grid-area: var\(--scroll-area-port\);\s*min-inline-size: 0;/);
	assert.deepEqual(AREA_CSS.match(/[^{}]*\{[^{}]*display:\s*contents/g).map(selectorOf), ['.scroll-area-content'], 'loose arrows are the frame\'s own items, with no wrapper to see through: the one box that draws nothing is the content box');
});
function selectorOf(rule) {
	return rule.slice(0, rule.indexOf('{')).replace(/\/\*[\s\S]*?\*\//g, '').trim();
}
test('the sheet never styles the arrow itself: its cell is placed and concealed, and only the tint reaches it', () => {
	assert.equal(AREA_CSS.includes('ui-arrow-button'), false, 'a rule on the arrow host would replace its own motion');
	// A synthetic rail's thumb moves by translate, and a synthetic box's content prints unmoved: no other rule moves anything.
	const placementRules = AREA_CSS.replace(/[^{}]*\.scroll-area-(?:thumb|content)[^{}]*\{[^}]*\}/g, '');
	assert.equal((/\btranslate:|\btransform:/).test(placementRules), false, 'placement is grid alignment');
	assert.match(AREA_CSS, /\.scroll-area\[data-arrow-placement='overlay'\] \.scroll-area-arrow \{[^}]*grid-area: 1 \/ 1;[^}]*--arrow-button-disc: var\(--scroll-area-arrow-disc, color-mix\(in oklab, var\(--background-panel\) 72%, transparent\)\);/, 'an owner on a ground of its own retints the disc');
	assert.match(AREA_CSS, /:host\(:not\(\[data-can-scroll~='inline-start'\]\)\) \.scroll-area\[data-arrows='auto'\]:not\(\[data-arrow-limit\]\)\[data-arrow-placement='overlay'\] \[data-edge='inline-start'\]/);
	const concealed = AREA_CSS.slice(AREA_CSS.indexOf(':host(:not([data-can-scroll~=\'inline-start\']))'));
	assert.match(concealed, /\{\s*opacity: 0;\s*scale: 0\.6;\s*visibility: hidden;/, 'a reached edge fades its arrow and keeps the cell');
	assert.match(AREA_CSS, /:host\(:not\(\[data-can-scroll~='block-start'\]\):not\(\[data-can-scroll~='block-end'\]\)\) \.scroll-area\[data-arrows='auto'\]:is\(:not\(\[data-arrow-placement='overlay'\]\), \[data-arrow-limit\]\) :is\(\[data-edge='block-start'\], \[data-edge='block-end'\]\) \{\s*display: none;/);
	assert.equal(AREA_CSS.includes('--accent'), false);
});
test('items in rows and columns are ordered by where they start, and a step lands on a column, not on each item', async () => {
	const element = await mount({
		arrows: 'always',
		orientation: 'horizontal',
		step: 'item',
		stepItems: 2,
	});
	const asked = giveMetrics(element, {
		clientWidth: 150,
		scrollWidth: 400,
	});
	const box = scrollBox(element);
	const items = [];
	// Three rows of four columns, in page order: row by row.
	for (let index = 0; index < 12; index += 1) {
		const item = document.createElement('div');
		const column = index % 4;
		item.getBoundingClientRect = function cellRect() {
			const left = (column * 100) - box.scrollLeft;
			return {
				left,
				top: 0,
				right: left + 100,
				bottom: 40,
				width: 100,
				height: 40,
			};
		};
		element.append(item);
		items.push(item);
	}
	await settle(element);
	await scrolled(element);
	const measured = element.measureItems('inline');
	assert.deepEqual(measured.boxes.map((cell) => {
		return cell.offsetLeft;
	}), [
		0,
		0,
		0,
		100,
		100,
		100,
		200,
		200,
		200,
		300,
		300,
		300,
	]);
	assert.equal(measured.elements[3] === items[1], true, 'each box still belongs to its element');
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[0].left, 150, 'two columns on would be 200, but a step stops at one view');
	await scrolled(element);
	element.state.stepItems = 1;
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[1].left, 200, 'one column on, not one item on');
	element.scrollToItem(items[7]);
	assert.equal(asked[2].left, 250, 'an item of the last column rests at the end');
	element.remove();
});
/*
 * An owner whose items a selector cannot reach: it holds the area in its
 * shadow root and answers the cells itself. The template hands the area the
 * method, through a method that returns it, since a function in a binding runs
 * during the render.
 */
class ItemSourceOwner extends WebComponent {
	cells = null;
	callers = [];
	ownCells() {
		this.callers.push(this);
		return this.cells;
	}
	cellSource() {
		return this.ownCells;
	}
	render() {
		this.html`<ui-scroll-area #area
			.state.arrows=${'always'}
			.state.orientation=${'horizontal'}
			.state.itemSelector=${'.never'}
			.state.itemSource=${this.cellSource}><div class="track"><span class="mark"></span></div></ui-scroll-area>`;
	}
}
customElements.define('item-source-owner', ItemSourceOwner);
/*
 * Two rows of three cells, each row in its own shadow root, outside the area.
 * The rows share their columns, so the cells of a column start together.
 */
function addRowCells(element, owner) {
	const box = scrollBox(element);
	const rows = [];
	owner.cells = [];
	for (let rowIndex = 0; rowIndex < 2; rowIndex += 1) {
		const row = document.createElement('div');
		row.attachShadow({
			mode: 'open',
		});
		for (let column = 0; column < 3; column += 1) {
			const cell = document.createElement('div');
			cell.getBoundingClientRect = function cellRect() {
				const left = (column * 200) - box.scrollLeft;
				return {
					left,
					top: rowIndex * 50,
					right: left + 200,
					bottom: (rowIndex * 50) + 40,
					width: 200,
					height: 40,
				};
			};
			row.shadowRoot.append(cell);
			owner.cells.push(cell);
		}
		document.body.append(row);
		rows.push(row);
	}
	return rows;
}
test('itemSource answers the items, run as the owner, in place of the slotted ones, and itemSelector does not apply to them', async () => {
	const owner = document.createElement('item-source-owner');
	document.body.append(owner);
	await owner.pendingConnect;
	await settle(owner);
	const element = owner.refs.area;
	await element.pendingConnect;
	await settle(element);
	assert.equal(element.state.itemSource === ItemSourceOwner.prototype.ownCells, true, 'the area holds the method, not what it answers');
	const asked = giveMetrics(element, {
		clientWidth: 250,
		scrollWidth: 600,
	});
	const rows = addRowCells(element, owner);
	await settle(element);
	await scrolled(element);
	const measured = element.measureItems('inline');
	assert.equal(owner.callers.length > 0 && owner.callers.every(isOwner, owner), true, 'it runs as the owner');
	assert.equal(measured.elements.length, 6, 'every cell, though .never matches none, and not the slotted track or its mark');
	assert.equal(measured.elements[1] === owner.cells[3], true, 'ordered by where each starts: the second row\'s first cell starts with the first');
	assert.deepEqual(measured.boxes.map((cell) => {
		return cell.offsetLeft;
	}), [
		0,
		0,
		200,
		200,
		400,
		400,
	]);
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[0].left, 200, 'the second column was cut, so it leads the next pane');
	owner.remove();
	const rowCount = rows.length;
	for (let index = 0; index < rowCount; index += 1) {
		rows[index].remove();
	}
});
// Called through every() with the owner as this.
function isOwner(caller) {
	return caller === this;
}
test('an itemSource that answers nothing leaves no items, so a press pages one view', async () => {
	const owner = document.createElement('item-source-owner');
	document.body.append(owner);
	await owner.pendingConnect;
	await settle(owner);
	const element = owner.refs.area;
	await element.pendingConnect;
	await settle(element);
	const asked = giveMetrics(element, {
		clientWidth: 250,
		scrollWidth: 900,
	});
	await scrolled(element);
	assert.equal(element.measureItems('inline').elements.length, 0, 'not the slotted track\'s children either');
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[0].left, 250);
	owner.remove();
});
/* ── room at the edge ───────────────────────────────────────────────────── */
test('scroll-padding is room a step keeps clear: an item lands inside it, and what sits in it does not count as shown', async () => {
	const element = await mount({
		arrows: 'always',
		orientation: 'horizontal',
	});
	const asked = giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1200,
	});
	giveRoom(element, '10px', '10px');
	const items = addItems(element, 12, 100);
	await settle(element);
	await scrolled(element);
	const boxes = element.measureItems('inline').boxes;
	assert.deepEqual(boxes.slice(0, 3), [
		{
			offsetLeft: 0,
			offsetWidth: 110,
		},
		{
			offsetLeft: 90,
			offsetWidth: 120,
		},
		{
			offsetLeft: 190,
			offsetWidth: 120,
		},
	], 'each box takes its room, and the first still starts at the start');
	assert.equal(boxes[11].offsetLeft + boxes[11].offsetWidth, 1200, 'the last still ends at the end');
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[0].left, 190, 'the third item is flush with the edge, so it leads the next pane, 10 in');
	await scrolled(element);
	element.state.step = 'item';
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[1].left, 290, 'one item on, 10 in');
	await scrolled(element);
	arrowsOf(element)[0].handleActivate();
	assert.equal(asked[2].left, 190);
	await scrolled(element);
	element.scrollToItem(items[7], 'nearest');
	assert.equal(asked[3].left, 510, 'pulled in until its end is 10 from the edge');
	element.scrollToItem(items[11]);
	assert.equal(asked[4].left, 900, 'the last rests at the very end');
	element.scrollToItem(items[0]);
	assert.equal(asked[5].left, 0, 'and the first at the very start');
	element.remove();
});
test('a percentage of scroll-padding is a share of the box, auto is none, and each axis reads its own', async () => {
	const element = await mount({
		arrows: 'always',
	});
	const asked = giveMetrics(element, {
		clientHeight: 200,
		scrollHeight: 1000,
	});
	giveRoom(element, '10%', 'auto', true);
	addItems(element, 10, 100, true);
	await settle(element);
	await scrolled(element);
	assert.deepEqual(element.measureItems('block').boxes.slice(0, 2), [
		{
			offsetTop: 0,
			offsetHeight: 100,
		},
		{
			offsetTop: 80,
			offsetHeight: 120,
		},
	], '10% of 200 at the start, nothing at the end');
	assert.deepEqual(element.measureItems('inline').boxes[1], {
		offsetLeft: 0,
		offsetWidth: 100,
	}, 'the inline axis has none of it');
	arrowsOf(element)[1].handleActivate();
	assert.equal(asked[0].top, 180);
	element.remove();
});
test('scrollPaddingStart is that room at the block start, so a step clears a header too', async () => {
	const element = await mount({
		scrollPaddingStart: 24,
	});
	giveMetrics(element, {
		clientHeight: 200,
		scrollHeight: 1000,
	});
	addItems(element, 10, 100, true);
	await settle(element);
	assert.deepEqual(element.measureItems('block').boxes[2], {
		offsetTop: 176,
		offsetHeight: 124,
	});
	element.remove();
});
test('the sheet reads the room from two host properties, and resets them so a nested area takes none', () => {
	assert.match(AREA_CSS, /:host \{[^}]*--scroll-area-scroll-padding-inline: initial;\s*--scroll-area-scroll-padding-block: initial;/);
	assert.match(AREA_CSS, /\.scroll-area-viewport \{[^}]*scroll-padding-inline:\s*calc\(var\(--scroll-area-padding-inline-start, 0px\) \+ var\(--scroll-area-scroll-padding-inline, 0px\)\)\s*calc\(var\(--scroll-area-padding-inline-end, 0px\) \+ var\(--scroll-area-scroll-padding-inline, 0px\)\);/);
});
test('the padding sides are reset on each area, so one nested in the content takes none', () => {
	for (const side of [
		'block-start', 'inline-end', 'block-end', 'inline-start',
	]) {
		assert.match(AREA_CSS, new RegExp(`:host \\{[^}]*--scroll-area-padding-${side}: initial;`), side);
	}
});
test('the edges report does not bubble: it is for the listeners on the area itself', async () => {
	const element = await mount({
		reportEdges: true,
	});
	let onArea = 0;
	let above = 0;
	function countAbove() {
		above += 1;
	}
	element.addEventListener('scroll-area:edges', () => {
		onArea += 1;
	});
	document.body.addEventListener('scroll-area:edges', countAbove);
	giveMetrics(element, {
		clientHeight: 100,
		scrollHeight: 400,
	});
	await scrolled(element);
	assert.equal(onArea, 1);
	assert.equal(above, 0);
	document.body.removeEventListener('scroll-area:edges', countAbove);
	element.remove();
});
/* ── following the end ──────────────────────────────────────────────────── */
/*
 * The given metrics do not clamp, so a followed box rests on scrollTop ===
 * scrollHeight, and a box the reader placed rests where it was put.
 */
function placeFromEnd(element, fromEnd) {
	const box = scrollBox(element);
	box.scrollTop = box.scrollHeight - box.clientHeight - fromEnd;
}
// The content got taller with no scroll: the size watch reports it.
function grow(element, scrollHeight) {
	scrollBox(element).scrollHeight = scrollHeight;
	element.onContentResize();
}
async function mountFollowing() {
	const element = await mount({
		stickEnd: true,
	});
	giveMetrics(element, {
		clientHeight: 200,
		scrollHeight: 900,
	});
	element.onContentResize();
	return element;
}
test('stickEnd follows content that grows while the reader is at the end, with no scroll event', async () => {
	const element = await mountFollowing();
	const box = scrollBox(element);
	assert.equal(box.scrollTop, 900, 'it starts at the end');
	grow(element, 1200);
	assert.equal(box.scrollTop, 1200);
	// The scroll its own assignment fired is not the reader moving.
	await scrolled(element);
	grow(element, 1500);
	assert.equal(box.scrollTop, 1500);
	element.remove();
});
test('scrolling away lets go of the end, and coming back takes it again', async () => {
	const element = await mountFollowing();
	const box = scrollBox(element);
	placeFromEnd(element, 100);
	await scrolled(element);
	grow(element, 1200);
	assert.equal(box.scrollTop, 600, 'reading back is not interrupted');
	placeFromEnd(element, 0);
	await scrolled(element);
	grow(element, 1500);
	assert.equal(box.scrollTop, 1500);
	element.remove();
});
test('followsEnd is true while the box follows its end, false once the reader scrolls up or with no stickEnd', async () => {
	const element = await mountFollowing();
	assert.equal(element.followsEnd(), true);
	scrollBox(element).scrollHeight = 1400;
	assert.equal(element.followsEnd(), true, 'growth not yet followed is still the end');
	element.onContentResize();
	placeFromEnd(element, 100);
	await scrolled(element);
	assert.equal(element.followsEnd(), false, 'a reader who scrolled up');
	placeFromEnd(element, 0);
	await scrolled(element);
	assert.equal(element.followsEnd(), true, 'back at the end');
	element.remove();
	const plain = await mount({});
	assert.equal(plain.followsEnd(), false, 'with no stickEnd nothing is followed');
	plain.remove();
});
test('an upward move lets go of the end, and scrolling back within 48px takes it again', async () => {
	const element = await mountFollowing();
	const box = scrollBox(element);
	placeFromEnd(element, 47);
	await scrolled(element);
	grow(element, 1000);
	assert.equal(box.scrollTop, 653, '47px up from the end lets go');
	placeFromEnd(element, 48);
	await scrolled(element);
	grow(element, 1100);
	assert.equal(box.scrollTop, 752, '48px from the end, reached moving down, stays let go');
	placeFromEnd(element, 47);
	await scrolled(element);
	grow(element, 1300);
	assert.equal(box.scrollTop, 1300, 'back within 48px, moving down, takes the end');
	element.remove();
});
test('only a scroll event lets go: growth, a reread and scrollend never do', async () => {
	const element = await mountFollowing();
	const box = scrollBox(element);
	// Taller, and not yet followed: the distance to the end is 500.
	box.scrollHeight = 1400;
	box.dispatchEvent(new Event('scrollend'));
	element.syncStripEdges();
	element.handleSlotChange();
	assert.equal(box.scrollTop, 1400, 'a slot change follows');
	box.scrollHeight = 1900;
	// The scroll the last assignment fired arrives after the content grew again.
	await scrolled(element);
	element.onContentResize();
	assert.equal(box.scrollTop, 1900);
	element.remove();
});
test('scrollToEnd takes the end back; without stickEnd it is one instant jump on the axis that scrolls', async () => {
	const element = await mountFollowing();
	const box = scrollBox(element);
	placeFromEnd(element, 300);
	await scrolled(element);
	element.scrollToEnd();
	assert.equal(box.scrollTop, 900);
	grow(element, 1200);
	assert.equal(box.scrollTop, 1200, 'and follows from there');
	element.remove();
	const plain = await mount({});
	const asked = giveMetrics(plain, {
		clientHeight: 200,
		scrollHeight: 900,
	});
	plain.scrollToEnd();
	assert.equal(asked[0].top, 700);
	assert.equal(asked[0].behavior, 'instant');
	assert.equal(plain.stick, null);
	plain.remove();
	const strip = await mount({
		orientation: 'horizontal',
	});
	const stripAsked = giveMetrics(strip, {
		clientWidth: 200,
		scrollWidth: 900,
	});
	strip.scrollToEnd();
	assert.equal(stripAsked[0].left, 700);
	assert.equal(stripAsked[0].behavior, 'instant');
	strip.remove();
});
test('with stickEnd off nothing follows and nothing listens, and a horizontal area ignores it', async () => {
	const element = await mount({});
	giveMetrics(element, {
		clientHeight: 200,
		scrollHeight: 900,
	});
	element.onContentResize();
	assert.equal(scrollBox(element).scrollTop, 0);
	assert.equal(element.stick, null);
	assert.equal(element.blockScroller, null);
	element.remove();
	const strip = await mount({
		orientation: 'horizontal',
		stickEnd: true,
	});
	assert.equal(strip.stick, null);
	assert.equal(strip.inlineScroller, null, 'nothing to follow, so nothing is attached');
	strip.remove();
});
test('turning stickEnd on lands at the end and reports the edges; turning it off, and leaving the page, let go', async () => {
	const element = await mount({});
	const box = scrollBox(element);
	giveMetrics(element, {
		clientHeight: 200,
		scrollHeight: 900,
		scrollTop: 100,
	});
	element.state.stickEnd = true;
	await settle(element);
	await settle(element);
	assert.equal(box.scrollTop, 900);
	assert.equal(element.blockScroller.node === box, true);
	await nextRead(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'block-start', 'an area that follows its end reads its edges');
	element.state.stickEnd = false;
	await settle(element);
	await settle(element);
	assert.equal(element.stick, null);
	assert.equal(Boolean(element.blockScroller.node), false);
	assert.equal(element.hasAttribute('data-can-scroll'), false);
	element.state.stickEnd = true;
	await settle(element);
	await settle(element);
	assert.equal(Boolean(element.stick), true);
	element.remove();
	await settle(element);
	assert.equal(element.stick, null);
});
/* ── edge marks ─────────────────────────────────────────────────────────── */
// Which item carries a mark, by its place in the strip; -1 when none does.
function markedIndex(items, attribute) {
	const itemCount = items.length;
	let marked = -1;
	for (let index = 0; index < itemCount; index += 1) {
		if (items[index].hasAttribute(attribute)) {
			assert.equal(marked, -1, `one item carries ${attribute}`);
			marked = index;
		}
	}
	return marked;
}
async function mountJoinedStrip() {
	const element = await mount({
		orientation: 'horizontal',
		maxHeight: '',
		edgeMarks: true,
	});
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1200,
	});
	const items = addItems(element, 12, 100, false);
	await scrolled(element);
	return {
		element,
		items,
	};
}
test('edgeMarks marks the first and the last item drawn whole, with no arrow drawn', async () => {
	const {
		element,
		items,
	} = await mountJoinedStrip();
	const box = scrollBox(element);
	assert.equal(arrowsOf(element).length, 0);
	assert.equal(markedIndex(items, 'data-edge-start'), 0);
	assert.equal(markedIndex(items, 'data-edge-end'), 2, 'the fourth item starts where the view ends, so the third is whole and last');
	box.scrollLeft = 900;
	await scrolled(element);
	assert.equal(markedIndex(items, 'data-edge-start'), 9);
	assert.equal(markedIndex(items, 'data-edge-end'), 11);
	element.remove();
});
test('an edge where an item is cut has no mark', async () => {
	const {
		element,
		items,
	} = await mountJoinedStrip();
	const box = scrollBox(element);
	// The view is 150 to 450: the second item is cut at the start and the fifth at the end.
	box.scrollLeft = 150;
	await scrolled(element);
	assert.equal(markedIndex(items, 'data-edge-start'), -1);
	assert.equal(markedIndex(items, 'data-edge-end'), -1);
	box.scrollLeft = 200;
	await scrolled(element);
	assert.equal(markedIndex(items, 'data-edge-start'), 2);
	assert.equal(markedIndex(items, 'data-edge-end'), 4);
	element.remove();
});
test('the marks follow itemSelector, and turning edgeMarks off removes them and lets go of the box', async () => {
	const {
		element,
		items,
	} = await mountJoinedStrip();
	items[0].classList.add('skipped');
	element.state.itemSelector = '.item:not(.skipped)';
	await settle(element);
	await settle(element);
	await nextRead(element);
	assert.equal(markedIndex(items, 'data-edge-start'), 1, 'the first item that counts');
	element.state.edgeMarks = false;
	await settle(element);
	await settle(element);
	assert.equal(markedIndex(items, 'data-edge-start'), -1);
	assert.equal(markedIndex(items, 'data-edge-end'), -1);
	assert.equal(Boolean(element.inlineScroller.node), false, 'nothing else asked, so nothing listens');
	element.remove();
});
test('stillAligned holds while the box rests where scrollToItem put it', async () => {
	const element = await mount({
		orientation: 'horizontal',
		maxHeight: '',
	});
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1200,
	});
	const items = addItems(element, 12, 100, false);
	const box = scrollBox(element);
	assert.equal(element.stillAligned(), false, 'nothing was brought into view yet');
	element.scrollToItem(items[6], 'center', 'instant');
	assert.equal(box.scrollLeft, 500);
	assert.equal(element.stillAligned(), true);
	assert.equal(element.stillAligned('inline'), true);
	box.scrollLeft = 120;
	assert.equal(element.stillAligned(), false, 'the reader scrolled away');
	element.remove();
});
/* ── the overflow hook ──────────────────────────────────────────────────── */
test('an owner sets how the scrolling axis overflows, and the hook never reaches a nested area', () => {
	/*
	 * --scroll-area-overflow is read on the axis that scrolls only: the cross
	 * axis stays hidden. The host resets it, so an area in the content of
	 * another keeps its own auto.
	 */
	const css = readFileSync(fileURLToPath(new URL('../index.css', import.meta.url)), 'utf8');
	assert.match(css, /:host \{[^}]*--scroll-area-overflow:\s*initial;/);
	assert.match(css, /\[data-orientation='vertical'\] \.scroll-area-viewport \{[^}]*overflow:\s*hidden var\(--scroll-area-overflow, auto\);/);
	assert.match(css, /\[data-orientation='horizontal'\] \.scroll-area-viewport \{[^}]*overflow:\s*var\(--scroll-area-overflow, auto\) hidden;/);
	assert.match(css, /\[data-orientation='both'\] \.scroll-area-viewport \{[^}]*overflow:\s*var\(--scroll-area-overflow, auto\);/);
});
/* ── pan: drag to scroll, and scroll near an edge ───────────────────────── */
function pointer(target, type, clientX, clientY) {
	target.dispatchEvent(new PointerEvent(type, {
		bubbles: true,
		cancelable: true,
		pointerId: 1,
		button: 0,
		clientX,
		clientY,
	}));
}
// One press on the scrolling box, dragged that far and let go.
function dragBox(element, deltaX, deltaY) {
	pointer(scrollBox(element), 'pointerdown', 100, 100);
	pointer(document, 'pointermove', 100 + deltaX, 100 + deltaY);
	pointer(document, 'pointerup', 100 + deltaX, 100 + deltaY);
}
/*
 * The edge pan runs on frames. These hold the frames and the clock, so a test
 * runs one frame at a time. They are in force only between holdFrames and
 * releaseFrames: the area's own reads wait for a real frame.
 */
const realFrame = globalThis.requestAnimationFrame;
const realCancelFrame = globalThis.cancelAnimationFrame;
const realNow = performance.now.bind(performance);
let heldFrames = [];
let heldFrameId = 0;
let heldNow = 0;
function holdFrame(run) {
	heldFrameId += 1;
	heldFrames.push({
		id: heldFrameId,
		run,
	});
	return heldFrameId;
}
function dropFrame(id) {
	const frameCount = heldFrames.length;
	for (let index = 0; index < frameCount; index += 1) {
		if (heldFrames[index].id === id) {
			heldFrames.splice(index, 1);
			return;
		}
	}
}
function readHeldNow() {
	return heldNow;
}
function holdFrames() {
	heldFrames = [];
	heldNow = 1000;
	globalThis.requestAnimationFrame = holdFrame;
	globalThis.cancelAnimationFrame = dropFrame;
	performance.now = readHeldNow;
}
function releaseFrames() {
	globalThis.requestAnimationFrame = realFrame;
	globalThis.cancelAnimationFrame = realCancelFrame;
	performance.now = realNow;
}
// Run the frames asked for so far, 16ms on.
function runFrame() {
	const due = heldFrames;
	heldFrames = [];
	heldNow += 16;
	const dueCount = due.length;
	for (let index = 0; index < dueCount; index += 1) {
		due[index].run();
	}
}
// A box 200 by 200 over content 600 wide and 900 tall, resting 300 down.
function givePanBox(element) {
	giveMetrics(element, {
		clientWidth: 200,
		clientHeight: 200,
		scrollWidth: 600,
		scrollHeight: 900,
		scrollTop: 300,
	});
	return scrollBox(element);
}
test('tabStop false takes the scrolling box out of the Tab order, and true leaves it to the browser', async () => {
	const element = await mount({
		tabStop: false,
	});
	const box = scrollBox(element);
	assert.equal(box.getAttribute('tabindex'), '-1');
	element.state.tabStop = true;
	await settle(element);
	assert.equal(box.hasAttribute('tabindex'), false);
	element.remove();
});
test('with grabPan and edgePan off, nothing is put on the scrolling box', async () => {
	const element = await mount({});
	const box = givePanBox(element);
	assert.equal(box.style.cursor, '');
	dragBox(element, 0, -40);
	assert.equal(box.scrollTop, 300);
	holdFrames();
	try {
		pointer(box, 'pointermove', 100, 195);
		assert.equal(heldFrames.length, 0, 'no frame is asked for');
	} finally {
		releaseFrames();
	}
	element.remove();
});
test('grabPan drags the box along the axis it scrolls, and never across it', async () => {
	const element = await mount({
		grabPan: true,
	});
	// The content is wider than the box. That axis is hidden, and script could still scroll it.
	const box = givePanBox(element);
	assert.equal(box.style.cursor, 'var(--cursor-override, var(--cursor-grab))');
	dragBox(element, -30, -40);
	assert.equal(box.scrollTop, 340);
	assert.equal(box.scrollLeft, 0, 'a vertical area is never dragged sideways');
	assert.equal(document.documentElement.style.userSelect, '', 'the selection lock is released');
	element.state.orientation = 'horizontal';
	await settle(element);
	await settle(element);
	dragBox(element, -30, -40);
	assert.equal(box.scrollLeft, 30);
	assert.equal(box.scrollTop, 340, 'a horizontal area is never dragged up or down');
	element.state.orientation = 'both';
	await settle(element);
	await settle(element);
	dragBox(element, -10, -10);
	assert.equal(box.scrollLeft, 40);
	assert.equal(box.scrollTop, 350);
	element.remove();
});
test('turning grabPan off gives the cursor back and a press no longer pans; on again, it does', async () => {
	const element = await mount({
		grabPan: true,
	});
	const box = givePanBox(element);
	element.state.grabPan = false;
	await settle(element);
	await settle(element);
	assert.equal(box.style.cursor, '');
	dragBox(element, 0, -40);
	assert.equal(box.scrollTop, 300);
	element.state.grabPan = true;
	await settle(element);
	await settle(element);
	assert.equal(box.style.cursor, 'var(--cursor-override, var(--cursor-grab))');
	dragBox(element, 0, -40);
	assert.equal(box.scrollTop, 340);
	element.remove();
});
test('a new bound leaves the grab cursor on the box', async () => {
	const element = await mount({
		grabPan: true,
		maxHeight: '10rem',
	});
	const box = scrollBox(element);
	assert.equal(box.style.cursor, 'var(--cursor-override, var(--cursor-grab))');
	element.state.maxHeight = '20rem';
	await settle(element);
	assert.equal(inlineValue(element, 'max-block-size'), '20rem');
	assert.equal(box.style.cursor, 'var(--cursor-override, var(--cursor-grab))');
	element.remove();
});
test('edgePan scrolls while the pointer rests near a scrolling edge, on that axis only, and stops when it leaves', async () => {
	const element = await mount({
		edgePan: true,
	});
	const box = givePanBox(element);
	holdFrames();
	try {
		// 5px from the end of both axes.
		pointer(box, 'pointermove', 195, 195);
		assert.equal(heldFrames.length, 1);
		runFrame();
		assert.equal(box.scrollTop > 300, true, 'toward the end it is near');
		assert.equal(box.scrollLeft, 0, 'a vertical area is never panned sideways');
		assert.equal(heldFrames.length, 1, 'and it keeps going while the pointer rests there');
		pointer(box, 'pointerleave', 400, 400);
		assert.equal(heldFrames.length, 0);
	} finally {
		releaseFrames();
	}
	element.remove();
});
test('edgePan as a number is the band in pixels, and false takes the pan off', async () => {
	const element = await mount({
		edgePan: true,
	});
	const box = givePanBox(element);
	holdFrames();
	try {
		// 60px from the end: outside the 40px band.
		pointer(box, 'pointermove', 100, 140);
		runFrame();
		assert.equal(box.scrollTop, 300);
		pointer(box, 'pointerleave', 400, 400);
	} finally {
		releaseFrames();
	}
	element.state.edgePan = 80;
	await settle(element);
	await settle(element);
	holdFrames();
	try {
		pointer(box, 'pointermove', 100, 140);
		runFrame();
		assert.equal(box.scrollTop > 300, true, 'inside an 80px band');
		pointer(box, 'pointerleave', 400, 400);
	} finally {
		releaseFrames();
	}
	element.state.edgePan = false;
	await settle(element);
	await settle(element);
	holdFrames();
	try {
		pointer(box, 'pointermove', 100, 195);
		assert.equal(heldFrames.length, 0, 'nothing listens');
	} finally {
		releaseFrames();
	}
	element.remove();
});
test('leaving the page takes both pans off, and coming back puts them on again', async () => {
	const element = await mount({
		grabPan: true,
		edgePan: true,
	});
	const box = givePanBox(element);
	element.remove();
	await settle(element);
	assert.equal(box.style.cursor, '');
	dragBox(element, 0, -40);
	assert.equal(box.scrollTop, 300);
	holdFrames();
	try {
		pointer(box, 'pointermove', 100, 195);
		assert.equal(heldFrames.length, 0, 'no frame is asked for');
	} finally {
		releaseFrames();
	}
	document.body.append(element);
	await element.pendingConnect;
	await settle(element);
	await settle(element);
	assert.equal(scrollBox(element) === box, true, 'the same box');
	assert.equal(box.style.cursor, 'var(--cursor-override, var(--cursor-grab))');
	dragBox(element, 0, -40);
	assert.equal(box.scrollTop, 340);
	element.remove();
});
test('arrowsBeside holds the edge read while a smooth scroll is in flight', async () => {
	const element = await mount({
		orientation: 'horizontal',
		arrows: 'none',
		arrowsBeside: true,
		reportEdges: true,
	});
	const box = scrollBox(element);
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1200,
		scrollLeft: 0,
	});
	await scrolled(element);
	assert.equal(element.arrowsTakeRoom(), true);
	assert.equal(element.getAttribute('data-can-scroll'), 'inline-end');
	const scroller = element.inlineScroller;
	scroller.scrollTo(500, 'smooth');
	assert.equal(scroller.inFlight(), true);
	assert.equal(box.scrollLeft, 500);
	element.readEdges();
	element.settleAfterMotion();
	assert.equal(element.getAttribute('data-can-scroll'), 'inline-end', 'a flight commits nothing');
	assert.equal(element.state.canScrollInlineStart, false);
	scroller.handleEvent(new Event('scrollend'));
	assert.equal(scroller.inFlight(), false);
	element.readEdges();
	assert.equal(element.getAttribute('data-can-scroll'), 'inline-start inline-end', 'the read after the flight commits');
	assert.equal(element.state.canScrollInlineStart, true);
	scroller.scrollTo(100, 'instant');
	assert.equal(scroller.inFlight(), false);
	element.remove();
	const loose = await mount({
		orientation: 'horizontal',
		arrows: 'none',
		reportEdges: true,
	});
	giveMetrics(loose, {
		clientWidth: 300,
		scrollWidth: 1200,
		scrollLeft: 0,
	});
	await scrolled(loose);
	assert.equal(loose.arrowsTakeRoom(), false);
	loose.inlineScroller.scrollTo(500, 'smooth');
	assert.equal(loose.inlineScroller.inFlight(), true);
	loose.readEdges();
	assert.equal(loose.getAttribute('data-can-scroll'), 'inline-start inline-end', 'without arrowsBeside the flight does not hold the read');
	assert.equal(loose.state.canScrollInlineStart, true);
	loose.remove();
});
test('a box that does not overflow is not pinned to its end', async () => {
	const element = await mount({
		orientation: 'horizontal',
		reportEdges: true,
	});
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 300,
		scrollLeft: 0,
	});
	await scrolled(element);
	assert.equal(element.pinnedToEnd, false);
	element.remove();
});
test('a reader who scrolls away from the end while a motion holds the edges is not thrown back there', async () => {
	const element = await mount({
		orientation: 'horizontal',
		reportEdges: true,
	});
	const box = scrollBox(element);
	giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1200,
		scrollLeft: 900,
	});
	await scrolled(element);
	assert.equal(element.pinnedToEnd, true, 'the strip rests at the end');
	const motion = {
		playState: 'running',
		addEventListener() {
			return undefined;
		},
		removeEventListener() {
			return undefined;
		},
	};
	element.noteMotion([motion]);
	// A grab pan drags the strip back toward its start while a tile's transition runs.
	box.scrollLeft = 200;
	await scrolled(element);
	assert.equal(element.pinnedToEnd, false, 'the scroll left the end, so the pin goes even while the edges are held');
	motion.playState = 'finished';
	element.settleAfterMotion();
	assert.equal(box.scrollLeft, 200, 'settling leaves the strip where the reader put it');
	element.remove();
});
test('a scroll aimed short of the end lets go of the pin, so a motion settling does not pull the strip back', async () => {
	const element = await mount({
		orientation: 'horizontal',
		reportEdges: true,
	});
	const box = scrollBox(element);
	const asked = giveMetrics(element, {
		clientWidth: 300,
		scrollWidth: 1200,
		scrollLeft: 900,
	});
	const items = addItems(element, 12, 100);
	await scrolled(element);
	assert.equal(element.pinnedToEnd, true, 'the strip rests at the end');
	element.inlineScroller.scrollTo(100, 'smooth');
	box.scrollLeft = 900;
	element.commitEdges();
	assert.equal(element.pinnedToEnd, false, 'the first frames, still at the end, do not pin it again');
	box.scrollLeft = 100;
	const motion = {
		playState: 'running',
		addEventListener() {
			return undefined;
		},
		removeEventListener() {
			return undefined;
		},
	};
	element.noteMotion([motion]);
	element.scrollToItem(items[2], 'center', 'instant');
	assert.equal(element.pinnedToEnd, false, 'aiming short of the end lets go');
	assert.equal(element.restsAtEnd, false);
	const parked = box.scrollLeft;
	assert.equal(parked < 900, true);
	motion.playState = 'finished';
	element.settleAfterMotion();
	assert.equal(box.scrollLeft, parked, 'settling leaves the scroll on the item');
	assert.equal(asked.at(-1).left, parked);
	/*
	 * A pin that no scroll has left still returns to the end. A fold holds
	 * the read while it runs, and the reader who stayed there is put back.
	 */
	box.scrollLeft = 400;
	element.pinnedToEnd = true;
	element.settleAfterMotion();
	assert.equal(box.scrollLeft, 900);
	element.remove();
});
test('the host names its arrow size, and the room its arrows cover adds the registered inset', async () => {
	const element = await mount({
		arrows: 'auto',
	});
	assert.equal(element.dataset.arrowSize, 'sm');
	element.state.arrowSize = 'xs';
	await settle(element);
	assert.equal(element.dataset.arrowSize, 'xs');
	assert.match(AREA_CSS, /:host \{[^}]*--scroll-area-arrow-box: 1\.75rem;/);
	assert.match(AREA_CSS, /:host \{[^}]*--scroll-area-arrow-room-inset: var\(--scroll-area-arrow-inset, var\(--space-2, 0\.25rem\)\);/);
	assert.match(AREA_CSS, /:host \{[^}]*--scroll-area-arrow-room: calc\(var\(--scroll-area-arrow-box\) \+ 2 \* var\(--scroll-area-arrow-room-inset\)\);/);
	assert.match(AREA_CSS, /:host\(\[data-arrow-size='xs'\]\) \{\s*--scroll-area-arrow-box: 1\.375rem;/);
	element.remove();
});
/*
 * Connect waits on its own frame. That callback is released, and the area's
 * edge read stays queued, so a test can act before that read runs.
 */
function holdEdgeFrame(callback) {
	heldFrameId += 1;
	if (callback.name === 'resolveNextFrame' || callback.name === 'flush') {
		queueMicrotask(callback);
		return heldFrameId;
	}
	heldFrames.push({
		id: heldFrameId,
		run: callback,
	});
	return heldFrameId;
}
function holdEdgeFrames() {
	heldFrames = [];
	heldFrameId = 0;
	globalThis.requestAnimationFrame = holdEdgeFrame;
	globalThis.cancelAnimationFrame = dropFrame;
}
async function mountUnframed(state) {
	holdEdgeFrames();
	const element = new UIScrollArea(state);
	document.body.append(element);
	await element.pendingConnect;
	return element;
}
test('scrollToEdge before the first frame moves the right way in rtl', async () => {
	let element = null;
	try {
		element = await mountUnframed({
			orientation: 'horizontal',
			arrows: 'always',
		});
		scrollBox(element).style.direction = 'rtl';
		const asked = giveMetrics(element, {
			clientWidth: 300,
			scrollWidth: 1200,
			scrollLeft: 0,
		});
		element.scrollToEdge(1, 'inline', 'instant');
		assert.equal(asked.length, 1);
		assert.equal(asked[0].left, -900);
		assert.equal(element.rtl, true);
	} finally {
		releaseFrames();
		element?.remove();
	}
});
/* ── edge shadows ───────────────────────────────────────────────────────── */
function shadowLayer(element) {
	return root(element).querySelector('.scroll-area-shadows');
}
test('shadow lists the ends it names on the axis the box scrolls, and the box then wears no fade', async () => {
	const element = await mount({
		shadow: 'both',
	});
	assert.equal(element.shadowEdges(), 'block-start block-end');
	assert.equal(shadowLayer(element)?.getAttribute('data-edges'), 'block-start block-end');
	assert.equal(shadowLayer(element)?.getAttribute('aria-hidden'), 'true', 'readers skip the shades');
	assert.equal(shadowLayer(element)?.querySelectorAll('.scroll-area-shadow').length, 4);
	assert.equal(frameOf(element).firstElementChild === shadowLayer(element), true, 'first in the frame, under the arrows and the rail');
	assert.deepEqual(fadeClasses(element), [], 'one mark per edge: no fade under a shade');
	element.state.orientation = 'horizontal';
	await settle(element);
	assert.equal(shadowLayer(element)?.getAttribute('data-edges'), 'inline-start inline-end');
	element.state.shadow = 'end';
	await settle(element);
	assert.equal(shadowLayer(element)?.getAttribute('data-edges'), 'inline-end');
	element.assignState({
		orientation: 'both',
		shadow: 'start',
	});
	await settle(element);
	assert.equal(shadowLayer(element)?.getAttribute('data-edges'), 'inline-start block-start');
	element.state.shadow = 'sideways';
	await settle(element);
	assert.equal(element.shadowOn(), false, 'a name it does not know shades nothing');
	assert.equal(shadowLayer(element) === null, true);
	element.assignState({
		orientation: 'horizontal',
		shadow: 'none',
	});
	await settle(element);
	assert.equal(shadowLayer(element) === null, true);
	assert.deepEqual(fadeClasses(element).sort(), ['scroll-fade-adaptive', 'scroll-fade-inline'], 'the fade comes back');
	element.remove();
});
test('a shaded box reads its edges, so the host lists the ends a shade shows on', async () => {
	const engineHas = UIScrollArea.scrollTimelines;
	UIScrollArea.scrollTimelines = true;
	const element = await mount({
		shadow: 'both',
	});
	assert.equal(element.fadesByEdge(), false, 'no fade asks for the edges');
	assert.equal(element.tracksEdges(), true, 'the shade does');
	assert.equal(Boolean(element.blockScroller?.node), true, 'the scrolling box is read');
	giveMetrics(element, {
		clientHeight: 100,
		scrollHeight: 400,
		scrollTop: 0,
	});
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'block-end', 'at the start only the end shade shows');
	giveMetrics(element, {
		clientHeight: 100,
		scrollHeight: 400,
		scrollTop: 150,
	});
	await scrolled(element);
	assert.equal(element.getAttribute('data-can-scroll'), 'block-start block-end');
	element.state.shadow = 'none';
	await settle(element);
	await settle(element);
	assert.equal(element.blockScroller.node === null, true, 'nothing listens once no shade is left');
	assert.equal(element.hasAttribute('data-can-scroll'), false);
	element.remove();
	UIScrollArea.scrollTimelines = engineHas;
});
test('the sheet lays the shades over the box cell as a layer, never a mask, each shown while its edge can scroll', () => {
	const layer = blockOf(AREA_CSS, '.scroll-area-shadows').body;
	assert.match(layer, /position:\s*absolute/);
	assert.match(layer, /grid-area:\s*var\(--scroll-area-port, 1 \/ 1\)/, 'the box cell when arrows make the frame a grid');
	assert.match(layer, /pointer-events:\s*none/);
	assert.match(layer, /inset-block:\s*var\(--scroll-area-shadow-inset-block, 0\)/);
	assert.match(layer, /inset-inline:\s*var\(--scroll-area-shadow-inset-inline, 0\)/);
	const shade = blockOf(AREA_CSS, '.scroll-area-shadow').body;
	assert.doesNotMatch(shade, /mask/, 'a mask would stop the glass inside the box');
	assert.match(shade, /opacity:\s*0/);
	assert.match(shade, /display:\s*none/, 'an edge the option leaves out draws nothing');
	// The last selector of the list is the one the block's brace follows.
	const shown = blockOf(AREA_CSS, ':host([data-can-scroll~=\'block-end\']) [data-shadow=\'block-end\']').body;
	assert.match(shown, /opacity:\s*1/);
	assert.match(shown, /--ease-out/, 'in on ease-out; away on the shade\'s ease-in');
	assert.match(blockOf(AREA_CSS, '.scroll-area[data-grid] > .scroll-area-viewport').body, /grid-area:\s*var\(--scroll-area-port\)/, 'the box and its shades read one cell');
	assert.match(blockOf(AREA_CSS, '.scroll-area[data-arrow-placement=\'edges\']').body, /--scroll-area-port:\s*2 \/ 2/);
	assert.match(blockOf(AREA_CSS, '@media print').body, /\.scroll-area-shadows/, 'paper shows no shade');
	// Each area resets the shade knobs, so a hub stage's shade never reaches a tile's list inside it.
	const host = blockOf(AREA_CSS, ':host').body;
	const knobs = [
		'--scroll-area-shadow-color',
		'--scroll-area-shadow-size',
		'--scroll-area-shadow-inset-block',
		'--scroll-area-shadow-inset-inline',
		'--scroll-area-port',
	];
	const knobCount = knobs.length;
	for (let index = 0; index < knobCount; index += 1) {
		assert.match(host, new RegExp(`${knobs[index]}: initial;`), `${knobs[index]} is reset on each area`);
	}
});
