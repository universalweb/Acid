/**
 *	NAME: Animated icon registry
 *
 *	── DESCRIPTION ──────────────────────────────────────────────────────
 *	Wallet-site motion recipes, keyed by NAME so ui-icon (and every
 *	consumer that already passes a name string — menu checkIcon, nav
 *	trigger, menubar row, icon-button) can resolve them through the
 *	existing icon channel. Keys live under `animation-` so they never steal
 *	a Lucide sprite id (compass, hop, rainbow, settings, sidebar are
 *	glyphs). `state.animated` remains the explicit recipe override
 *	(any glyph + any recipe). Recipes themselves (data-animate values)
 *	keep the wallet names: bob, compass, hop, flip, rainbow, settings,
 *	sidebar.
 *	REJECTED: a family of per-recipe custom elements (parallel icon
 *	system; consumers still mount <ui-icon>; catalog explosion).
 *	REJECTED: adding an `animated` field to menubar / nav-section /
 *	menu-item / button (N call-site changes; fails dual-use by name).
 *	REJECTED: registering the raw recipe names that collide with
 *	Lucide (every static compass / settings / hop would start moving).
 *	REJECTED: a second renderer or nested CE inside ui-icon — the
 *	glyph is still a sprite <use>; motion is CSS on data-animate.
 *
 *	Two kinds of recipe. HOVER recipes (the wallet ones above) move while
 *	the pointer is over the icon or an ancestor that sets
 *	--ui-icon-anim-state. ENTRANCE recipes play once when the glyph is
 *	shown — on mount, when a hidden icon shows, when a glyph swaps in —
 *	and rest on the plain glyph. ENTRANCE_RECIPES maps a glyph to the
 *	entrance made for it, and each pair is also a standalone name:
 *	animation-tick is the check drawing itself, usable anywhere a name is.
 *	A control that shows a mark passes entranceRecipe(glyph) as
 *	state.animated, so every glyph arrives its own way and any glyph
 *	without one wipes in with reveal.
 *	─────────────────────────────────────────────────────────────────────
 *
 *	── META ─────────────────────────────────────────────────────────────
 *	Author: TM-UWC-i0
 *	Date: 2026-09-05
 *	─────────────────────────────────────────────────────────────────────
 */
/*
 * Entrance recipes by the glyph each was made for. The motion fits what the
 * mark means: the check is ticked, the bar of a partial pick grows from its
 * centre, the cross grows out from where its strokes meet, a ring closes, a ban
 * lands like a stamp, a star spins in with a glint, a heart beats twice.
 */
export const ENTRANCE_RECIPES = Object.freeze({
	check: 'tick',
	minus: 'extend',
	x: 'strike',
	circle: 'orbit',
	ban: 'stamp',
	star: 'twinkle',
	heart: 'beat',
});
// The entrance for a glyph with none of its own.
export const ENTRANCE_FALLBACK = 'reveal';
const HOVER_ICONS = {
	'animation-bob': Object.freeze({
		glyph: 'wallet',
		animate: 'bob',
	}),
	'animation-compass': Object.freeze({
		glyph: 'compass',
		animate: 'compass',
	}),
	'animation-hop': Object.freeze({
		glyph: 'users',
		animate: 'hop',
	}),
	'animation-flip': Object.freeze({
		glyph: 'repeat-2',
		animate: 'flip',
	}),
	'animation-rainbow': Object.freeze({
		glyph: 'bot',
		animate: 'rainbow',
	}),
	'animation-settings': Object.freeze({
		glyph: 'settings',
		animate: 'settings',
	}),
	'animation-sidebar': Object.freeze({
		glyph: 'panel-left',
		animate: 'sidebar',
	}),
	'animation-palette': Object.freeze({
		glyph: 'palette',
		animate: 'palette',
	}),
};
// Each entrance is also a name: animation-<recipe> draws its own glyph.
function entranceIcons() {
	const icons = {};
	const glyphs = Object.keys(ENTRANCE_RECIPES);
	const glyphCount = glyphs.length;
	for (let index = 0; index < glyphCount; index += 1) {
		const glyph = glyphs[index];
		const animate = ENTRANCE_RECIPES[glyph];
		icons[`animation-${animate}`] = Object.freeze({
			glyph,
			animate,
		});
	}
	return icons;
}
export const ANIMATED_ICONS = Object.freeze({
	...HOVER_ICONS,
	...entranceIcons(),
});
export function resolveAnimatedIcon(iconName) {
	if (!iconName) {
		return null;
	}
	return ANIMATED_ICONS[iconName] ?? null;
}
/**
 * The entrance for a glyph a control is about to show, for state.animated.
 * An animation- name already carries its recipe, so it answers '' and the
 * registry supplies it.
 * @param {string} iconName - A glyph name, or an animation- name.
 * @returns {string} The recipe, or '' for no name.
 */
export function entranceRecipe(iconName) {
	if (!iconName || ANIMATED_ICONS[iconName]) {
		return '';
	}
	return ENTRANCE_RECIPES[iconName] ?? ENTRANCE_FALLBACK;
}
