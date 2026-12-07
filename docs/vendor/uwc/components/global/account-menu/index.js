/**
 * <i0-component name="account-menu" tag="ui-account-menu" version="1.0.6">
 *
 * NAME: account-menu
 * TAG: ui-account-menu
 * VERSION: 1.0.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The signed-in person at the end of a top bar: a ui-menu whose trigger
 * is the person's face, or an icon, with no frame around it. The panel
 * opens on who is signed in, above the rows. A press opens it, and a
 * pointer drifting off does not close it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-app-bar .state.items=${this.state.barItems}>
 *   <span slot="start">Atlas</span>
 *   <ui-account-menu slot="trailing"
 *     .state.displayName=${this.state.person.name}
 *     .state.handle=${this.state.person.handle}
 *     .state.avatarSrc=${this.state.person.photo}
 *     .state.items=${this.state.accountItems}
 *     @account-menu:select=${this.handleAccount}></ui-account-menu>
 * </ui-app-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   barItems: [
 *     { id: 'search', icon: 'search', tooltip: 'Search' },
 *   ],
 *   person: { name: 'Ada Lovelace', handle: '@ada', photo: '' },
 *   accountItems: [
 *     { label: 'Profile', value: 'profile', icon: 'user', href: '/@ada/' },
 *     { label: 'Settings', value: 'settings', icon: 'settings' },
 *     { separator: true },
 *     { label: 'Sign out', value: 'sign-out', icon: 'log-out', danger: true },
 *   ],
 * };
 * handleAccount(domEvent) {
 *   const value = domEvent.detail.data.value;
 *   if (value === 'sign-out') {
 *     this.signOut();
 *   }
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * account-menu:select { value:string, item:object, index:number, href:string, path:Array }
 * account-menu:open
 * account-menu:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-menu
 * ui-app-bar
 * ui-avatar
 * ui-profile-card
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/icon/index.js';
import { UIMenu } from 'uwc/menu/index.js';
/*
 * ui-account-menu — the signed-in person at the end of a top bar. It is a
 * ui-menu: the panel, the rows, the keys and the events are the menu's. Its
 * trigger is the person's face, or an icon, with no frame around it, and its
 * panel opens on who is signed in, above the rows.
 */
export class UIAccountMenu extends UIMenu {
	static url = import.meta.url;
	static styles = {
		accountMenu: './index.css',
	};
	static state = {
		feature: 'account-menu',
		// avatar: the person's photo, or their initials. icon: the icon glyph.
		face: 'avatar',
		// The person's name. name is every menu's form name, so this key is not.
		displayName: '',
		// The line under the name in the panel head: a handle or an address.
		handle: '',
		avatarSrc: '',
		// avatar: xs, sm or md. xs is the icon face's size; the hit box stays the same.
		avatarSize: 'xs',
		icon: 'circle-user',
		// The trigger's name before the person's: Account: Ada Lovelace.
		text: 'Account',
		align: 'end',
		// A press opens the panel, and a pointer drifting off it must not close it.
		closeOnLeave: false,
		maxHeight: '24rem',
	};
	/*
	 * The words before the person's name, then the name. With no name the
	 * words alone name the trigger.
	 */
	accessibleName() {
		const text = this.triggerText();
		const person = this.state.displayName || '';
		if (text && person) {
			return `${text}: ${person}`;
		}
		return text || person;
	}
	/*
	 * Hover words for the face: the person alone, since the face already says
	 * it is their account, or the trigger's words when nobody is named. They
	 * step aside while the panel is open: a showing tooltip is the top layer and
	 * would take the Escape that closes it.
	 */
	triggerTip() {
		if (this.state.open === true) {
			return '';
		}
		return this.state.displayName || this.triggerText();
	}
	/*
	 * The menu's own trigger contract on a frameless face: the native button
	 * names the panel as its popover target, so a press on it is not a light
	 * dismiss, and data-icon gives it the square hit box with no border or fill.
	 */
	triggerFace() {
		return this.htmlElement`
			<button #trigger class="menu-trigger account-trigger" data-direction="row" data-inline data-align="center" data-justify="center" data-icon part="trigger" type="button"
				data-face=${this.state.face === 'icon' ? 'icon' : 'avatar'}
				?hidden=${this.hideTrigger}
				aria=${this.triggerAria()}
				tooltip=${this.triggerTip}
				popovertarget="menu-pop"
				?disabled=${this.controlDisabled}
				@keydown=${this.handleKey}>
				${this.avatarPart}
				${this.iconPart}
			</button>
		`;
	}
	// The face is the photo or the icon, never both.
	avatarPart() {
		if (this.state.face === 'icon') {
			return '';
		}
		return this.htmlElement`<ui-avatar class="account-avatar" .state.name=${this.state.displayName} .state.src=${this.state.avatarSrc} .state.size=${this.state.avatarSize}></ui-avatar>`;
	}
	iconPart() {
		if (this.state.face !== 'icon') {
			return '';
		}
		return this.htmlElement`<ui-icon class="account-icon" .state.name=${this.state.icon} .state.size=${'lg'}></ui-icon>`;
	}
	handlePart() {
		if (!this.state.handle) {
			return '';
		}
		return this.htmlElement`<span class="account-head-handle truncate">${this.state.handle}</span>`;
	}
	// Who is signed in, above the rows. Nothing shows until there is a name or a handle.
	panelHeader() {
		if (!this.state.displayName && !this.state.handle) {
			return '';
		}
		return this.htmlElement`
			<div class="account-head" data-direction="row" data-align="center" data-gap="md">
				<ui-avatar class="account-head-avatar" .state.name=${this.state.displayName} .state.src=${this.state.avatarSrc} .state.size=${'md'}></ui-avatar>
				<div class="account-head-text" data-direction="column">
					<span class="account-head-name truncate">${this.state.displayName}</span>
					${this.handlePart}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-account-menu', UIAccountMenu);
