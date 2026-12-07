<i0-component-readme name="section" tag="ui-section" version="1.2.1">

# section — `ui-section`

| Field | Value |
| --- | --- |
| **Tag** | `ui-section` |
| **Class** | `UISection` |
| **Version** | 1.2.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A band that runs the width its parent gives it. The content sits in a measured column, or fills the band. A nested section is a column. Side by side, that column sits in a parent section, and data-structure on the parent splits the columns. There is no horizontal key.

## Installation / Usage

### A measured band

```html
<ui-section .state.tone=${'panel'} .state.contentWidth=${'measure'}>
  <ui-text .state.variant=${'heading'}>North plant</ui-text>
</ui-section>
```

```js
// contentWidth full drops the gutter. height full fills the parent.
static state = {
  contentWidth: 'measure',
};
```

## Examples

### Side by side

```html
<ui-section data-direction="row" data-structure="halves" data-gap="lg">
  <ui-section>
    <ui-text .state.variant=${'heading'}>North</ui-text>
  </ui-section>
  <ui-section>
    <ui-text>The night shift.</ui-text>
  </ui-section>
</ui-section>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tone` | string | `'transparent'` | The frame's fill. ink is the near-black panel with light text in a dark theme, and the dark panel with light text in a light one. inverse stays the light panel. Any other word sets the attribute and paints no fill.<br>Values: `'transparent'`, `'neutral'`, `'subtle'`, `'panel'`, `'popup'`, `'inverse'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`, `'ink'` |
| `radius` | string | `'none'` | The frame's corner. full is a pill. Any other word sets no step.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'full'` |
| `contentWidth` | string | `'auto'` | auto holds the content to --section-measure at the top level and fills a nested section. measure forces the measure. fill drops the measure and keeps the padding. full runs the content edge to edge, with no inline padding. Any other word holds the content like auto. A section with the prose class keeps the measure in a nested column too.<br>Values: `'auto'`, `'measure'`, `'fill'`, `'full'` |
| `contentAlign` | string | `'center'` | Where the content sits once the measure is narrower than the band. Any other word centres it.<br>Values: `'start'`, `'center'`, `'end'` |
| `height` | string | `'auto'` | auto is as tall as the content. full is at least the parent's height. screen is at least --section-screen, with the content centred. Any other word is as tall as the content.<br>Values: `'auto'`, `'full'`, `'screen'` |
| `padding` | string | `'auto'` | auto pads a top-level band, nothing in a nested section, and md in a nested one that paints. none drops the gutter. Any other word sets the attribute and takes no band step.<br>Values: `'auto'`, `'none'`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `resize` | string | `''` | start or end resizes a column from that edge. content resizes the content measure from both. Empty is none. Any other word sets the attribute and shows no handle.<br>Values: `''`, `'start'`, `'end'`, `'content'` |
| `size` | number | `0` | The size the user dragged to, in px. 0 keeps the section's own size. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The band's content. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--section-measure` | `the content measure` | The width contentWidth measure holds the content to. A prose section sets it to the reading measure. |

## Band

The host is the band. It takes a surface tone, and the content box is centred at the measure unless contentWidth says otherwise. A section inside a section is a column. ui-footer composes one band and puts the landmark in it. Author: Thomas Marchi.

## Prose

A section with the prose class keeps the reading measure for its content. The band fills what holds it, and contentAlign places the column, in a dialog column as well as a page band. contentWidth fill or full drops the measure. A prose block inside keeps its own cap.

## Side by side

There is no horizontal key. A section inside a section is a column, and the columns sit side by side when the parent is a row with data-structure. The structures are halves, thirds, fourths, rule-of-thirds, rule-of-thirds-reverse, golden, golden-reverse, golden-center, golden-cascade and golden-cascade-reverse. The columns stack below --structure-stack. data-direction row-reverse puts the first column at the end, and a column with data-flex keeps its own size.

</i0-component-readme>
