import { emitDelegate } from 'uwc/core/dom/delegate.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { globalState } from 'uwc/core/state/globalState.js';
/*
 * Theme registry + document-level switcher.
 *
 * THEMES is a live Map (id → descriptor) so themes can be registered at
 * runtime via `registerTheme({ id, label, mode, href? })`. A user theme is
 * added beside the built-ins. `unregisterTheme(id)` removes one. Registering
 * an id that is already present replaces that entry only.
 * A built-in href is `./themes/{id}.css` beside this module. A user theme
 * passes its own root-absolute href. An omitted href resolves to the built-in
 * file of that id.
 *
 * A stored id the registry holds is the user's choice. With no choice (an
 * unset key, or an unknown / stale id) the page shows the app default when
 * `globalState.defaultTheme` names a registered theme, and DEFAULT_THEME,
 * dark, otherwise, whatever the system or the hour. An unknown id passed to
 * `setTheme` falls back to that same default: the configured theme when it
 * is registered, and dark otherwise. Resolving the default does NOT write
 * `theme.mode` — only an explicit `setTheme(id)` (user pick / profile
 * apply) persists. An unset key stays unset, so a later default change is
 * still visible to first-visit users. A key an older boot wrote as a
 * fallback cannot be told from a real choice, so it is kept as one. A
 * consumer blocking script that seeded `theme.mode` before this module
 * loaded is not required.
 * This module is the SINGLE owner of theme boot AND of the theme <link>
 * element itself: the top-level `setTheme(getTheme(), { persist: false })`
 * below creates the sheet if the page has none, then applies the resolved
 * theme (link swap + dataset attributes) at module load — no inline HTML
 * script and no hand-written <link> involved. A page only has to IMPORT this
 * module. The body is empty until components mount, so the default sheet
 * never paints content.
 */
export const DEFAULT_THEME = 'dark';
export const THEMES = new Map();
/**
 * Add one or more themes to the registry. Safe to call at runtime — a theme
 * registered after boot is immediately selectable via setTheme and shows up
 * in any UI that iterates THEMES on its next render.
 * @param {...object} themes - Descriptors: { id, label, mode, href? }.
 * @returns {Map} The THEMES registry.
 */
export function registerTheme(...themes) {
	for (let themeIndex = 0; themeIndex < themes.length; themeIndex++) {
		THEMES.set(themes[themeIndex].id, themes[themeIndex]);
	}
	return THEMES;
}
function builtinTheme(id, label, mode) {
	return {
		id,
		label,
		mode,
		href: `./themes/${id}.css`,
	};
}
registerTheme(
	builtinTheme('hypr', 'Hypr', 'dark'),
	builtinTheme('midnight', 'Midnight', 'dark'),
	builtinTheme('dark', 'Dark', 'dark'),
	builtinTheme('light', 'Light', 'light')
);
/**
 * Remove one theme. The other entries stay. A stored choice or an app default
 * that named it is cleared, and the page applies the fallback without writing
 * a new choice.
 * @param {string} id - Theme id. A renamed id removes the theme it became.
 * @returns {Promise<boolean>} False when the id was not registered.
 */
export function unregisterTheme(id) {
	const resolved = currentThemeId(id);
	if (!THEMES.has(resolved)) {
		return Promise.resolve(false);
	}
	THEMES.delete(resolved);
	if (globalState.get('defaultTheme') === resolved) {
		globalState.set({
			defaultTheme: '',
		});
	}
	const stored = localStorage.getItem('theme.mode');
	const wasStored = currentThemeId(stored) === resolved;
	if (wasStored) {
		localStorage.removeItem('theme.mode');
	}
	const active = document.documentElement.dataset.theme;
	if (active === resolved || wasStored) {
		return setTheme(getTheme(), {
			persist: false,
		}).then(() => {
			return true;
		});
	}
	return Promise.resolve(true);
}
/*
 * An id a theme used to have. A stored choice or a saved profile that still
 * holds one reads as that theme's id now, so the pick survives the rename.
 */
const RENAMED_THEMES = new Map([['codex', 'light']]);
function currentThemeId(id) {
	return RENAMED_THEMES.get(id) ?? id;
}
/*
 * The managed sheet is tagged with `data-uwc-id="theme"`. The attribute is the
 * contract — not the element's `id` (which a page may already be using for its
 * own purposes) and never an href shape, which misses a page that has no such
 * link and can take over an unrelated sheet under a `themes/` path.
 */
