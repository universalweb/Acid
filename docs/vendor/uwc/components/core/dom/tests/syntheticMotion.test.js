/*
 * Closed-form scroll motion, and the one translate animation that runs it.
 * This file stubs a linear() easing the platform check accepts, so the
 * compositor path runs here. The frame stepper is what a platform without
 * that easing does, covered by syntheticScroll.test.js.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
const motionCalls = [];
let now = 0;
function supportsEasing(property, value) {
	if (property !== 'animation-timing-function') {
		return false;
	}
	if (value === 'not-an-easing(1)') {
		return false;
	}
	const text = String(value);
	return text.startsWith('linear(') || text.startsWith('cubic-bezier(');
}
Object.defineProperty(Object.getPrototypeOf(CSS), 'supports', {
	configurable: true,
	writable: true,
	value: supportsEasing,
});
function recordAnimate(keyframes, options) {
	const animation = {
		id: options?.id ?? '',
		pinnedTime: null,
		startTime: null,
		playState: 'running',
		cancelled: false,
		keyframes,
		options,
		get currentTime() {
			if (typeof this.pinnedTime === 'number') {
				return this.pinnedTime;
			}
			if (typeof this.startTime === 'number') {
				const elapsed = now - this.startTime;
				return elapsed > 0 ? elapsed : 0;
			}
			return 0;
		},
		set currentTime(value) {
			this.pinnedTime = value;
		},
		cancel() {
			this.playState = 'idle';
			this.cancelled = true;
		},
	};
	motionCalls.push(animation);
	return animation;
}
Object.defineProperty(Element.prototype, 'animate', {
	configurable: true,
	writable: true,
	value: recordAnimate,
});
const {
	SyntheticScroll, SYNTHETIC_MOTION_ID, flingDuration, flingEdgeTime, flingPosition, flingRestDuration,
	glideDuration, glidePosition, tweenPosition,
} = await import('../syntheticScroll.js');
// The throw's time constant, the speed it rests under, and the coast that ends it.
const TAU = 325;
const REST = 0.02;
const COAST_PX = 1;
const LINEAR = [
	0,
	0,
	1,
	1,
];
const originalRaf = globalThis.requestAnimationFrame;
const originalCancel = globalThis.cancelAnimationFrame;
const originalNow = performance.now.bind(performance);
const originalMedia = globalThis.matchMedia;
let rafQueue = [];
let rafNext = 1;
function installClock() {
	rafQueue = [];
	rafNext = 1;
	now = 1000;
	globalThis.requestAnimationFrame = function scheduleFrame(callback) {
		const id = rafNext;
		rafNext += 1;
		rafQueue.push({
			id,
			callback,
		});
		return id;
	};
	globalThis.cancelAnimationFrame = function cancelFrame(id) {
		rafQueue = rafQueue.filter((entry) => {
			return entry.id !== id;
		});
	};
	performance.now = function readNow() {
		return now;
	};
}
function restoreClock() {
	globalThis.requestAnimationFrame = originalRaf;
	globalThis.cancelAnimationFrame = originalCancel;
	performance.now = originalNow;
}
function frame(elapsed = 16) {
	now += elapsed;
	const batch = rafQueue;
	rafQueue = [];
	const count = batch.length;
	for (let index = 0; index < count; index += 1) {
		batch[index].callback(now);
	}
}
function runFrames(count, elapsed = 16) {
	for (let index = 0; index < count; index += 1) {
		frame(elapsed);
	}
}
function sized(element, key, read) {
	Object.defineProperty(element, key, {
		configurable: true,
		get() {
			return read();
		},
	});
}
function makeBox() {
	motionCalls.length = 0;
	const wrapper = document.createElement('div');
	const scrollBox = document.createElement('div');
	const content = document.createElement('div');
	const item = document.createElement('span');
	content.append(item);
	scrollBox.append(content);
	wrapper.append(scrollBox);
	document.body.append(wrapper);
	let contentWidth = 1000;
	let contentHeight = 100;
	sized(scrollBox, 'clientWidth', () => {
		return 300;
	});
	sized(scrollBox, 'clientHeight', () => {
		return 100;
	});
	sized(content, 'offsetWidth', () => {
		return contentWidth;
	});
	sized(content, 'offsetHeight', () => {
		return contentHeight;
	});
	const engine = SyntheticScroll.install(scrollBox, content, {
		axis: 'x',
	});
	const heard = {
		scroll: 0,
		scrollend: 0,
	};
	scrollBox.addEventListener('scroll', () => {
		heard.scroll += 1;
	});
	scrollBox.addEventListener('scrollend', () => {
		heard.scrollend += 1;
	});
	return {
		wrapper,
		viewport: scrollBox,
		content,
		item,
		engine,
		heard,
		setContentWidth(value) {
			contentWidth = value;
		},
		setContentHeight(value) {
			contentHeight = value;
		},
	};
}
function closeBox(box) {
	box.engine.uninstall();
	box.wrapper.remove();
}
function wheelOn(target, deltaX, deltaY) {
	const wheel = new WheelEvent('wheel', {
		deltaX,
		deltaY,
		bubbles: true,
		cancelable: true,
		composed: true,
	});
	target.dispatchEvent(wheel);
	return wheel;
}
function translateX(text) {
	return Number.parseFloat(String(text).split(' ')[0]);
}
function latestMotion() {
	return motionCalls[motionCalls.length - 1];
}
function devicePx(value) {
	const ratio = globalThis.devicePixelRatio || 1;
	return Math.round(value * ratio) / ratio;
}
function seek(animation, elapsed) {
	now = animation.startTime + elapsed;
	animation.currentTime = elapsed;
}
function tablePlace(animation, elapsed) {
	const stops = easingStops(animation.options.easing);
	const from = Math.abs(translateX(animation.keyframes[0].translate));
	const end = Math.abs(translateX(animation.keyframes[1].translate));
	const output = stopOutput(stops, elapsed / animation.options.duration);
	return from + ((end - from) * output);
}
test('a tween, a glide and a throw each have a closed form', () => {
	assert.equal(tweenPosition(0, 400, LINEAR, 0, 400), 0);
	assert.equal(tweenPosition(0, 400, LINEAR, 400, 400), 400);
	const midway = tweenPosition(0, 400, LINEAR, 100, 400);
	assert.equal(Math.abs(midway - 100) <= 1, true, `linear tween at ${midway}`);
	const span = 45;
	const glideTo = 200;
	const glideMs = span * Math.log(glideTo / 0.5);
	assert.equal(Math.abs(glideDuration(0, glideTo, span) - glideMs) < 1e-6, true);
	const glideAt = 20;
	const glideExpected = glideTo + ((0 - glideTo) * Math.exp(-glideAt / span));
	assert.equal(Math.abs(glidePosition(0, glideTo, glideAt, span) - glideExpected) < 1e-6, true);
	assert.equal(glidePosition(0, glideTo, glideMs, span), glideTo);
	const velocity = 1;
	const restMs = TAU * Math.log((velocity * TAU) / COAST_PX);
	assert.equal(Math.abs(flingRestDuration(velocity) - restMs) < 1e-6, true);
	assert.equal(restMs > TAU * Math.log(velocity / REST), true, 'the coast, not the rest speed, ends the throw');
	const from = 20;
	const thrown = 2;
	const limit = 100;
	const coast = thrown * TAU;
	const share = (limit - from) / coast;
	const edge = -TAU * Math.log(1 - share);
	assert.equal(Math.abs(flingEdgeTime(from, thrown, limit) - edge) < 1e-6, true);
	assert.equal(Math.abs(flingDuration(from, thrown, limit) - edge) < 1e-6, true);
	assert.equal(edge < restMs, true, 'the edge cuts the throw short of rest');
	assert.equal(Math.abs(flingPosition(from, thrown, edge) - limit) < 0.01, true);
	const back = 40;
	const upward = -1.5;
	const backCoast = upward * TAU;
	const backShare = (0 - back) / backCoast;
	const backEdge = -TAU * Math.log(1 - backShare);
	assert.equal(Math.abs(flingEdgeTime(back, upward, 800) - backEdge) < 1e-6, true);
	assert.equal(Math.abs(flingPosition(back, upward, backEdge)) < 0.01, true);
	assert.equal(flingEdgeTime(100, 2, 100), 0);
	assert.equal(flingEdgeTime(0, -2, 100), 0);
	assert.equal(flingEdgeTime(120, 2, 100), 0);
	assert.equal(flingEdgeTime(-4, -2, 100), 0);
	assert.equal(flingDuration(100, 2, 100), 0);
	assert.equal(flingDuration(0, -2, 100), 0);
});
function easingStops(easing) {
	const body = easing.slice('linear('.length, -1);
	const parts = body.split(',');
	const stops = [];
	const count = parts.length;
	for (let index = 0; index < count; index += 1) {
		const bits = parts[index].trim().split(/\s+/);
		stops.push({
			input: Number(bits[1].replace('%', '')) / 100,
			output: Number(bits[0]),
		});
	}
	return stops;
}
function stopOutput(stops, input) {
	if (!(input > 0)) {
		return 0;
	}
	if (input >= 1) {
		return 1;
	}
	const count = stops.length;
	let index = 1;
	while (index < count && stops[index].input < input) {
		index += 1;
	}
	const right = stops[index];
	const left = stops[index - 1];
	const span = right.input - left.input;
	if (!(span > 0)) {
		return right.output;
	}
	const along = (input - left.input) / span;
	return left.output + ((right.output - left.output) * along);
}
function assertCurve(label, easing, duration, placeAt, placeArg) {
	const stops = easingStops(easing);
	assert.equal(stops.length <= 128, true, `${label} knots ${stops.length}`);
	assert.equal(stops.length >= 2, true, label);
	const count = stops.length;
	for (let index = 1; index < count; index += 1) {
		assert.equal(stops[index].input > stops[index - 1].input, true, `${label} stop ${index}`);
	}
	const curveStart = placeAt(placeArg, 0);
	const end = placeAt(placeArg, duration);
	let time = 0;
	while (time < duration) {
		const painted = curveStart + ((end - curveStart) * stopOutput(stops, time / duration));
		const error = Math.abs(painted - placeAt(placeArg, time));
		assert.equal(error <= 0.5, true, `${label} at ${time}ms error ${error}`);
		const next = time + 1;
		if (next >= duration) {
			break;
		}
		time = next;
	}
	const paintedEnd = curveStart + ((end - curveStart) * stopOutput(stops, 1));
	assert.equal(Math.abs(paintedEnd - end) <= 0.5, true, `${label} end`);
}
function throwPlace(velocity, time) {
	return velocity * TAU * (1 - Math.exp(-time / TAU));
}
function glidePlace(distance, time) {
	const span = 45;
	const landed = span * Math.log(distance / 0.5);
	if (time >= landed) {
		return distance;
	}
	const place = distance * (1 - Math.exp(-time / span));
	if (distance - place <= 0.5) {
		return distance;
	}
	return place;
}
function wideBox() {
	const box = makeBox();
	box.setContentWidth(30000);
	box.viewport.style.setProperty('--duration-fast', '180ms');
	return box;
}
function throwCurve(velocity) {
	const box = wideBox();
	box.engine.throwScroll({
		x: velocity,
		y: 0,
	});
	const motion = latestMotion();
	const duration = motion.options.duration;
	const expected = TAU * Math.log((velocity * TAU) / COAST_PX);
	assert.equal(Math.abs(duration - expected) < 0.01, true, `throw ${velocity} duration ${duration}`);
	assert.equal(motion.startTime, now);
	assertCurve(`throw ${velocity}`, motion.options.easing, duration, throwPlace, velocity);
	closeBox(box);
}
function glideCurve(distance) {
	const box = wideBox();
	const wheel = wheelOn(box.viewport, distance, 0);
	assert.equal(wheel.defaultPrevented, true);
	const motion = latestMotion();
	const duration = motion.options.duration;
	const expected = 45 * Math.log(distance / 0.5);
	assert.equal(Math.abs(duration - expected) < 0.01, true, `glide ${distance} duration ${duration}`);
	assert.equal(motion.options.easing.startsWith('linear('), true);
	assertCurve(`glide ${distance}`, motion.options.easing, duration, glidePlace, distance);
	closeBox(box);
}
test('glide and throw easings stay within half a pixel of the closed form', () => {
	installClock();
	const speeds = [
		0.5,
		1,
		2,
		4,
		8,
		12,
	];
	const speedCount = speeds.length;
	for (let index = 0; index < speedCount; index += 1) {
		throwCurve(speeds[index]);
	}
	const distances = [
		40,
		400,
		4000,
	];
	const distanceCount = distances.length;
	for (let index = 0; index < distanceCount; index += 1) {
		glideCurve(distances[index]);
	}
	restoreClock();
});
test('a tween, a glide and a fling each animate translate and read from currentTime', () => {
	installClock();
	const box = makeBox();
	box.viewport.style.setProperty('--ease-out', 'linear');
	box.viewport.style.setProperty('--duration-slow', '400ms');
	box.viewport.scrollTo({
		left: 400,
		behavior: 'smooth',
	});
	const tween = latestMotion();
	assert.equal(tween.id, SYNTHETIC_MOTION_ID);
	assert.equal(tween.options.id, SYNTHETIC_MOTION_ID);
	assert.equal(tween.startTime, now);
	assert.equal(tween.options.duration, 400);
	assert.equal(tween.options.easing, 'cubic-bezier(0, 0, 1, 1)');
	assert.equal(tween.keyframes.length, 2);
	assert.equal(translateX(tween.keyframes[0].translate), 0);
	assert.equal(translateX(tween.keyframes[1].translate), -400);
	tween.currentTime = 100;
	assert.equal(Math.abs(box.viewport.scrollLeft - 100) <= 1, true, `tween read ${box.viewport.scrollLeft}`);
	closeBox(box);
	const gliding = makeBox();
	const glideWheel = wheelOn(gliding.viewport, 120, 0);
	assert.equal(glideWheel.defaultPrevented, true);
	const glide = latestMotion();
	assert.equal(glide.startTime, now);
	assert.equal(glide.options.id, SYNTHETIC_MOTION_ID);
	assert.equal(glide.options.easing.startsWith('linear('), true);
	glide.currentTime = 20;
	assert.equal(gliding.viewport.scrollLeft, devicePx(tablePlace(glide, 20)));
	glide.currentTime = glide.options.duration;
	glide.playState = 'finished';
	frame();
	assert.equal(gliding.viewport.scrollLeft, 120);
	closeBox(gliding);
	const thrown = makeBox();
	thrown.engine.throwScroll({
		x: 1.2,
		y: 0,
	});
	const fling = latestMotion();
	const flingMs = TAU * Math.log((1.2 * TAU) / COAST_PX);
	assert.equal(Math.abs(fling.options.duration - flingMs) < 0.01, true, `fling duration ${fling.options.duration}`);
	assert.equal(fling.options.easing.startsWith('linear('), true);
	assert.equal(fling.id, SYNTHETIC_MOTION_ID);
	assert.equal(fling.startTime, now);
	assert.equal(translateX(fling.keyframes[0].translate), 0);
	assert.equal(fling.keyframes[0].translate.endsWith(' 0px'), true);
	assert.equal(fling.keyframes[1].translate.endsWith(' 0px'), true);
	fling.currentTime = 40;
	assert.equal(thrown.viewport.scrollLeft, devicePx(tablePlace(fling, 40)));
	closeBox(thrown);
	restoreClock();
});
test('each frame of a compositor move sends one scroll and does not write translate', () => {
	installClock();
	const box = makeBox();
	box.engine.throwScroll({
		x: 1,
		y: 0,
	});
	const fling = latestMotion();
	const written = box.content.style.translate;
	for (let index = 1; index <= 4; index += 1) {
		fling.currentTime = index * 20;
		frame();
	}
	assert.equal(box.heard.scroll, 4);
	assert.equal(box.content.style.translate, written, 'the compositor owns the translate until the move ends');
	const expected = TAU * (1 - Math.exp(-80 / TAU));
	assert.equal(Math.abs(box.viewport.scrollLeft - expected) <= 1, true, `after four frames ${box.viewport.scrollLeft}`);
	closeBox(box);
	restoreClock();
});
test('a catch cancels the animation and writes the place it had reached', () => {
	installClock();
	const box = makeBox();
	box.engine.throwScroll({
		x: 1.2,
		y: 0,
	});
	const fling = latestMotion();
	seek(fling, 40);
	const reached = devicePx(tablePlace(fling, 40));
	box.item.dispatchEvent(new PointerEvent('pointerdown', {
		pointerId: 7,
		pointerType: 'touch',
		button: 0,
		clientX: 40,
		clientY: 20,
		bubbles: true,
		cancelable: true,
	}));
	assert.equal(fling.cancelled, true);
	const written = Math.abs(translateX(box.content.style.translate));
	assert.equal(written, reached);
	assert.equal(box.viewport.scrollLeft, reached);
	closeBox(box);
	restoreClock();
});
test('a key stops the throw and starts a tween from the place it had reached', () => {
	installClock();
	const box = makeBox();
	box.viewport.tabIndex = 0;
	box.viewport.style.setProperty('--ease-out', 'linear');
	box.viewport.style.setProperty('--duration-slow', '400ms');
	box.engine.throwScroll({
		x: 1,
		y: 0,
	});
	const fling = latestMotion();
	seek(fling, 25);
	const reached = devicePx(tablePlace(fling, 25));
	box.viewport.dispatchEvent(new KeyboardEvent('keydown', {
		key: 'ArrowRight',
		bubbles: true,
		cancelable: true,
	}));
	assert.equal(fling.cancelled, true);
	const tween = latestMotion();
	assert.equal(tween === fling, false);
	assert.equal(tween.startTime, now);
	assert.equal(tween.options.easing.startsWith('cubic-bezier('), true);
	const start = Math.abs(translateX(tween.keyframes[0].translate));
	const end = Math.abs(translateX(tween.keyframes[1].translate));
	assert.equal(start, reached);
	assert.equal(end, devicePx(start + 40));
	closeBox(box);
	restoreClock();
});
test('a re-aimed glide runs on the compositor from the place it has reached', () => {
	installClock();
	const box = makeBox();
	box.setContentWidth(2000);
	wheelOn(box.viewport, 400, 0);
	const first = latestMotion();
	assert.equal(first.startTime, now);
	seek(first, 30);
	const reached = devicePx(tablePlace(first, 30));
	assert.equal(box.viewport.scrollLeft, reached);
	wheelOn(box.viewport, 80, 0);
	const second = latestMotion();
	assert.equal(first.cancelled, true);
	assert.equal(second === first, false);
	assert.equal(second.startTime, now);
	const start = Math.abs(translateX(second.keyframes[0].translate));
	assert.equal(start, reached);
	assert.equal(box.engine.axisX.to, 480);
	second.currentTime = 12;
	assert.equal(box.viewport.scrollLeft, devicePx(tablePlace(second, 12)));
	closeBox(box);
	restoreClock();
});
test('a resize that cuts a running move plans it again from the current place', () => {
	installClock();
	const box = makeBox();
	box.viewport.style.setProperty('--ease-out', 'linear');
	box.viewport.style.setProperty('--duration-slow', '400ms');
	box.viewport.scrollTo({
		left: 400,
		behavior: 'smooth',
	});
	const tween = latestMotion();
	seek(tween, 80);
	const place = box.viewport.scrollLeft;
	assert.equal(Math.abs(place - 80) <= 1, true, `in flight at ${place}`);
	const limit = Math.ceil(place) + 30;
	box.setContentWidth(300 + limit);
	box.engine.onResize();
	assert.equal(tween.cancelled, true);
	const replanned = latestMotion();
	assert.equal(replanned === tween, false);
	const start = Math.abs(translateX(replanned.keyframes[0].translate));
	const end = Math.abs(translateX(replanned.keyframes[1].translate));
	assert.equal(Math.abs(start - place) <= 1, true, `replanned from ${start}`);
	assert.equal(Math.abs(end - limit) <= 1, true, `replanned to ${end}`);
	box.setContentWidth(1000);
	box.engine.onResize();
	box.engine.throwScroll({
		x: 1.5,
		y: 0,
	});
	const fling = latestMotion();
	seek(fling, 20);
	const flingPlace = box.viewport.scrollLeft;
	const speed = 1.5 * Math.exp(-20 / TAU);
	const flingLimit = Math.ceil(flingPlace) + 25;
	box.setContentWidth(300 + flingLimit);
	box.engine.onResize();
	assert.equal(fling.cancelled, true);
	const continued = latestMotion();
	const continuedStart = Math.abs(translateX(continued.keyframes[0].translate));
	const continuedEnd = Math.abs(translateX(continued.keyframes[1].translate));
	assert.equal(Math.abs(continuedStart - flingPlace) <= 1, true, `throw continues from ${continuedStart}`);
	assert.equal(Math.abs(continuedEnd - flingLimit) <= 1, true, `throw is cut at ${continuedEnd}`);
	const coast = speed * TAU;
	const share = (flingLimit - flingPlace) / coast;
	const edge = -TAU * Math.log(1 - share);
	assert.equal(Math.abs(continued.options.duration - edge) < 1, true, `cut duration ${continued.options.duration}`);
	closeBox(box);
	restoreClock();
});
test('a throw at the end toward the end starts no animation', () => {
	installClock();
	const box = makeBox();
	box.viewport.scrollLeft = 700;
	assert.equal(box.viewport.scrollLeft, 700);
	const calls = motionCalls.length;
	box.engine.throwScroll({
		x: 2,
		y: 0,
	});
	assert.equal(motionCalls.length, calls);
	assert.equal(box.engine.motion, null);
	frame();
	assert.equal(box.engine.axisX.moving(), false);
	assert.equal(box.engine.motion, null);
	closeBox(box);
	restoreClock();
});
test('reduced motion keeps the frame stepper', () => {
	installClock();
	globalThis.matchMedia = function reducedMotion() {
		return {
			matches: true,
			media: '(prefers-reduced-motion: reduce)',
		};
	};
	try {
		const box = makeBox();
		box.viewport.style.setProperty('--duration-slow', '400ms');
		box.viewport.scrollTo({
			left: 400,
			behavior: 'smooth',
		});
		assert.equal(motionCalls.length, 0);
		runFrames(40);
		assert.equal(box.viewport.scrollLeft, 400);
		assert.equal(box.heard.scroll > 1, true);
		closeBox(box);
	} finally {
		globalThis.matchMedia = originalMedia;
		restoreClock();
	}
});
function translatePart(text, part) {
	const parts = String(text).trim().split(/\s+/);
	const token = parts[part] || parts[0];
	return Number.parseFloat(token);
}
function blockBox() {
	const box = makeBox();
	box.setContentHeight(80000);
	box.engine.configure({
		axis: 'y',
	});
	box.viewport.style.setProperty('--duration-slow', '400ms');
	box.viewport.style.setProperty('--ease-out', 'cubic-bezier(0.4, 0, 0.2, 1)');
	return box;
}
function paintedBlock(box) {
	return -translatePart(box.content.style.translate, 1) + box.engine.extentBefore;
}
function animatedBlock(animation, elapsed) {
	const stops = easingStops(animation.options.easing);
	const from = translatePart(animation.keyframes[0].translate, 1);
	const end = translatePart(animation.keyframes[1].translate, 1);
	const output = stopOutput(stops, elapsed / animation.options.duration);
	return from + ((end - from) * output);
}
test('setExtent lengthens the block axis and the translate keeps the laid-out place', () => {
	installClock();
	const box = blockBox();
	const plainHeight = box.viewport.scrollHeight;
	const plainLimit = box.engine.limit('y');
	box.engine.setExtent(2000000, 3000000);
	assert.equal(box.viewport.scrollHeight, plainHeight + 5000000);
	assert.equal(box.engine.limit('y'), plainLimit + 5000000);
	box.viewport.scrollTop = 1000;
	assert.equal(translatePart(box.content.style.translate, 1), -(1000 - 2000000));
	assert.equal(paintedBlock(box), 1000);
	box.engine.setExtent(0, 0);
	assert.equal(box.viewport.scrollHeight, plainHeight);
	assert.equal(box.engine.limit('y'), plainLimit);
	assert.equal(translatePart(box.content.style.translate, 1), -1000);
	closeBox(box);
	restoreClock();
});
test('a change of the pad before a throw releases it without moving the painted place', () => {
	installClock();
	const box = blockBox();
	box.engine.throwScroll({
		y: 2,
	});
	const fling = latestMotion();
	seek(fling, 40);
	const place = box.viewport.scrollTop;
	const painted = -animatedBlock(fling, 40) + box.engine.extentBefore;
	box.engine.setExtent(2000000, 0);
	assert.equal(fling.cancelled, true);
	assert.equal(box.engine.motion, null);
	assert.equal(box.engine.axisY.mode, 'fling');
	assert.equal(box.engine.axisY.compositor, false);
	assert.equal(Math.abs(box.viewport.scrollTop - place) <= 1, true, `place ${box.viewport.scrollTop}`);
	assert.equal(Math.abs(paintedBlock(box) - painted) < 1, true, `painted ${paintedBlock(box)} from ${painted}`);
	closeBox(box);
	restoreClock();
});
test('a rebased tween keeps the curve it was planned with', () => {
	installClock();
	const box = blockBox();
	box.viewport.scrollTo({
		top: 800,
		behavior: 'smooth',
	});
	const tween = latestMotion();
	const curve = [
		0.4,
		0,
		0.2,
		1,
	];
	assert.equal(box.engine.axisY.duration, 400);
	assert.equal(box.engine.axisY.from, 0);
	assert.equal(box.engine.axisY.to, 800);
	seek(tween, 100);
	const started = box.engine.axisY.start;
	box.engine.setExtent(1500, 0);
	assert.equal(tween.cancelled, true);
	assert.equal(box.engine.axisY.mode, 'tween');
	assert.equal(box.engine.axisY.from, 0);
	assert.equal(box.engine.axisY.to, 800);
	assert.equal(box.engine.axisY.start, started);
	assert.equal(box.engine.axisY.duration, 400);
	assert.equal(box.engine.axisY.curve[0], curve[0]);
	assert.equal(box.engine.axisY.curve[1], curve[1]);
	assert.equal(box.engine.axisY.curve[2], curve[2]);
	assert.equal(box.engine.axisY.curve[3], curve[3]);
	frame();
	const continued = tweenPosition(0, 800, curve, 116, 400);
	const restartedFrom = tweenPosition(0, 800, curve, 100, 400);
	const restarted = tweenPosition(restartedFrom, 800, curve, 16, 300);
	assert.equal(Math.abs(continued - restarted) > 1, true, `continued ${continued} restarted ${restarted}`);
	assert.equal(Math.abs(box.viewport.scrollTop - continued) <= 1, true, `tween ${box.viewport.scrollTop}`);
	closeBox(box);
	restoreClock();
});
