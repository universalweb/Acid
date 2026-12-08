<i0-component-readme name="acid-docs" tag="acid-docs" version="1.1.0">

# acid-docs — `acid-docs`

| Field | Value |
| --- | --- |
| **Tag** | `acid-docs` |
| **Class** | `UIAcidDocs` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-07 |

acid-docs — the Acid documentation site. An AppShell frame: the bar beside a full-height category sidebar, the overview or one category page, the footer with its links in columns (the category groups, then the project) and a command palette over every function. The place is the query (?category=&fn=); no category is the overview.

## Installation / Usage

### Basic

```html
  <acid-docs></acid-docs>
```

```js
  import { UIAcidDocs } from './index.js';
  const host = new UIAcidDocs();
  document.body.append(host);
```

</i0-component-readme>
