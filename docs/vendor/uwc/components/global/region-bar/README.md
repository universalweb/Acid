<i0-component-readme name="region-bar" tag="ui-region-bar" version="1.3.0">

# region-bar — `ui-region-bar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-region-bar` |
| **Class** | `UIRegionBar` |
| **Version** | 1.3.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-region-bar — The bar every named bar is built on, with start, center and end regions. It is a themed flex container, with a default slot beside the regions. Pure layout with no placement or behaviour; every named bar (app bar, toolbar, dock, status bar) composes it and adds its own role.

## Installation / Usage

### Basic

```html
  <ui-region-bar>
    <span slot="start">Title</span>
    <span slot="end">Actions</span>
  </ui-region-bar>
  <ui-region-bar .state.orientation=${'vertical'} .state.cap=${'start'}></ui-region-bar>
```

```js
  import { UIRegionBar } from './index.js';
  const host = new UIRegionBar({ orientation: 'horizontal' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | string | `'horizontal'` | The bar's axis. vertical stacks the regions. Anything else, including empty, is a row.<br>Values: `'horizontal'`, `'vertical'` |
| `cap` | string | `''` | Which end is rounded. Empty is square. start rounds the block-start end. end rounds the block-end end. Anything else is square.<br>Values: `''`, `'start'`, `'end'` |

## Slots

| Name | Description |
| --- | --- |
| `start` | Leading region. |
| `center` | Middle region. |
| `end` | Trailing region. |
| `default` | Content after the three regions. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--bar-height` | `auto` | Block size of a horizontal bar. |
| `--bar-width` | `auto` | Inline size of a vertical bar. |
| `--bar-bg` | `transparent` | Bar background. |
| `--bar-glass-filter` | `none` | The bar's frost. A composer that gives the bar the strip fill (--strip-fill) gives it the strip glass too (--strip-glass-filter), once the bar carries its corners. |
| `--bar-border` | `none` | Bar border. |
| `--bar-padding` | `0` | Bar padding. |
| `--bar-gap` | `0.5rem` | Gap between the items inside each region. The regions have no gap between them, so an empty region adds no space. |
| `--bar-wrap` | `nowrap` | wrap lets the regions run onto another line when they do not fit side by side. A composer opts in; every bar that sets nothing stays on one line. |
| `--bar-row-gap` | `0px` | The gap between the lines of a bar whose regions wrap. |
| `--bar-start-flex` | `0 1 auto` | flex of the start region. |
| `--bar-center-flex` | `1 1 auto` | flex of the center region, the spacer by default. |
| `--bar-end-flex` | `0 1 auto` | flex of the end region. |
| `--bar-start-min` | `0` | Smallest inline size of the start region. max-content keeps it as wide as its controls. |
| `--bar-center-min` | `0` | Smallest inline size of the center region. |
| `--bar-end-min` | `0` | Smallest inline size of the end region. max-content keeps it as wide as its controls. |
| `--bar-start-justify` | `flex-start` | justify-content inside the start region. |
| `--bar-center-justify` | `center` | justify-content inside the center region. |
| `--bar-end-justify` | `flex-start` | justify-content inside the end region. |
| `--bar-radius` | `var(--radius-lg, 0.75rem)` | Corner radius on the capped side. |

## Corner cap

cap is '' (square), 'start' (block-start corners rounded, block-end square) or 'end' (the inverse).

## Reweighting the regions

A composer sets the flex and justify properties instead of writing a second layout. Equal start and end regions (`1 1 0`) with an intrinsic center (`0 1 auto`) keep a title centred while there is room: ui-window-title-bar, ui-heading-row. Every region can be squeezed to nothing by default. A bar with a title sets the floor of each region that holds controls to max-content (`--bar-start-min`, `--bar-end-min`), so the controls keep their width and a title too long for the bar is the part that is cut. The --bar-* properties inherit, so a bar nested inside another bar pins the ones it does not want.

## Related

- `ui-app-bar`
- `ui-toolbar`
- `ui-dock`
- `ui-status-bar`
- `ui-window-title-bar`
- `ui-panel`
- `ui-heading-row`

</i0-component-readme>
