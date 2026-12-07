<i0-component-readme name="disclosure-arrow" tag="ui-disclosure-arrow" version="1.0.3">

# disclosure-arrow — `ui-disclosure-arrow`

| Field | Value |
| --- | --- |
| **Tag** | `ui-disclosure-arrow` |
| **Class** | `UIDisclosureArrow` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-disclosure-arrow — disclosure caret for trees and expandable rows. A chevron that points to the inline end while closed and turns a quarter to point down when expanded. It turns with rotate, not a path morph, so every current engine animates it.

## Installation / Usage

### Basic

```html
  <ui-button .state.variant=${'ghost'} .state.tone=${'muted'} .state.size=${'sm'}
    .state.aria=${this.caretAria} @button:click=${this.toggle}>
    <ui-disclosure-arrow slot="lead" .state.expanded=${this.state.open}></ui-disclosure-arrow>
  </ui-button>
  <!-- caretAria() returns { label: this.state.open ? 'Collapse' : 'Expand' } -->
```

```js
  import { UIDisclosureArrow } from './index.js';
  const arrow = new UIDisclosureArrow({ expanded: true });
  document.body.append(arrow);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `expanded` | boolean | `false` | Turns the chevron a quarter to point down. Mirrored to the host's data-expanded. |
| `size` | string | `'sm'` | ui-icon size of the chevron. Empty is sm. Any other word is set on the icon and draws no step.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |

## Turn

The chevron turns with rotate over --duration-base on --ease-in-out, so it animates in every current engine. ui-invert-arrow morphs its path through the CSS d property instead, which Safari ignores. Under prefers-reduced-motion the turn is instant. Right to left, the closed chevron points left and the turn runs the other way, still ending down.

## Use

The arrow is decorative: put it inside the control that toggles, and name that control (Expand or Collapse plus the item). It has no events; the owner writes expanded.

## Related

- `ui-invert-arrow`
- `ui-plus-minus`
- `ui-json-row`

</i0-component-readme>
