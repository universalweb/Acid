<i0-component-readme name="acid-doc-entry" tag="acid-doc-entry" version="2.1.0">

# acid-doc-entry — `acid-doc-entry`

| Field | Value |
| --- | --- |
| **Tag** | `acid-doc-entry` |
| **Class** | `UIAcidDocEntry` |
| **Version** | 2.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-07 |

acid-doc-entry — one documented Acid function as a card: its signature and a deep link in the header, then the description, a parameter table, the return value and the highlighted example, with its source file at the foot. Its host id is the anchor a deep link and the page outline name.

## Installation / Usage

### Basic

```html
  <acid-doc-entry></acid-doc-entry>
```

```js
  import { UIAcidDocEntry } from './index.js';
  const host = new UIAcidDocEntry();
  document.body.append(host);
```

</i0-component-readme>
