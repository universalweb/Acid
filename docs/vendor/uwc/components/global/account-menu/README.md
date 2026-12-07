<i0-component-readme name="account-menu" tag="ui-account-menu" version="1.0.6">

# account-menu — `ui-account-menu`

| Field | Value |
| --- | --- |
| **Tag** | `ui-account-menu` |
| **Class** | `UIAccountMenu` |
| **Version** | 1.0.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

The signed-in person at the end of a top bar: a ui-menu whose trigger is the person's face, or an icon, with no frame around it. The panel opens on who is signed in, above the rows. A press opens it, and a pointer drifting off does not close it.

## Installation / Usage

### In a top bar

```html
<ui-app-bar .state.items=${this.state.barItems}>
  <span slot="start">Atlas</span>
  <ui-account-menu slot="trailing"
    .state.displayName=${this.state.person.name}
    .state.handle=${this.state.person.handle}
    .state.avatarSrc=${this.state.person.photo}
    .state.items=${this.state.accountItems}
    @account-menu:select=${this.handleAccount}></ui-account-menu>
</ui-app-bar>
```

```js
static state = {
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
}
```

## Examples

### An icon face

```html
<ui-account-menu
  .state.face=${'icon'}
  .state.items=${this.state.guestItems}></ui-account-menu>
```

```js
static state = {
  guestItems: [
    { label: 'Sign in', value: 'sign-in', icon: 'log-in' },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `face` | string | `'avatar'` | avatar: the person's photo, or initials from displayName. icon: the icon glyph, for a page with no person yet. Empty is avatar. Any other word is avatar.<br>Values: `'avatar'`, `'icon'` |
| `displayName` | string | `''` | The person's name: the avatar's initials, the panel head, and the trigger's name after text. name stays the menu's form name. |
| `handle` | string | `''` | The line under the name in the panel head, such as @ada or an address. The head shows while displayName or handle is set. |
| `avatarSrc` | string | `''` | Photo address for the trigger and the panel head. Empty, or a photo that fails, shows initials. |
| `avatarSize` | string | `'xs'` | The trigger face: xs, sm or md (1.5, 2 or 2.5rem). xs is the icon face's size, so either face rests inside a top bar with room around it. The hit box is the menu's icon step. Any other word is passed to the avatar. |
| `icon` | string | `'circle-user'` | The glyph of the icon face. |
| `text` | string | `'Account'` | The words before the person's name in the trigger's accessible name: Account: Ada Lovelace. It is not painted. With nobody named it is also the face's tooltip. |
| `items` | array | `[]` | The rows, ui-menu items: { label, value, icon?, href?, danger?, separator? }. A row with href is a real link.<br>`label?` string — The words on the row. Empty uses the value.<br>`value?` string — The pick this row stands for. The menu matches a row by it.<br>`description?` string — A second line under the label.<br>`icon?` string — The lead glyph.<br>`activeIcon?` string — The lead glyph while the row is picked. Empty keeps the icon.<br>`leadText?` string — A short text lead. It wins over the icon.<br>`avatar?` string\|boolean — A photo address, or true for the label's initials. It wins over the text lead and the icon.<br>`iconTone?` string — The lead glyph's tone. Empty uses the row's own ink.<br>`keyboard?` string — Shortcut words at the end of the row.<br>`endIcon?` string — A glyph after the shortcut.<br>`href?` string — Makes the row a link.<br>`target?` string — The link's target. _blank also sets rel.<br>`danger?` boolean — Paints the row as a danger action.<br>`disabled?` boolean — The row cannot be picked.<br>`separator?` boolean — A rule, not a choice.<br>`heading?` boolean — A group label, not a choice.<br>`checkable?` boolean — The row is a checkbox.<br>`checked?` boolean — The row starts checked.<br>`active?` boolean — The row starts as the picked one.<br>`items?` array — Nested rows. The row opens them as a submenu.<br>`closeOnSelect?` boolean — True closes the panel after the pick. False keeps it open. Empty follows the menu.<br>`visible?` boolean — False hides the row.<br>`command?` function — Called with the item and the event when the row is picked. |
| `align` | string | `'end'` | start, center or end. Empty is auto: start in selection mode, center otherwise. Any other word is that auto. The account face defaults to end, so the panel opens inward from the bar's corner.<br>Values: `''`, `'start'`, `'center'`, `'end'` |
| `closeOnLeave` | boolean | `false` | The panel stays when the pointer leaves it. A pick, Escape or a press outside closes it. |
| `feature` | string | `'account-menu'` | Event prefix. account-menu so a pick emits account-menu:select, not menu:select. Any other word is that prefix. |
| `maxHeight` | string | `'24rem'` | Panel max block size, capped at 60dvh. The account head needs more than the menu's 14rem. Empty is 14rem. Any other length works.<br>Values: `'14rem'`, `'18rem'`, `'20rem'`, `'24rem'` |

## Slots

| Name | Description |
| --- | --- |
| `header` | Panel content under the person, above the rows. |
| `footer` | Panel content below the rows. |

## Events

| Name | Data |
| --- | --- |
| `account-menu:select` | `value: string, item: object, index: number, href: string, path: Array` |
| `account-menu:open` |  |
| `account-menu:close` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--account-menu-ring-width` | `0.125rem` | The ring around the face under a pointer, on keyboard focus and while the panel is open. |
| `--account-menu-ring-color` | `color-mix(in oklab, var(--cyan, var(--teal)) 70%, transparent)` | That ring's colour. |
| `--account-menu-icon-color` | `color-mix(in oklch, var(--text-main) 62%, transparent)` | The icon face at rest. It takes --text-main under a pointer, on focus and while open. |
| `--menu-trigger-hit` | `unset` | The icon trigger's step. Unset, the square is 2.75rem on a fine pointer, and a coarse pointer floors it at 44px. The preset uses the menu sheet. |

## A menu

ui-account-menu extends ui-menu and keeps its panel, rows, keyboard, layer and events, under the feature account-menu. It is a command menu: a pick emits account-menu:select and closes the panel, and it writes no value. Only the trigger and the panel head are its own. The trigger is the menu's native button with popovertarget, so a press on an open panel's face closes it once; it carries the menu's square icon box, which has no border and no fill.

## In a top bar

Put it in ui-app-bar's trailing slot, so it comes after the bar's icon items and closes the bar. Profile, Settings and Sign out belong in its rows, each with an icon, rather than as icon buttons of their own beside it. A row with href is a real link, so a modified click opens a new tab.

## Naming

The trigger's accessible name is text, then the person: Account: Ada Lovelace, because a screen reader does not see the face. With no displayName it is text alone. aria.label replaces the whole name. The tooltip is the person alone, Ada Lovelace: the face already says it is the account. With nobody named the tooltip is text. It steps aside while the panel is open. The panel head is visible words only; the rows are the menu's items.

## Related

- `ui-menu`
- `ui-app-bar`
- `ui-avatar`
- `ui-profile-card`

</i0-component-readme>
