# ui-section-header

| Meta | Value |
| --- | --- |
| **Tag** | `ui-section-header` |
| **Class** | `UISectionHeader` |
| **Version** | 1.0.0 |
| **Category** | base > typography > text |
| **Tags** | heading, title, section, header, caption, see all, link |
| **Composes** | `ui-button`, `ui-text` |
| **Related** | `ui-media-shelf`, `ui-episode-section`, `ui-track-section`, `ui-review-section`, `ui-heading-row`, `ui-text` |
| **Files** | `index.js`, `index.css`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-section-header — the title row of a page section: a heading with a muted caption beside it, room for controls at the end, and a link to the whole list.

## Anatomy

```text
Seasons   8 episodes                     [end slot: controls]   See all ›
heading   caption (muted)                                       action: a link or a press
```

## Options

| State key | Default | What it does |
| --- | --- | --- |
| `heading` | `''` | The section's title, in the h4 look. A long one is cut to the room it has. |
| `caption` | `''` | A muted line beside the heading: a count, a hint. It drops under the heading when the two do not fit one line. |
| `level` | `2` | The heading's level in the page outline, 2 to 6, read by assistive technology. The look is the same at every level. Any other value is 2. |
| `actionLabel` | `''` | A link button at the end: See all. Empty hides it. A press fires section-header:action. |
| `actionHref` | `''` | Where the action goes. Empty keeps it a button for the page to handle. |
| `actionIcon` | `'arrow-right'` | The icon after the action's label. Empty draws none. |

## Events

| Event | `detail.data` |
| --- | --- |
| `section-header:action` | `href` string |

## Slots

| Slot | Takes |
| --- | --- |
| `end` | Controls before the action: a sort menu, a Mark watched button. The end keeps their width, and the heading gives way. |

## Behaviour

### What it is for

The head of a block of a page: a shelf, a list of episodes or tracks, the reviews. ui-media-shelf, ui-episode-section, ui-track-section and ui-review-section draw their heads with it, so every section of a title page lines up the same way. ui-heading-row is a different thing: the bar of a drawer or a column, its heading centred and uppercase, with a close button.

### Layout

One row: the titles take the room and the end hugs its controls. The titles wrap, so the caption drops under a heading that fills the line, and a heading longer than the row is cut. The header has no padding and no rule; the section around it places it. The heading carries role heading and aria-level, so the page outline reads it, whatever its look.

### Parts

header, heading, caption and action. A component that draws its head with ui-section-header passes them on with exportparts, so a page styles them as that component's own.

## Examples

### Heading, caption and a link

```html
<ui-section-header
  .state.heading=${'Continue watching'}
  .state.caption=${'4 titles'}
  .state.actionLabel=${'See all'}
  .state.actionHref=${'/library/continue'}></ui-section-header>
```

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

## Related

ui-media-shelf · ui-episode-section · ui-track-section · ui-review-section · ui-heading-row · ui-text
