<i0-component-readme name="acid-home" tag="acid-home" version="1.0.0">

# acid-home — `acid-home`

| Field | Value |
| --- | --- |
| **Tag** | `acid-home` |
| **Class** | `UIAcidHome` |
| **Version** | 1.0.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-07 |

acid-home — the Acid overview: the hero, the install routes (npm Acid and GitHub Packages @universalweb/acid), usage, and a card for each function category.

## Installation / Usage

### Basic

```html
  <acid-home></acid-home>
```

```js
  import { UIAcidHome } from './index.js';
  const host = new UIAcidHome({ cards, statLine: '416 functions · 16 categories', browseHref: '/?category=array' });
  document.body.append(host);
```

</i0-component-readme>
