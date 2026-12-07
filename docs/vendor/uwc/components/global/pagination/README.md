<i0-component-readme name="pagination" tag="ui-pagination" version="1.1.5">

# pagination — `ui-pagination`

| Field | Value |
| --- | --- |
| **Tag** | `ui-pagination` |
| **Class** | `UIPagination` |
| **Version** | 1.1.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-pagination — Numbered page links with first, previous, next and last, that shorten a long run with an ellipsis. ui-collection only has prev/next. Slots rebuild into `state.items` and render via `list('items', this.slotRow)` (light html — no `^html` string builder). Every control is a house button: previous and next are ui-arrow-button, first and last ui-icon-button, each page a ui-button. Controlled: clicking clamps and emits; the consumer owns `page`.

## Installation / Usage

### Basic

```html
  <ui-pagination .state.page=${this.state.page} .state.count=${42}
    @pagination:change=${this.handlePage}></ui-pagination>
```

```js
  import { UIPagination } from './index.js';
  const pager = new UIPagination({ page: 3, count: 42 });
  document.body.append(pager);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `page` | number | `1` | The current page, from 1. A control writes it. |
| `count` | number | `1` | How many pages there are. |
| `siblings` | number | `1` | Pages shown on each side of the current one. |
| `boundaries` | number | `1` | Pages always shown at each end. |
| `showEdges` | boolean | `true` | Shows the first and last controls. |

## Events

| Name | Data |
| --- | --- |
| `pagination:change` | `page: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--pagination-hit` | `var(--hit-minimum, max(2.75rem, 44px))` | Width and height of every control. A page with a long number grows wider. |

## Controls

Previous and next are ui-arrow-button, so they hop on a step and turn where text runs right to left. First and last are ui-icon-button with a double chevron, turned the same way. Each page is a ui-button: outline neutral, and solid primary with aria-current="page" when it is the current one. A control at its bound is disabled. Each of the four fixed controls is named by its tooltip.

## Parts

`::part(nav)` reaches the button inside first, previous, next and last. `::part(page)` reaches the button inside each page. Set only custom properties there.

</i0-component-readme>
