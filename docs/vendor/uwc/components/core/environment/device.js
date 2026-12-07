/*
 * Device detection — the ONLY module in the client allowed to read
 * `navigator.userAgent`, `navigator.userAgentData`, `navigator.platform`,
 * `maxTouchPoints`, `hardwareConcurrency` and `deviceMemory`. One-shot at
 * module load; none of these change at runtime, so every consumer reads a
 * precomputed const instead of re-running regex sniffing.
 *
 * Core-loaded (see core/index.js) — the detection runs while the framework
 * module graph evaluates, before any component boots. Results are available
 * two ways:
 *   • module consts — `import { isMobile, isApple } from '…/device.js'`
 *   • globalState   — `environment.device.{os,browser,browserVersion,cpuCores,deviceMemory,mobile,mac,…}` for
 *     template bindings and observers.
 */
import { globalState } from '../state/globalState.js';
import { isString } from '../utilities.js';
const navigatorRef = globalThis.navigator;
export const userAgent = navigatorRef?.userAgent ?? '';
export const isTouch = (navigatorRef?.maxTouchPoints ?? 0) > 0;
/*
 * Whether the engine runs scroll-driven animations. The shared adaptive
 * scroll fade (util-scroll-fade) rides a box's own scroll timeline; an engine
 * without one keeps that fade static.
 */
export const scrollTimelines = globalThis.CSS?.supports?.('animation-timeline: scroll()') === true;
/*
 * `userAgentData.platform` survives UA reduction/freezing; `navigator.platform`
 * is the legacy fallback; the UA string is the last resort.
 */
const platform = navigatorRef?.userAgentData?.platform || navigatorRef?.platform || userAgent;
function detectOS() {
	if ((/iPhone|iPad|iPod/).test(userAgent)) {
		return 'iOS';
	}
	if ((/Android/).test(userAgent)) {
		return 'Android';
	}
	if ((/Mac OS X|Macintosh/).test(userAgent)) {
		/*
		 * iPadOS ships a desktop "Macintosh" UA; a touch-capable "Mac" is
		 * actually an iPad. No shipping Mac reports touch points.
		 */
		return isTouch ? 'iOS' : 'macOS';
	}
	if ((/Windows/).test(userAgent)) {
		return 'Windows';
	}
	if ((/Linux/).test(userAgent)) {
		return 'Linux';
	}
	return 'unknown';
}
const BRAND_NOISE = /not.?a.?brand/i;
const VERSION_TOKEN = {
	Edge: /(?:Edg|EdgiOS|Edge)\/(\d+)/i,
	Opera: /(?:OPR|Opera)\/(\d+)/i,
	Firefox: /(?:Firefox|FxiOS)\/(\d+)/i,
	Chrome: /(?:HeadlessChrome|Chrome|CriOS)\/(\d+)/i,
	Safari: /Version\/(\d+)/i,
};
/*
 * A UA string or a "Name version" label. Edge and Opera are tested before
 * Chrome because their strings also contain Chrome. CriOS, FxiOS and EdgiOS
 * name the browser; `engine` still reports WebKit for those builds.
 * Chromium is the Chrome family.
 */
export function browserFamily(value) {
	const text = isString(value) ? value.toLowerCase() : '';
	if (text.includes('edg')) {
		return 'Edge';
	}
	if (text.includes('opr') || text.includes('opera')) {
		return 'Opera';
	}
	if (text.includes('firefox') || text.includes('fxios')) {
		return 'Firefox';
	}
	if (text.includes('chrome') || text.includes('crios') || text.includes('chromium')) {
		return 'Chrome';
	}
	if (text.includes('safari')) {
		return 'Safari';
	}
	return 'unknown';
}
function majorDigits(version) {
	const match = String(version ?? '').match(/\d+/);
	return match ? match[0] : '';
}
/*
 * Brands win over the UA string. A "Not A Brand" entry is skipped. The brand
 * whose family matches the UA wins; otherwise the first real brand.
 */
export function browserVersionOf(brands, text) {
	const family = browserFamily(text);
	if (Array.isArray(brands)) {
		let fallback = '';
		const count = brands.length;
		for (let index = 0; index < count; index += 1) {
			const entry = brands[index];
			const brand = entry?.brand;
			if (!brand || BRAND_NOISE.test(brand)) {
				continue;
			}
			const version = majorDigits(entry.version);
			if (!version) {
				continue;
			}
			if (browserFamily(brand) === family) {
				return version;
			}
			if (!fallback) {
				fallback = version;
			}
		}
		if (fallback) {
			return fallback;
		}
	}
	const pattern = VERSION_TOKEN[family];
	if (!pattern) {
		return '';
	}
	const found = pattern.exec(isString(text) ? text : '');
	return found ? found[1] : '';
}
function detectEngine() {
	if ((/Gecko\/20/).test(userAgent)) {
		return 'Gecko';
	}
	if ((/AppleWebKit/).test(userAgent) && (/Chrome|Edg|OPR/).test(userAgent)) {
		return 'Blink';
	}
	if ((/AppleWebKit/).test(userAgent)) {
		return 'WebKit';
	}
	return 'unknown';
}
export const os = detectOS();
function detectDeviceType() {
	if ((/Mobi|iPhone|iPod|Android.*Mobile/i).test(userAgent)) {
		return 'mobile';
	}
	if ((/iPad|Tablet|Android(?!.*Mobile)/i).test(userAgent)) {
		return 'tablet';
	}
	if (os === 'iOS' && isTouch) {
		return 'tablet';
	}
	return 'desktop';
}
export const browser = browserFamily(userAgent);
export const browserVersion = browserVersionOf(navigatorRef?.userAgentData?.brands, userAgent);
export const cpuCores = Number.isFinite(navigatorRef?.hardwareConcurrency) ? navigatorRef.hardwareConcurrency : null;
export const deviceMemory = Number.isFinite(navigatorRef?.deviceMemory) ? navigatorRef.deviceMemory : null;
export const engine = detectEngine();
export const deviceType = detectDeviceType();
export const isMobile = deviceType === 'mobile';
export const isTablet = deviceType === 'tablet';
export const isDesktop = deviceType === 'desktop';
export const isIOS = os === 'iOS';
export const isAndroid = os === 'Android';
export const isMac = os === 'macOS';
export const isWindows = os === 'Windows';
export const isLinux = os === 'Linux';
/*
 * Apple platform → the ⌘/meta modifier convention (hotkeys' `mod` alias).
 * The platform test is the belt for reduced-UA browsers where the UA string
 * alone under-reports.
 */
export const isApple = isMac || isIOS || (/mac|iphone|ipad|ipod/i).test(platform);
globalState.set({
	'environment.device': {
		os,
		browser,
		browserVersion,
		cpuCores,
		deviceMemory,
		engine,
		deviceType,
		mobile: isMobile,
		tablet: isTablet,
		desktop: isDesktop,
		touch: isTouch,
		apple: isApple,
		mac: isMac,
		ios: isIOS,
		android: isAndroid,
		windows: isWindows,
		linux: isLinux,
		pixelRatio: globalThis.devicePixelRatio,
	},
});
