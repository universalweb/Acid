<i0-component-readme name="changelog-group" tag="ui-changelog-group" version="1.0.3">

# changelog-group — `ui-changelog-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-changelog-group` |
| **Class** | `UIChangelogGroup` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One change list inside a release: a heading and the lines under it. The release holds this block.

## Installation / Usage

### Basic

```html
<ui-changelog-group
  .state.heading=${'Added'}
  .state.items=${this.state.lines}></ui-changelog-group>
```

```js
// The release holds this block. A line is a string or { text }.
static state = {
  lines: ['The quote exports.'],
};
```

## Examples

### A tone

```html
<ui-changelog-group
  .state.heading=${'Fixed'}
  .state.tone=${'success'}
  .state.items=${this.state.lines}></ui-changelog-group>
```

```js
static state = {
  lines: [
    {
      text: 'The day picker keeps its month.',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | Name of the change list. |
| `items` | array | `[]` | Lines. A string, or { text }. Anything else is a blank line.<br>`text?` string — The line words. A string row is the line itself. An object with no text is a blank line. |
| `tone` | string | `''` | Tone on the block. Empty, and any other word, keeps the text colour.<br>Values: `''`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |

## Notes

REJECTED: baking Keep a Changelog kinds into the component; rendering the list as a joined string; stuffing groups into ui-timeline description (a string, and light rows cannot mount nested lists).

</i0-component-readme>
