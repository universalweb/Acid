/**
 * <i0-component name="theme-toggle" tag="ui-theme-toggle" version="1.2.0">
 *
 * NAME: theme-toggle
 * TAG: ui-theme-toggle
 * VERSION: 1.2.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-theme-toggle — flips between two themes, a light side and a dark
 * side. The icon menu face shows the current side's icon and lists both
 * themes. The switch face sets a sun and a moon around a switch. Both
 * read and write the one theme store (global.theme, setTheme). A pick
 * or a flip cross-fades the whole page into the theme.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-theme-toggle @theme-toggle:change=${this.handleThemeChange}></ui-theme-toggle>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // detail.data is { value }: the theme id the toggle applied.
 * static state = {
 *   theme: '',
 * };
 * handleThemeChange(domEvent) {
 *   this.state.theme = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * theme-toggle:change { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-theme-select
 * ui-icon-menu
 * ui-switch
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/icon-menu/index.js';
import 'uwc/switch/index.js';
import { WebComponent } from 'uwc';
import { setTheme, THEMES } from 'uwc/theme-select/theme-manager.js';
/*
 * ui-theme-toggle — flips between two registered themes, a light side and a
 * dark side. global.theme is the one store: the toggle reads it, and a pick
 * or a flip calls setTheme. A theme outside the pair takes the side of its
 * mode, so midnight reads as the dark side of light and dark.
 */
/**
 * The side a theme sits on: its place in the pair, else the place of the
 * member that shares its mode, else the first side.
 * @param {string} themeId - The current theme id.
 * @param {Array<string>} pair - Two theme ids, the light side first.
 * @param {Map} registry - Registered themes by id.
 * @returns {number} 0 for the first side, 1 for the second.
 */
export function themeSide(themeId, pair, registry = THEMES) {
	const place = pair.indexOf(themeId);
	if (place === 0 || place === 1) {
		return place;
	}
	const mode = registry.get(themeId)?.mode;
	if (mode && registry.get(pair[1])?.mode === mode && registry.get(pair[0])?.mode !== mode) {
		return 1;
	}
	return 0;
}
/**
 * The theme a flip moves to: the member on the other side.
 * @param {string} themeId - The current theme id.
 * @param {Array<string>} pair - Two theme ids, the light side first.
 * @param {Map} registry - Registered themes by id.
 * @returns {string} The other side's theme id.
 */
export function flipTarget(themeId, pair, registry = THEMES) {
	return pair[1 - themeSide(themeId, pair, registry)];
}
/**
 * The menu rows: each theme of the pair with its label and its side's icon.
 * @param {Array<string>} pair - Two theme ids, the light side first.
 * @param {Array<string>} icons - The icon of each side, in the same order.
 * @param {Map} registry - Registered themes by id.
 * @returns {Array<object>} Two rows of { value, label, icon }.
 */
