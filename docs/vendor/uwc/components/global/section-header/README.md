<i0-component-readme name="section-header" tag="ui-section-header" version="1.0.1">

# section-header — `ui-section-header`

| Field | Value |
| --- | --- |
| **Tag** | `ui-section-header` |
| **Class** | `UISectionHeader` |
| **Version** | 1.0.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-section-header — the title row of a page section: a heading with a muted caption beside it, room for controls at the end, and a link to the whole list.

## Installation / Usage

### Heading, caption and a link

```html
<ui-section-header
  .state.heading=${'Continue watching'}
  .state.caption=${'4 titles'}
  .state.actionLabel=${'See all'}
  .state.actionHref=${'/library/continue'}></ui-section-header>
```

## Examples

### A control at the end

```html
<ui-section-header .state.heading=${'Episodes'} .state.caption=${'Season 2'} .state.level=${3}>
  <ui-button slot="end" .state.text=${'Mark watched'} .state.leadicon=${'check'} .state.variant=${'ghost'}
    .state.size=${'sm'}></ui-button>
</ui-section-header>
```

### The page handles the link

```html
<ui-section-header
  .state.heading=${'Reviews'}
  .state.actionLabel=${'See all'}
  @section-header:action=${this.handleAction}></ui-section-header>
```

```js
// section-header:action detail.data is href, '' when the action has none.
static state = {
  expanded: false,
};
handleAction() {
  this.state.expanded = true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The section's title, in the h4 look. A long one is cut to the room it has. |
| `caption` | string | `''` | A muted line beside the heading: a count, a hint. It drops under the heading when the two do not fit one line. |
| `level` | number | `2` | The heading's level in the page outline, 2 to 6, read by assistive technology. The look is the same at every level. Any other value is 2.<br>Values: `2`, `3`, `4`, `5`, `6` |
| `actionLabel` | string | `''` | A link button at the end: See all. Empty leaves it out. A press fires section-header:action. |
| `actionHref` | string | `''` | Where the action goes. Empty keeps it a button for the page to handle. |
| `actionIcon` | string | `'arrow-right'` | The icon after the action's label. Empty draws none. |
| `surface` | string | `''` | The row's own frame, so its words read over a picture or a tinted page. glass is the popup frost, solid the panel colour; either pads the row inside a hairline. Empty, and any other word, draw none. The words always take the legible drop.<br>Values: `''`, `'glass'`, `'solid'` |

## Slots

| Name | Description |
| --- | --- |
| `end` | Controls before the action: a sort menu, a Mark watched button. The end keeps their width, and the heading gives way. |

## Events

| Name | Data |
| --- | --- |
| `section-header:action` | `href: string` |

## What it is for

The head of a block of a page: a shelf, a list of episodes or tracks, the reviews. ui-media-shelf, ui-episode-section, ui-track-section and ui-review-section draw their heads with it, so every section of a title page lines up the same way. ui-heading-row is a different thing: the bar of a drawer or a column, its heading centred and uppercase, with a close button.

## Layout

One row: the titles take the room and the end hugs its controls. The titles wrap, so the caption drops under a heading that fills the line, and a heading longer than the row is cut. The header has no padding and no rule; the section around it places it. The heading carries role heading and aria-level, so the page outline reads it, whatever its look.

## Parts

header, heading, caption and action. A component that draws its head with ui-section-header passes them on with exportparts, so a page styles them as that component's own.

## Related

- `ui-media-shelf`
- `ui-episode-section`
- `ui-track-section`
- `ui-review-section`
- `ui-heading-row`
- `ui-text`

</i0-component-readme>
