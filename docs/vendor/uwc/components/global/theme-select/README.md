<i0-component-readme name="theme-select" tag="ui-theme-select" version="1.9.0">

# theme-select — `ui-theme-select`

| Field | Value |
| --- | --- |
| **Tag** | `ui-theme-select` |
| **Class** | `UIThemeSelect` |
| **Version** | 1.9.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

The theme picker: a menu of every theme, with the active one checked. It is a preset of ui-menu in selection mode, with the compact chip trigger, rows from the live THEMES registry, and the active theme's dashed ring springing into a check ring. iconFace turns the trigger into a single theme icon for slim spaces. A pick cross-fades the whole page into the theme.

## Installation / Usage

### Basic

```html
<ui-theme-select
  @theme-select:change=${this.handleTheme}></ui-theme-select>
```

```js
// theme-select:change detail.data is value, item.
// The rows and the picked id follow the theme list. A pick calls setTheme.
static state = {
  theme: '',
};
handleTheme(domEvent) {
  this.state.theme = domEvent.detail.data.value;
}
```

## Examples

### Compact icon face

```html
<ui-theme-select .state.iconFace=${true}></ui-theme-select>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Rebuilt from the theme list on connect and whenever the theme changes. A page does not seed it.<br>`value` string — The theme id.<br>`label` string — The theme name. |
| `value` | string | `''` | syncThemes writes it from the active theme. A page does not bind it. A pick calls setTheme, and that write lands here. |
| `selection` | string | `'single'` | Starts at single. none is a command menu. multiple toggles a set. Any other word is none.<br>Values: `'none'`, `'single'`, `'multiple'` |
| `variant` | string | `'compact'` | Starts at compact, the chip face. Empty is the resting face. text stays quiet until hover or open. filled paints a filled trigger. Any other word is empty.<br>Values: `''`, `'compact'`, `'text'`, `'filled'` |
| `placeholder` | string | `'Theme'` | Trigger text when nothing is picked. |
| `text` | string | `''` | Empty so the chip does not say Menu. |
| `checkIcon` | string | `'circle-dashed'` | Glyph on a row that is not the active theme. |
| `activeCheckIcon` | string | `'circle-check'` | Glyph on the active theme's row. |
| `feature` | string | `'theme-select'` | Event prefix. The panel and the rows are ui-menu. |
| `iconFace` | boolean | `false` | The compact icon face: the trigger is one icon button showing faceIcon, and the panel lists the themes with the check on the active one. |
| `faceIcon` | string | `''` | The icon face's glyph. Empty picks by the theme count: contrast (the light-and-dark mark) for two themes, swatch-book for more, since a two-tone mark would name only two. Theme rows carry no icon, so the face falls back to it. The chip never shows it. A menu icon the page sets wins on both faces. |
| `iconAnimated` | string | `''` | The face glyph's motion (ui-menu iconAnimated). These hover recipes play under the pointer and ease back as the pointer leaves. Empty with an empty faceIcon follows the glyph: daynight turns the contrast mark half over so its drawn half swaps sides, palette tips the swatch book on its hinge and walks its stroke round the colour wheel. With a faceIcon set, empty keeps it still.<br>Values: `''`, `'rainbow'`, `'bob'`, `'settings'`, `'sidebar'`, `'flip'`, `'compass'`, `'hop'`, `'daynight'`, `'palette'` |
| `aria` | object | `{ label: 'Theme' }` | The name's prefix: either face reads "Theme: " and the current theme, such as Theme: Dark. A page that names it differently replaces the label.<br>`label?` string — The name prefix. Empty keeps Theme, so the face reads Theme: Dark. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Trigger words. They win when the slot has words. |
| `trigger` | Trigger content. |
| `header` | Panel content above the rows. |
| `footer` | Panel content below the rows. |
| `empty` | Replaces the empty message when no theme is showing. |
| `value` | Replaces the selected label in the trigger. |

## Events

| Name | Data |
| --- | --- |
| `theme-select:change` | `value: string, item: object` |
| `theme-select:select` | `value: string, item: object, index: number, href: string, path: array` |
| `theme-select:open` |  |
| `theme-select:close` |  |

## On the dropdown select core

The theme select was a third hand-rolled popover picker. It is now a preset of ui-menu in selection mode: variant compact (the chip, painted by the menu), rows rebuilt from THEMES on every global.theme change so a runtime registerTheme() shows up, and a pick that calls setTheme. theme-manager.js stays at this path, since apps import it directly.

## Compact icon face

For a phone, a slim window or a crowded bar, iconFace true replaces the chip with one icon button: the contrast mark when there are two themes, which turns half over under a pointer so its drawn half swaps sides, or a swatch book when there are more, which tips on its hinge and cycles its colour. faceIcon and iconAnimated set any other glyph and motion, such as palette with palette or sun-moon with daynight. It opens the same panel, which shows every theme and the check on the active one, so the face stays small and the choice stays visible. The hover tip names the current theme, and the button is named Theme and the current theme, so a screen reader hears the choice the icon does not show.

## The active-theme lead

Each row leads with circle-dashed; the active theme's is circle-check. When the active theme changes, the old ring spins away 150deg while shrinking into a blur and the new one springs in from the other side (cubic-bezier(0.34, 1.56, 0.64, 1), 2.5 × --duration-fast, about 0.45s). The row icons carry ui-icon's spring swap, so the motion is the icon's --icon-swap-preset-* properties. A parent can still set the public --icon-swap-* tokens to override it. The menu holds its close until the swap lands, and reduced motion makes it instant.

## The stored choice

theme-manager.js keeps the picked id in localStorage under theme.mode. Only an explicit setTheme writes it, and clearThemeChoice removes it. With no choice the page shows globalState.defaultTheme when that id is a registered theme, and the default theme, dark (DEFAULT_THEME), otherwise, whatever the system or the hour. setDefaultTheme writes that id. A stored choice still wins. An id the registry does not hold is not a choice: the page shows the app default or the default theme, and the stored value is left alone. setTheme of an id the registry does not hold applies that same default and writes it, unless persist is false. registerTheme adds a theme and leaves the built-ins in place. unregisterTheme removes one. An id a theme used to have reads as that theme's id now, so codex is light, both as a stored choice and as an argument to setTheme. The same rename applies to globalState.defaultTheme.

## Related

- `ui-theme-toggle`
- `ui-menu`
- `ui-icon-menu`

</i0-component-readme>