export function themeRows(pair, icons, registry = THEMES) {
	const rows = [];
	for (let side = 0; side < 2; side += 1) {
		rows.push({
			value: pair[side],
			label: registry.get(pair[side])?.label ?? pair[side],
			icon: icons[side] ?? '',
		});
	}
	return rows;
}
export class UIThemeToggle extends WebComponent {
	static url = import.meta.url;
	static styles = {
		themeToggle: './index.css',
	};
	static state = {
		// Two registered theme ids. The first is the light side.
		themes: ['light', 'dark'],
		// Each side's icon, in the same order.
		icons: ['sun', 'moon'],
		// menu: an icon menu of the two themes. switch: the two icons around a switch.
		face: 'menu',
		// sm, md or lg.
		size: 'md',
		// The menu face's name prefix, so it reads "Theme: Dark".
		aria: {
			label: 'Theme',
		},
		// The switch face's name. On is the dark side.
		switchAria: {
			label: 'Dark mode',
		},
		/*
		 * Passed through to the inner ui-switch. The toggle does not paint
		 * them. checked stays the dark side, and variant stays switch.
		 */
		shape: 'pill',
		orientation: 'horizontal',
		palette: 'classic',
		offText: '',
		onText: '',
		offLabel: '',
		onLabel: '',
		sidePlacement: 'beside',
		icon: '',
		checkedIcon: '',
		indeterminateIcon: '',
		negativeIcon: '',
		layout: '',
		emptyColor: '',
		checkedColor: '',
		indeterminateColor: '',
		negativeColor: '',
		thumbColor: '',
		checkedThumbColor: '',
		disabled: false,
		invalid: false,
		required: false,
		label: '',
		description: '',
		name: '',
		value: 'on',
		// Written by the toggle. A page does not bind them.
		side: 0,
		items: [],
	};
	onConnect() {
		super.onConnect();
		this.syncRows();
		this.observeGlobal('theme', this.syncSide);
		this.observe(['themes', 'icons'], this.syncRows);
	}
	syncRows() {
		this.state.items = themeRows(this.state.themes, this.state.icons);
		this.syncSide();
	}
	syncSide() {
		this.state.side = themeSide(this.global.theme, this.state.themes);
	}
	/**
	 * Flip to the other side's theme, as a press on either face does.
	 */
	toggle() {
		this.applyTheme(flipTarget(this.global.theme, this.state.themes));
	}
	// A pick or a flip is the user's, so the page cross-fades into the theme.
	applyTheme(themeId) {
		setTheme(themeId, {
			transition: true,
		});
		this.emit('theme-toggle:change', {
			value: themeId,
		});
	}
	handleMenuChange(domEvent) {
		domEvent.stopPropagation();
		this.applyTheme(domEvent.detail.data.value);
	}
	handleSwitchChange(domEvent) {
		domEvent.stopPropagation();
		this.applyTheme(this.state.themes[domEvent.detail.data.checked ? 1 : 0]);
	}
	sideTheme() {
		return this.state.themes[this.state.side];
	}
	// ui-icon-menu takes an empty size for md.
	menuSize() {
		return this.state.size === 'md' ? '' : this.state.size;
	}
	/**
	 * The face in use. Each face is its own element, built the first time it
	 * shows and patched in place after that, so a flip keeps the switch and
	 * its focus.
	 * @returns {HTMLElement} The menu face or the switch face.
	 */
	faceView() {
		if (this.state.face === 'switch') {
			return this.htmlElement`
				<span class="theme-toggle-switch" data-direction="row" data-inline data-align="center" data-gap="xs">
					<ui-icon class="theme-toggle-side" ?data-lit=${this.state.side === 0} .state.name=${this.state.icons[0]} .state.size=${this.state.size} .state.tone=${this.state.side === 0 ? 'accent' : 'muted'}></ui-icon>
					<ui-switch .state.checked=${this.state.side === 1} .state.size=${this.state.size} .state.aria=${this.state.switchAria}
						.state.shape=${this.state.shape} .state.orientation=${this.state.orientation} .state.palette=${this.state.palette}
						.state.offText=${this.state.offText} .state.onText=${this.state.onText}
						.state.offLabel=${this.state.offLabel} .state.onLabel=${this.state.onLabel} .state.sidePlacement=${this.state.sidePlacement}
						.state.icon=${this.state.icon} .state.checkedIcon=${this.state.checkedIcon}
						.state.indeterminateIcon=${this.state.indeterminateIcon} .state.negativeIcon=${this.state.negativeIcon}
						.state.layout=${this.state.layout}
						.state.emptyColor=${this.state.emptyColor} .state.checkedColor=${this.state.checkedColor}
						.state.indeterminateColor=${this.state.indeterminateColor} .state.negativeColor=${this.state.negativeColor}
						.state.thumbColor=${this.state.thumbColor} .state.checkedThumbColor=${this.state.checkedThumbColor}
						.state.disabled=${this.state.disabled} .state.invalid=${this.state.invalid} .state.required=${this.state.required}
						.state.label=${this.state.label} .state.description=${this.state.description}
						.state.name=${this.state.name} .state.value=${this.state.value}
						@switch:change=${this.handleSwitchChange}></ui-switch>
					<ui-icon class="theme-toggle-side" ?data-lit=${this.state.side === 1} .state.name=${this.state.icons[1]} .state.size=${this.state.size} .state.tone=${this.state.side === 1 ? 'accent' : 'muted'}></ui-icon>
				</span>
			`;
		}
		return this.htmlElement`
			<ui-icon-menu
				.state.items=${this.state.items}
				.state.value=${this.sideTheme}
				.state.size=${this.menuSize}
				.state.aria=${this.state.aria}
				@icon-menu:change=${this.handleMenuChange}>
			</ui-icon-menu>
		`;
	}
	render() {
		this.html`${this.faceView}`;
	}
}
customElements.define('ui-theme-toggle', UIThemeToggle);
