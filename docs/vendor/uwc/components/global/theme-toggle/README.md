<i0-component-readme name="theme-toggle" tag="ui-theme-toggle" version="1.2.0">

# theme-toggle — `ui-theme-toggle`

| Field | Value |
| --- | --- |
| **Tag** | `ui-theme-toggle` |
| **Class** | `UIThemeToggle` |
| **Version** | 1.2.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

ui-theme-toggle — flips between two themes, a light side and a dark side. The icon menu face shows the current side's icon and lists both themes. The switch face sets a sun and a moon around a switch. Both read and write the one theme store (global.theme, setTheme). A pick or a flip cross-fades the whole page into the theme.

## Installation / Usage

### Icon menu

```html
<ui-theme-toggle @theme-toggle:change=${this.handleThemeChange}></ui-theme-toggle>
```

```js
// detail.data is { value }: the theme id the toggle applied.
static state = {
  theme: '',
};
handleThemeChange(domEvent) {
  this.state.theme = domEvent.detail.data.value;
}
```

## Examples

### Switch

```html
<ui-theme-toggle .state.face=${this.state.face}></ui-theme-toggle>
```

```js
static state = {
  face: 'switch',
};
```

### Another pair

```html
<ui-theme-toggle .state.themes=${this.state.themes} .state.icons=${this.state.icons}></ui-theme-toggle>
```

