/**
 * <i0-component name="theme-select" tag="ui-theme-select" version="1.9.0">
 *
 * NAME: theme-select
 * TAG: ui-theme-select
 * VERSION: 1.9.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The theme picker: a menu of every theme, with the active one checked.
 * It is a preset of ui-menu in selection mode, with the compact chip
 * trigger, rows from the live THEMES registry, and the active theme's
 * dashed ring springing into a check ring. iconFace turns the trigger
 * into a single theme icon for slim spaces. A pick cross-fades the
 * whole page into the theme.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-theme-select
 *   @theme-select:change=${this.handleTheme}></ui-theme-select>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // theme-select:change detail.data is value, item.
 * // The rows and the picked id follow the theme list. A pick calls setTheme.
 * static state = {
 *   theme: '',
 * };
 * handleTheme(domEvent) {
 *   this.state.theme = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * theme-select:change { value:string, item:object }
 * theme-select:select { value:string, item:object, index:number, href:string, path:array }
 * theme-select:open
 * theme-select:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-theme-toggle
 * ui-menu
 * ui-icon-menu
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIMenu } from 'uwc/menu/index.js';
import { setTheme, THEMES } from './theme-manager.js';
/*
 * ui-theme-select — the theme picker, a preset of ui-menu in selection mode:
 * the compact chip trigger, rows from the live THEMES registry (a runtime
 * registerTheme shows up), value mirrored from global.theme. Each row's
 * check column is a dashed ring that becomes a check ring when its theme
 * is active. The check uses ui-icon's spring swap.
 */
/*
 * The face glyph when faceIcon is empty. Two themes read as light and dark:
 * the contrast mark, whose half turn swaps the drawn half. More read as a
 * swatch book, since a two-tone mark would name only two of them; it tips on
 * its hinge and walks the colour wheel (the palette recipe).
 */
const THEME_FACES = Object.freeze({
	pair: Object.freeze({
		icon: 'contrast',
		animated: 'daynight',
	}),
	many: Object.freeze({
		icon: 'swatch-book',
		animated: 'palette',
	}),
});
function themeItems() {
	const items = [];
	for (const theme of THEMES.values()) {
		items.push({
			value: theme.id,
			label: theme.label,
		});
	}
	return items;
}
export class UIThemeSelect extends UIMenu {
	static url = import.meta.url;
	static styles = {
		themeSelect: './index.css',
	};
	static state = {
		selection: 'single',
		variant: 'compact',
		placeholder: 'Theme',
		// No caption. An empty button name keeps "Menu" out of the accessible name.
		text: '',
		checkIcon: 'circle-dashed',
		activeCheckIcon: 'circle-check',
		feature: 'theme-select',
		/*
		 * The compact icon face's glyph (iconFace true) and its motion. Empty
		 * picks by the theme count: contrast for two, swatch-book for more.
		 * The chip face never shows it.
		 */
		faceIcon: '',
		// The name's prefix, so either face reads "Theme: Dark".
		aria: {
			label: 'Theme',
		},
	};
	onConnect() {
		super.onConnect();
		this.syncThemes();
		this.observeGlobal('theme', this.syncThemes);
	}
	// Rebuild from THEMES so a runtime registerTheme() shows up.
	syncThemes() {
		this.state.items = themeItems();
		this.state.value = this.global.theme;
	}
	/*
	 * The icon face shows the picked row's icon, else the menu's icon. Theme
	 * rows carry none, so faceIcon fills in on that face only: setting icon
	 * would put the glyph on the chip as well.
	 */
	iconTriggerName() {
		return super.iconTriggerName() || this.state.faceIcon || this.themeFace().icon;
	}
	iconTriggerAnimated() {
		if (this.state.iconAnimated || this.state.faceIcon) {
			return this.state.iconAnimated;
		}
		return this.themeFace().animated;
	}
	// The rows follow THEMES, so their count is the reactive theme count.
	themeFace() {
		if (this.state.items.length > 2) {
			return THEME_FACES.many;
		}
		return THEME_FACES.pair;
	}
	/*
	 * Tab passes immediate so the chip closes before the key moves on. A pick
	 * is the user's, so the page cross-fades into the theme.
	 */
	selectIndex(index, immediate) {
		super.selectIndex(index, immediate);
		setTheme(this.state.value, {
			transition: true,
		});
	}
}
customElements.define('ui-theme-select', UIThemeSelect);
