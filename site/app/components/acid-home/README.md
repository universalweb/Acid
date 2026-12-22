<i0-component-readme name="acid-home" tag="acid-home" version="1.1.0">

# acid-home — `acid-home`

| Field | Value |
| --- | --- |
| **Tag** | `acid-home` |
| **Class** | `UIAcidHome` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-10 |

acid-home — the Acid overview: the hero, the install routes (pnpm installs @universalweb/acid from npm, Acid is the original case-sensitive npm package, and GitHub installs @universalweb/utilitylib straight from its repository), usage, the skill files for AI agents, and a card for each function category.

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