```js
// The light side comes first.
static state = {
  themes: ['light', 'midnight'],
  icons: ['sun', 'moon-star'],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `themes` | Array<string> | `['light', 'dark']` | Two registered theme ids. The first is the light side, the second the dark side. |
| `icons` | Array<string> | `['sun', 'moon']` | Each side's icon, in the same order as themes. |
| `face` | string | `'menu'` | menu is an icon menu. Its face shows the current side's icon and its panel lists both themes. switch is the two icons around a ui-switch, on for the dark side. Any other word is the menu.<br>Values: `'menu'`, `'switch'` |
| `size` | string | `'md'` | sm, md or lg. Sizes the menu's trigger, or the switch and its two icons. md reaches the menu as empty, which is its md step. Any other word is passed to the face.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `shape` | string | `'pill'` | Passed to the inner switch. pill is the stadium. pinch is two round lobes. Any other word is passed to the switch. The toggle does not paint it.<br>Values: `'pill'`, `'pinch'` |
| `orientation` | string | `'horizontal'` | Passed to the inner switch. vertical turns the track a quarter turn. Any other word is passed to the switch.<br>Values: `'horizontal'`, `'vertical'` |
| `palette` | string | `'classic'` | Passed to the inner switch. classic is grey off and green on. accent paints the on track in the accent. mono paints it in the text colour. Any other word is passed to the switch.<br>Values: `'classic'`, `'accent'`, `'mono'` |
| `emptyColor` | string | `''` | Passed to the inner switch. Paints the off track.<br>Values: `''`, `'var(--color-success)'`, `'var(--color-danger)'`, `'var(--color-accent)'`, `'oklch(0.78 0.12 230)'` |
| `checkedColor` | string | `''` | Passed to the inner switch. Paints the on track.<br>Values: `''`, `'var(--color-success)'`, `'var(--color-danger)'`, `'var(--color-accent)'`, `'oklch(0.78 0.12 230)'` |
| `thumbColor` | string | `''` | Passed to the inner switch. Paints the thumb.<br>Values: `''`, `'var(--color-success)'`, `'var(--color-danger)'`, `'var(--color-accent)'`, `'oklch(0.78 0.12 230)'` |
| `checkedThumbColor` | string | `''` | Passed to the inner switch. Paints the thumb while the switch is on.<br>Values: `''`, `'var(--color-success)'`, `'var(--color-danger)'`, `'var(--color-accent)'`, `'oklch(0.78 0.12 230)'` |
| `aria` | object | `{ label: 'Theme' }` | The menu face's name prefix. The face reads "Theme: Dark".<br>`label?` string — The menu face's name prefix. Empty keeps Theme. |
| `switchAria` | object | `{ label: 'Dark mode' }` | The switch face's name. The switch is on for the dark side.<br>`label?` string — The switch face's name. Empty keeps Dark mode. |
| `offText` | string | `''` | Passed to the inner switch. The word in the track while it is off. |
| `onText` | string | `''` | Passed to the inner switch. The word in the track while it is on. |
| `offLabel` | string | `''` | Passed to the inner switch. What the off position means, at its start end. |
| `onLabel` | string | `''` | Passed to the inner switch. What the on position means, at its far end. |
| `sidePlacement` | string | `'beside'` | Passed to the inner switch. beside puts the side words at the ends. above or below centres each over or under its end. Empty is beside. Any other word is passed to the switch.<br>Values: `'beside'`, `'above'`, `'below'` |
| `icon` | string | `''` | Passed to the inner switch. A glyph on the face. Empty draws none.<br>Values: `''`, `'sun'`, `'moon'`, `'palette'`, `'circle'` |
| `checkedIcon` | string | `''` | Passed to the inner switch. A named mark for the on face.<br>Values: `''`, `'sun'`, `'moon'`, `'palette'`, `'circle'` |
| `indeterminateIcon` | string | `''` | Passed to the inner switch. A named mark for the indeterminate face.<br>Values: `''`, `'sun'`, `'moon'`, `'palette'`, `'circle'` |
| `negativeIcon` | string | `''` | Passed to the inner switch. A named mark for the off face.<br>Values: `''`, `'sun'`, `'moon'`, `'palette'`, `'circle'` |
| `layout` | string | `''` | Passed to the inner switch. Empty is the row. item stretches that row across its line. tile floats the box as a metro part. Any other word is passed to the switch.<br>Values: `''`, `'item'`, `'tile'` |
| `indeterminateColor` | string | `''` | Passed to the inner switch. Writes the partial colour.<br>Values: `''`, `'var(--color-success)'`, `'var(--color-danger)'`, `'var(--color-accent)'`, `'oklch(0.78 0.12 230)'` |
| `negativeColor` | string | `''` | Passed to the inner switch. Writes the negative colour.<br>Values: `''`, `'var(--color-success)'`, `'var(--color-danger)'`, `'var(--color-accent)'`, `'oklch(0.78 0.12 230)'` |
| `disabled` | boolean | `false` | Passed to the inner switch. Presses are ignored. |
| `invalid` | boolean | `false` | Passed to the inner switch. An on switch turns its track the danger colour. |
| `required` | boolean | `false` | Passed to the inner switch. |
| `label` | string | `''` | Passed to the inner switch. The words beside it. |
| `description` | string | `''` | Passed to the inner switch. A second line. |
| `name` | string | `''` | Passed to the inner switch. The form name. |
| `value` | string | `'on'` | Passed to the inner switch. The token it submits while on. |
| `side` | number | `0` | Written by the toggle from global.theme: 0 is the light side, 1 the dark side. A page does not bind it. |
| `items` | Array<object> | `[]` | Written by the toggle from themes and icons: the menu's two rows. A page does not bind it.<br>`value` string — The theme id.<br>`label` string — The theme name.<br>`icon?` string — The side's icon. |

## Events

| Name | Data |
| --- | --- |
| `theme-toggle:change` | `value: string` |

## The theme store

The toggle keeps no theme of its own. It reads global.theme, which theme-manager publishes, and a pick, a flip or toggle() calls setTheme, which stores the choice. Every theme control on the page follows the same store, so ui-theme-select and the toggle never disagree.

## A theme outside the pair

A current theme that is neither of the two takes the side of its mode: with light and dark, midnight and hypr read as the dark side. A flip moves to the other side's theme.

## Methods

toggle() flips to the other side's theme and emits theme-toggle:change, the same as a pick in the menu or a press on the switch. A keyboard shortcut calls it.

## Related

- `ui-theme-select`
- `ui-icon-menu`
- `ui-switch`

</i0-component-readme>
