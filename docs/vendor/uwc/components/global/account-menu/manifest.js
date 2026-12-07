/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `account-menu`,
	tag: `ui-account-menu`,
	className: `UIAccountMenu`,
	dirName: `account-menu`,
	version: `1.0.6`,
	description: `The signed-in person at the end of a top bar: a ui-menu whose trigger is the person's face, or an icon, with no frame around it. The panel opens on who is signed in, above the rows. A press opens it, and a pointer drifting off does not close it.`,
	examples: [
		{
			title: `In a top bar`,
			html: `<ui-app-bar .state.items=\${this.state.barItems}>
  <span slot="start">Atlas</span>
  <ui-account-menu slot="trailing"
    .state.displayName=\${this.state.person.name}
    .state.handle=\${this.state.person.handle}
    .state.avatarSrc=\${this.state.person.photo}
    .state.items=\${this.state.accountItems}
    @account-menu:select=\${this.handleAccount}></ui-account-menu>
</ui-app-bar>`,
			js: `static state = {
  barItems: [
    { id: 'search', icon: 'search', tooltip: 'Search' },
  ],
  person: { name: 'Ada Lovelace', handle: '@ada', photo: '' },
  accountItems: [
    { label: 'Profile', value: 'profile', icon: 'user', href: '/@ada/' },
    { label: 'Settings', value: 'settings', icon: 'settings' },
    { separator: true },
    { label: 'Sign out', value: 'sign-out', icon: 'log-out', danger: true },
  ],
};
handleAccount(domEvent) {
  const value = domEvent.detail.data.value;
  if (value === 'sign-out') {
    this.signOut();
  }
}`,
		},
		{
			title: `An icon face`,
			html: `<ui-account-menu
  .state.face=\${'icon'}
  .state.items=\${this.state.guestItems}></ui-account-menu>`,
			js: `static state = {
  guestItems: [
    { label: 'Sign in', value: 'sign-in', icon: 'log-in' },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `face`,
			type: `string`,
			default: `'avatar'`,
			description: `avatar: the person's photo, or initials from displayName. icon: the icon glyph, for a page with no person yet. Empty is avatar. Any other word is avatar.`,
			values: [`avatar`, `icon`],
		},
		{
			name: `displayName`,
			type: `string`,
			default: `''`,
			description: `The person's name: the avatar's initials, the panel head, and the trigger's name after text. name stays the menu's form name.`,
			sample: `Ada Lovelace`,
		},
		{
			name: `handle`,
			type: `string`,
			default: `''`,
			description: `The line under the name in the panel head, such as @ada or an address. The head shows while displayName or handle is set.`,
			sample: `@ada`,
		},
		{
			name: `avatarSrc`,
			type: `string`,
			default: `''`,
			description: `Photo address for the trigger and the panel head. Empty, or a photo that fails, shows initials.`,
			sample: `/images/robot-frien.jpg`,
		},
		{
			name: `avatarSize`,
			type: `string`,
			default: `'xs'`,
			description: `The trigger face: xs, sm or md (1.5, 2 or 2.5rem). xs is the icon face's size, so either face rests inside a top bar with room around it. The hit box is the menu's icon step. Any other word is passed to the avatar.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `'circle-user'`,
			description: `The glyph of the icon face.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `'Account'`,
			description: `The words before the person's name in the trigger's accessible name: Account: Ada Lovelace. It is not painted. With nobody named it is also the face's tooltip.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The rows, ui-menu items: { label, value, icon?, href?, danger?, separator? }. A row with href is a real link.`,
			sample: [
				{
					label: `Profile`,
					value: `profile`,
					icon: `user`,
				},
				{
					label: `Settings`,
					value: `settings`,
					icon: `settings`,
				},
				{
					label: `Sign out`,
					value: `sign-out`,
					icon: `log-out`,
					danger: true,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The pick this row stands for. The menu matches a row by it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line under the label.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The lead glyph.`,
				},
				{
					name: `activeIcon`,
					type: `string`,
					optional: true,
					description: `The lead glyph while the row is picked. Empty keeps the icon.`,
				},
				{
					name: `leadText`,
					type: `string`,
					optional: true,
					description: `A short text lead. It wins over the icon.`,
				},
				{
					name: `avatar`,
					type: `string|boolean`,
					optional: true,
					description: `A photo address, or true for the label's initials. It wins over the text lead and the icon.`,
				},
				{
					name: `iconTone`,
					type: `string`,
					optional: true,
					description: `The lead glyph's tone. Empty uses the row's own ink.`,
				},
				{
					name: `keyboard`,
					type: `string`,
					optional: true,
					description: `Shortcut words at the end of the row.`,
				},
				{
					name: `endIcon`,
					type: `string`,
					optional: true,
					description: `A glyph after the shortcut.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `Makes the row a link.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `The link's target. _blank also sets rel.`,
				},
				{
					name: `danger`,
					type: `boolean`,
					optional: true,
					description: `Paints the row as a danger action.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
				{
					name: `separator`,
					type: `boolean`,
					optional: true,
					description: `A rule, not a choice.`,
				},
				{
					name: `heading`,
					type: `boolean`,
					optional: true,
					description: `A group label, not a choice.`,
				},
				{
					name: `checkable`,
					type: `boolean`,
					optional: true,
					description: `The row is a checkbox.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The row starts checked.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The row starts as the picked one.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `Nested rows. The row opens them as a submenu.`,
				},
				{
					name: `closeOnSelect`,
					type: `boolean`,
					optional: true,
					description: `True closes the panel after the pick. False keeps it open. Empty follows the menu.`,
				},
				{
					name: `visible`,
					type: `boolean`,
					optional: true,
					description: `False hides the row.`,
				},
				{
					name: `command`,
					type: `function`,
					optional: true,
					description: `Called with the item and the event when the row is picked.`,
				},
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'end'`,
			description: `start, center or end. Empty is auto: start in selection mode, center otherwise. Any other word is that auto. The account face defaults to end, so the panel opens inward from the bar's corner.`,
			values: [
				``,
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `closeOnLeave`,
			type: `boolean`,
			default: `false`,
			description: `The panel stays when the pointer leaves it. A pick, Escape or a press outside closes it.`,
		},
		{
			name: `feature`,
			type: `string`,
			default: `'account-menu'`,
			description: `Event prefix. account-menu so a pick emits account-menu:select, not menu:select. Any other word is that prefix.`,
		},
		{
			name: `maxHeight`,
			type: `string`,
			default: `'24rem'`,
			description: `Panel max block size, capped at 60dvh. The account head needs more than the menu's 14rem. Empty is 14rem. Any other length works.`,
			values: [
				`14rem`,
				`18rem`,
				`20rem`,
				`24rem`,
			],
		},
	],
	slots: [
		{
			name: `header`,
			description: `Panel content under the person, above the rows.`,
		},
		{
			name: `footer`,
			description: `Panel content below the rows.`,
		},
	],
	cssVars: [
		{
			name: `--account-menu-ring-width`,
			default: `0.125rem`,
			description: `The ring around the face under a pointer, on keyboard focus and while the panel is open.`,
		},
		{
			name: `--account-menu-ring-color`,
			default: `color-mix(in oklab, var(--cyan, var(--teal)) 70%, transparent)`,
			description: `That ring's colour.`,
		},
		{
			name: `--account-menu-icon-color`,
			default: `color-mix(in oklch, var(--text-main) 62%, transparent)`,
			description: `The icon face at rest. It takes --text-main under a pointer, on focus and while open.`,
		},
		{
			name: `--menu-trigger-hit`,
			default: `unset`,
			description: `The icon trigger's step. Unset, the square is 2.75rem on a fine pointer, and a coarse pointer floors it at 44px. The preset uses the menu sheet.`,
		},
	],
	events: [
		{
			name: `account-menu:select`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
				path: `Array`,
			},
		},
		{
			name: `account-menu:open`,
		},
		{
			name: `account-menu:close`,
		},
	],
	sections: [
		{
			title: `A menu`,
			body: `ui-account-menu extends ui-menu and keeps its panel, rows, keyboard, layer and events, under the feature account-menu. It is a command menu: a pick emits account-menu:select and closes the panel, and it writes no value. Only the trigger and the panel head are its own. The trigger is the menu's native button with popovertarget, so a press on an open panel's face closes it once; it carries the menu's square icon box, which has no border and no fill.`,
		},
		{
			title: `In a top bar`,
			body: `Put it in ui-app-bar's trailing slot, so it comes after the bar's icon items and closes the bar. Profile, Settings and Sign out belong in its rows, each with an icon, rather than as icon buttons of their own beside it. A row with href is a real link, so a modified click opens a new tab.`,
		},
		{
			title: `Naming`,
			body: `The trigger's accessible name is text, then the person: Account: Ada Lovelace, because a screen reader does not see the face. With no displayName it is text alone. aria.label replaces the whole name. The tooltip is the person alone, Ada Lovelace: the face already says it is the account. With nobody named the tooltip is text. It steps aside while the panel is open. The panel head is visible words only; the rows are the menu's items.`,
		},
	],
	related: [
		`ui-menu`,
		`ui-app-bar`,
		`ui-avatar`,
		`ui-profile-card`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4aeb436fcd15741e0a40fbd91c54655addf65752140be41f516f344033b8f3ce`,
			'index.css': `d63da68fd35f057917816188d88f179ced04eab6d87f306106c9c6ff45bcddf0`,
			'index.js': `3cbc7d9a5eeadc4ac04ae5368f5b948fe88327834397f971214b3070217ea4e4`,
			'manifest.js': `e652e3120bc2a02bba816cf1a5311139e6d01b8cbf3c479ac44f7f4a3b26b34a`,
		},
	},
};
export default manifest;