const THEME_LINK_ID = 'theme';
const THEME_LINK_SELECTOR = `link[data-uwc-id="${THEME_LINK_ID}"]`;
/*
 * Every theme sheet the page has loaded stays in <head>, parsed. The owned one
 * applies. The rest are parked under media "not all", which keeps a sheet out
 * of the cascade without dropping it, so a switch back flips in the same task
 * instead of parsing the file again. The disabled attribute cannot park a
 * sheet: setting it drops the parsed sheet, and clearing it fetches the file
 * again a task later, so a frame could paint with no theme tokens at all and
 * fonts, radii and paddings would fall back and then return. Re-inserting a
 * link drops its sheet the same way, so a parked link never moves. A new theme
 * link goes right after the owned one, so the theme sheets stay together and
 * each takes the same place in the cascade.
 */
const PARKED_MEDIA = 'not all';
const sheetByHref = new Map();
function rememberSheet(link) {
	const href = link?.href;
	if (href) {
		sheetByHref.set(href, link);
	}
}
function cachedSheet(href) {
	const link = sheetByHref.get(href);
	if (link?.isConnected) {
		return link;
	}
	return null;
}
function parkSheet(link) {
	link.removeAttribute('data-uwc-id');
	link.media = PARKED_MEDIA;
}
function ownSheet(link) {
	link.removeAttribute('media');
	link.dataset.uwcId = THEME_LINK_ID;
	rememberSheet(link);
}
/*
 * Theme hrefs resolve against THIS MODULE's url — never the page url and never
 * an existing <link>. Pages sit at different depths (/, /perf/,
 * /shootout/), so a document-relative path resolves differently on each one;
 * import.meta.url is the same everywhere. A registered theme's own `href`
 * resolves by the same rule, so one path convention covers built-ins and
 * runtime-registered themes alike (an absolute href is unaffected).
 */
function themeHref(theme) {
	const href = theme.href ?? `./themes/${theme.id}.css`;
	return new URL(href, import.meta.url).href;
}
/*
 * Point a link at its href and wait for it to land. Settles on load OR error,
 * so a missing theme file cannot strand a switch.
 */
function loadStylesheet(link, href) {
	return new Promise((resolve) => {
		function settle() {
			link.onload = null;
			link.onerror = null;
			resolve();
		}
		link.onload = settle;
		link.onerror = settle;
		link.href = href;
	});
}
/*
 * The link that holds a theme's sheet, loaded and parked, so the page does not
 * change while it loads. A sheet parsed on an earlier switch is reused. On a
 * page with no theme link yet, the new one goes at the end of <head>.
 */
async function themeSheet(owned, href) {
	const cached = cachedSheet(href);
	if (cached) {
		return cached;
	}
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.media = PARKED_MEDIA;
	if (owned) {
		owned.after(link);
	} else {
		document.head.append(link);
	}
	await loadStylesheet(link, href);
	rememberSheet(link);
	return link;
}
/*
 * Emit a theme event whose listeners enlist their work in `pending`, the
 * ExtendableEvent.waitUntil shape, and settle once all of it has. A listener
 * that fails is let go: one component must not strand the switch, it only
 * adopts a frame late.
 */
async function emitAndSettle(eventName, data) {
	const pending = [];
	emitDelegate(eventName, {
		...data,
		pending,
	});
	if (pending.length === 0) {
		return;
	}
	await Promise.allSettled(pending);
}
function applyThemeAttributes(theme) {
	document.documentElement.dataset.theme = theme.id;
	document.documentElement.dataset.themeMode = theme.mode;
	/*
	 * Publish the active id on the reactive global store — the single source
	 * of truth every theme UI (top-bar dropdown, settings select) renders
	 * from, so they can never drift out of sync. The store drops identical
	 * writes without notifying, so this can't feed back into a render loop.
	 */
	globalState.set({
		theme: theme.id,
	});
	/*
	 * Announce so themed components hot-swap their per-component theme
	 * sub-modules (core/environment/themeStyles.js). Fires after the attribute
	 * flip and in the same task as the sheet swap, so a listener reading
	 * documentElement.dataset.theme sees the new id with the new tokens live.
	 * Each component enlists its adoption, and the switch settles once every
	 * one is in.
	 */
	return emitAndSettle('theme:change', {
		id: theme.id,
		mode: theme.mode,
	});
}
/*
 * The one step a switch is seen in: the theme sheet, the data-theme attributes
 * and every component's theme sheet change together. Everything was loaded
 * beforehand, so nothing here waits on the network, and the next frame paints
 * the new theme whole. The old sheet is parked before the new one is owned,
 * so two links never carry the theme id.
 */
function commitTheme(theme, owned, next) {
	if (owned && owned !== next) {
		parkSheet(owned);
	}
	ownSheet(next);
	return applyThemeAttributes(theme);
}
/*
 * A fade's `ready` rejects when the fade is skipped: on a hidden page, or when
 * the next switch starts before it played. The skip is expected and the update
 * itself is followed through updateCallbackDone, so the rejection is marked
 * handled here and dropped.
 */
