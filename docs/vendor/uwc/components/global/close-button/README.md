<i0-component-readme name="close-button" tag="ui-close-button" version="2.0.4">

# close-button — `ui-close-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-close-button` |
| **Class** | `UICloseButton` |
| **Version** | 2.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A close button. The name defaults to Close. A press emits close-button:click. stroke is the width of the X, linecap the ends, and hoverVariant is wash or iris. iris is the core iris effect: the iris behavior and the effects.css paint. Under iris the face drops its frost and its wash.

## Installation / Usage

### Basic

```html
<ui-close-button @close-button:click=${this.handleClose}></ui-close-button>
```

```js
// close-button:click has no detail.data.
static state = {
  closed: false,
};
handleClose(domEvent) {
  this.state.closed = true;
}
```

## Examples

### Iris

```html
<ui-close-button .state.hoverVariant=${'iris'}></ui-close-button>
<ui-close-button .state.hoverVariant=${'iris'} style="--iris-fill: var(--color-info)"></ui-close-button>
```

### A small mark

```html
<ui-close-button
  .state.size=${'sm'}
  .state.aria=${this.state.name}
  @close-button:click=${this.handleClose}></ui-close-button>
```

```js
// close-button:click has no detail.data.
static state = {
  closed: false,
  name: {
    label: 'Dismiss',
  },
};
handleClose(domEvent) {
  this.state.closed = true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `aria` | object | `{}` | Screen-reader attributes. The name defaults to Close. aria.label replaces it.<br>`label?` string — The accessible name. It replaces Close. |
| `size` | string | `'md'` | The disc. The tap target stays. Empty and any other word are md.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `icon` | string | `'x'` | Glyph name. |
| `stroke` | string | `''` | Stroke width of the X. A positive number writes --icon-stroke-width on the inner ui-icon. '' or 0 keeps the icon's own width (2). |
| `linecap` | string | `'round'` | Written to data-linecap. square and butt cut the arms flat. square also carries each arm half a stroke past its end. Empty and any other word are round.<br>Values: `'round'`, `'square'`, `'butt'` |
| `hoverVariant` | string | `'wash'` | iris grows a circle of fill from where the pointer came in and draws it back toward where it left, clipped to the button. The circle is the theme's accent and the mark takes its ink, the page ground. A touch never opens it. Under iris the face drops its frost and its wash. The open state is gated on :hover as well as the flag, so a button that goes inert under a still pointer drops the circle. Any other word is wash.<br>Values: `'wash'`, `'iris'` |

## Events

| Name | Data |
| --- | --- |
| `close-button:click` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--close-size` | `2rem` | The disc. A size step reassigns it. |
| `--close-hit-minimum` | `var(--hit-minimum, max(2.75rem, 44px))` | The tap target. It reaches past the disc. |
| `--close-face-fill` | `color-mix(in oklab, var(--text-main) 8%, transparent)` | The disc at rest. A parent whose own box is the control clears it to transparent: the page slide's tab is the button's face, so no disc sits inside it. |
| `--iris-fill` | `var(--cyan, var(--teal))` | Fill of the iris circle. |
| `--iris-ink` | `var(--background-body)` | Ink of the mark while the iris is open. |

</i0-component-readme>
