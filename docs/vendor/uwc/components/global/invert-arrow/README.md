<i0-component-readme name="invert-arrow" tag="ui-invert-arrow" version="1.0.2">

# invert-arrow — `ui-invert-arrow`

| Field | Value |
| --- | --- |
| **Tag** | `ui-invert-arrow` |
| **Class** | `UIInvertArrow` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A caret that folds to the opposite point when its parent marks it inverted. The parent owns that flag, and the glyph turns rather than swapping.

## Installation / Usage

### Basic

```html
<ui-invert-arrow .state.name=${'chevron-down'}></ui-invert-arrow>
```

## Examples

### Flip

```html
<button type="button" @click=${this.handleFlip}>Flip</button>
<ui-invert-arrow .state.inverted=${this.state.inverted}></ui-invert-arrow>
```

```js
static state = {
  inverted: false,
};
handleFlip(domEvent) {
  this.state.inverted = true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | string | `'chevron-down'` | Glyph name. Empty uses chevron-down. |
| `size` | string | `'sm'` | Forwarded to the icon. Empty is sm. Any other word is set on the icon and draws no step.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `inverted` | boolean | `false` | Folds the caret to the opposite point. The parent owns this. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ui-invert-arrow-turn` |  | A parent sets 180deg on itself while its panel is open and the caret folds with it; the property inherits into the shadow and drives the turn. |

## Notes

Inverts on `.state.inverted` or an ancestor's `--ui-invert-arrow-turn: 180deg`, never on hover. The fold is a rotateX turn, so the two strokes flatten into a line and open into the opposite caret in every engine; a CSS `d` morph is not drawn by WebKit, so every iOS browser showed a still caret.

</i0-component-readme>
