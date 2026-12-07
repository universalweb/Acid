<i0-component-readme name="hourglass" tag="ui-hourglass" version="1.0.2">

# hourglass — `ui-hourglass`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hourglass` |
| **Class** | `UIHourglass` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-hourglass — an hourglass whose sand runs. The top drains through the neck, a stream falls, and a pile grows on the floor; then the glass turns over and the next cycle starts. The frame is the ui-icon hourglass glyph, so it takes the ui-icon sizes, and it paints in currentColor. Unnamed it is decoration beside a word that already says it; aria.label names it as an image. Under reduced motion the sand rests half run through.

## Installation / Usage

### Basic

```html
  <ui-hourglass .state.size=${'lg'}></ui-hourglass>
  <ui-hourglass .state.aria=${{ label: 'Waiting for input' }}></ui-hourglass>
```

```js
  import { UIHourglass } from './index.js';
  const host = new UIHourglass({ size: 'sm', aria: { label: 'Waiting' } });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | string | `'md'` | The ui-icon scale. Any other word sets no size step.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `aria` | object | `{}` | Screen-reader attributes. aria.label or aria.labelledby names the hourglass as an image. Without a name it is hidden from assistive technology.<br>`label?` string — Names the hourglass as an image. Without a name it stays hidden.<br>`labelledby?` string — An id that names it. Either name takes it out of hiding. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--hourglass-duration` | `3s` | One cycle: the sand runs through, then the glass turns over. |
| `--hourglass-sand` | `currentColor` | Sand colour. The frame stays on currentColor. |

## Related

- `ui-icon`
- `ui-spinner`

</i0-component-readme>