function dropSkippedFade() {}
/*
 * Commit, cross-faded when the caller asks for it: the page holds its last
 * frame while the commit runs, then fades into the new theme, its colours and
 * its shapes alike. The timing is the ::view-transition-group(root) rule in
 * styles/index.css. Only the commit runs inside the fade, because the page is
 * frozen while it runs; the loading is done before. With no transition API, or
 * with reduced motion asked for, the commit lands without a fade. Settles when
 * the update is in, not when the fade ends, so a quick second switch does not
 * queue behind it.
 */
function commitSwitch(theme, owned, next, transition) {
	if (!transition || !document.startViewTransition || prefersReducedMotion()) {
		return commitTheme(theme, owned, next);
	}
	const fade = document.startViewTransition(() => {
		return commitTheme(theme, owned, next);
	});
	fade.ready.catch(dropSkippedFade);
	return fade.updateCallbackDone;
}
/*
 * Prepare, then commit. The theme sheet loads parked, and every live component
 * warms its own theme sheet for the new id (theme:preload), while the page
 * still shows the old theme whole. A component that cannot preload does not
 * stop the switch; it adopts a frame late.
 */
async function swapToTheme(theme, transition) {
	const owned = document.querySelector(THEME_LINK_SELECTOR);
	rememberSheet(owned);
	const href = themeHref(theme);
	const next = owned?.href === href ? owned : await themeSheet(owned, href);
	await emitAndSettle('theme:preload', {
		id: theme.id,
	});
	return commitSwitch(theme, owned, next, transition);
}
/*
 * Swaps are serialized through this chain: a rapid second switch queues behind
 * the in-flight one instead of racing it (two concurrent swaps could both load
 * the same sheet and leave a duplicate link behind). The chain continues on
 * rejection so one failed swap can never brick theme switching.
 */
let pendingSwap = Promise.resolve();
/**
 * Switch the active theme. The new sheet and every component's theme sheet
 * load first while the page keeps the old theme, then all of it changes in one
 * step, so no frame mixes the two. Persists `theme.mode` unless
 * `{ persist: false }` — boot uses that so resolving the default cannot
 * masquerade as a user choice.
 * @param {string} id - Theme id to activate. A renamed id is that theme's id now. An unknown id falls back to the app default: globalState.defaultTheme when that id is registered, otherwise DEFAULT_THEME (dark).
 * @param {{ persist?: boolean, transition?: boolean }} [options] - `persist: false` applies without writing storage. `transition: true` cross-fades the page into the theme, for a switch the user picks.
 * @returns {Promise<void>} Resolves once this switch is applied: the sheets, data-theme and every component's theme sheet. A cross-fade may still be playing.
 */
export function setTheme(id, options) {
	const theme = THEMES.get(currentThemeId(id)) ?? THEMES.get(defaultThemeId());
	if (options?.persist !== false) {
		localStorage.setItem('theme.mode', theme.id);
	}
	function run() {
		return swapToTheme(theme, options?.transition === true);
	}
	pendingSwap = pendingSwap.then(run, run);
	return pendingSwap;
}
export function themeChoice() {
	const stored = currentThemeId(localStorage.getItem('theme.mode'));
	if (stored && THEMES.has(stored)) {
		return stored;
	}
	return '';
}
function configuredTheme() {
	const configured = currentThemeId(globalState.get('defaultTheme'));
	if (configured && THEMES.has(configured)) {
		return configured;
	}
	return '';
}
/**
 * The first-visit theme. Writes `globalState.defaultTheme`. When nothing is
 * stored under theme.mode, applies it without writing a choice.
 * @param {string} id - A registered theme id. An unknown id is kept and ignored
 * until that id is registered; resolution then stays on DEFAULT_THEME.
 * @returns {Promise<void>}
 */
export function setDefaultTheme(id) {
	globalState.set({
		defaultTheme: currentThemeId(id),
	});
	if (themeChoice()) {
		return Promise.resolve();
	}
	return setTheme(getTheme(), {
		persist: false,
	});
}
/* The id a first visit and an unknown setTheme id resolve to. */
function defaultThemeId() {
	return configuredTheme() || DEFAULT_THEME;
}
export function getTheme() {
	return themeChoice() || defaultThemeId();
}
export function clearThemeChoice() {
	localStorage.removeItem('theme.mode');
	return setTheme(getTheme(), {
		persist: false,
	});
}
// Apply the resolved theme on load without writing the default as a choice.
await setTheme(getTheme(), {
	persist: false,
});
