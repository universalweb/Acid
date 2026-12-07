<i0-component-readme name="footer" tag="ui-footer" version="1.1.3">

# footer — `ui-footer`

| Field | Value |
| --- | --- |
| **Tag** | `ui-footer` |
| **Class** | `UIFooter` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A footer landmark. The band is a ui-section. The inner column holds brand, columns and a bottom bar. Empty regions leave the column.

## Installation / Usage

### Composed landmark

```html
  <ui-footer>
    <ui-avatar slot="brand" .state.name=${'UWC'}></ui-avatar>
    <ui-grid slot="columns" .state.columns=${0} .state.minimumColumnWidth=${'12rem'}>
      <ui-list variant=${'plain'}></ui-list>
    </ui-grid>
    <ui-meta-list slot="bottom"></ui-meta-list>
  </ui-footer>
```

```js
  import { UIFooter } from './index.js';
  const host = new UIFooter({
    gap: 'lg',
    sectionState: { tone: 'panel', padding: 'md' },
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `gap` | string | `'lg'` | Block gap between brand, columns, and bottom: sm, md or lg. It sits on the inner column. Empty is lg. Any other word is lg.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `sectionState` | object | `{ tone: 'panel', padding: 'md' }` | State of the ui-section band: tone, padding, contentWidth, contentAlign and the rest of a section. A page replaces the object to change the band.<br>`tone?` string — The band tone. The default is panel.<br>Values: `'transparent'`, `'neutral'`, `'subtle'`, `'panel'`, `'popup'`, `'inverse'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`, `'ink'`<br>`padding?` string — The band padding. The default is md.<br>Values: `'auto'`, `'none'`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`<br>`contentWidth?` string — How wide the content sits: auto, measure, fill, or full.<br>Values: `'auto'`, `'measure'`, `'fill'`, `'full'`<br>`contentAlign?` string — Where the content sits once the measure is narrower: start, center, or end.<br>Values: `'start'`, `'center'`, `'end'` |

## Slots

| Name | Description |
| --- | --- |
| `brand` | Logo / identity. Recipe: ui-avatar or ui-image plus ui-text. |
| `columns` | Responsive column region. Recipe: ui-grid with columns:0 and min, then ui-text+ui-list or ui-item per column. |
| `default` | Falls through into the column region (same as columns). |
| `bottom` | Final bar. Recipe: ui-meta-list for copyright plus a row of ui-icon-button for social. |

## Band

The host is display contents. The band is a ui-section, part band, and the landmark is part inner. sectionState is that section's state, so contentWidth, contentAlign and tone are the section's. The inner column centres in the band. An empty brand, columns or bottom region is hidden, so its gap does not stack. Author: Thomas Marchi.

</i0-component-readme>
