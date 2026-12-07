<i0-component-readme name="surface" tag="ui-surface" version="1.6.2">

# surface — `ui-surface`

| Field | Value |
| --- | --- |
| **Tag** | `ui-surface` |
| **Class** | `UISurface` |
| **Version** | 1.6.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-surface — padded, toned frame. Layout vocabulary declared on the host (data-direction, data-gap, data-row-gap, data-column-gap, data-align, data-justify, data-wrap, data-grid) is mirrored onto the inner frame, which is the box that lays out the default slot.

## Installation / Usage

### Basic

```html
<ui-surface .state.tone=${this.state.tone} .state.padding=${'md'}>
  <p>A panel.</p>
</ui-surface>
```

```js
static state = {
  tone: 'panel',
};
```

## Examples

### A column of children

```html
<ui-surface data-direction="column" data-gap="md" .state.tone=${'subtle'} .state.border=${true}>
  <p>Title</p>
  <p>Body</p>
</ui-surface>
```

### An edge

```html
<ui-surface .state.edge=${this.state.edge} .state.tone=${'panel'} .state.padding=${'md'} .state.radius=${'md'} .state.border=${true}>
  <p>A panel.</p>
</ui-surface>
```

```js
// A tone bar along the top. It follows the frame's radius.
static state = {
  edge: 'accent',
};
```

### An edge on the start side

```html
<ui-surface .state.edge=${'info'} .state.edgeSide=${'start'} .state.border=${true}>
  <p>A note with a bar down its start side.</p>
</ui-surface>
```

### A flowing border

```html
<ui-surface .state.flowBorder=${'hover'} .state.border=${true}>
  <p>Point at the frame, or tab into it, and a ring of light turns around it.</p>
</ui-surface>
```

### A hover border

```html
<ui-surface .state.hoverBorder=${true} .state.border=${true}>
  <p>Point at the frame, or tab into it, and its border takes the theme's hover colour.</p>
</ui-surface>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tone` | string | `'panel'` | ink is the near-black panel with light text in a dark theme, and the dark panel with light text in a light one. inverse stays the light panel. Any other word sets the attribute and paints no fill.<br>Values: `'transparent'`, `'neutral'`, `'subtle'`, `'panel'`, `'popup'`, `'inverse'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`, `'ink'` |
| `fill` | string | `'wash'` | wash is the tone mixed into the panel. solid paints accent at full strength. Any other word is wash.<br>Values: `'wash'`, `'solid'` |
| `padding` | string | `'md'` | The frame's padding. Any other word sets no step.<br>Values: `'none'`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `radius` | string | `'md'` | The frame's corner. full is a pill. Any other word sets no step.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'full'` |
| `elevation` | string | `'0'` | The frame's shadow. 0 is none. Any other word sets no step.<br>Values: `'0'`, `'1'`, `'2'`, `'3'` |
| `border` | boolean | `false` | A hairline around the frame. |
| `interactive` | boolean | `false` | The pointer cursor, and a lift of the shadow while the pointer is over the frame. |
| `edge` | string | `''` | A tone for the bar along one side of the frame. While it is set, the frame's first child is a ui-surface-edge and the frame is positioned, so the bar follows the radius. Empty paints no bar. Any other word is set on the bar.<br>Values: `''`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `edgeSide` | string | `'top'` | The side the edge bar runs along. start and end follow the writing direction. Any other word sets no side.<br>Values: `'top'`, `'bottom'`, `'start'`, `'end'` |
| `flowBorder` | string | `''` | The flowing border on the frame: hover, always or auto, and beam for one bright tail, as in 'always beam'. Empty draws none. |
| `hoverBorder` | boolean | `false` | The border takes the theme's hover colour while the pointer is over the frame or focus is inside it. It needs border. A flowing border that lights on hover or always takes its place. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The content inside the frame. data-direction, data-gap and the other layout attributes on the host are copied onto the frame, which lays this slot out. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--surface-fill` | `(set per tone)` | Published, not read from outside: each tone sets it on the frame to its own fill, and it inherits into the slotted content. A floating child paints the colour it sits on with var(--surface-fill, var(--background-body)), as ui-panel's open header does. tone transparent publishes nothing, so the fill from further out passes through. |
| `--surface-ink` | `(set on ink and on a solid accent)` | Published, not read from outside: the text colour that reads on a full-strength fill. It is the frame's own colour and it inherits into the slotted content. The theme text tokens are left alone, so a control inside that paints its own field keeps its theme pair: the content sets --text-main to this on the copy it owns, as ui-price-plan does. |
| `--surface-ink-muted` | `(set on ink and on a solid accent)` | The secondary text colour on the same fills, for the copy the content sets --text-muted on. |
| `--surface-hover-border` | `var(--panel-hover-border)` | The hover border's colour, set on the surface or any ancestor. The default is the theme's frame hover colour, --panel-hover-border, which every theme sets. |

## Edge

edge is a tone: accent, success, warning, danger, info or neutral. While it is set, the frame's first child is a ui-surface-edge on that tone and the frame is position: relative, so the bar is clipped to the frame's radius. edgeSide puts the bar on the top (the default), bottom, start or end. An empty edge leaves the frame as it was. part name: edge.

## Flowing border

flowBorder puts the core flowing border (effects.css) on the frame as data-flow-border: a ring of light that turns around it. The frame becomes the ring's positioned box, and the ring is its ::after. hover and always also make the frame its own stacking context, so the ring stays inside it; auto leaves the stacking alone, so a theme that keeps it off changes nothing.

- hover shows the ring while the pointer is over the surface or focus is inside its content.
- always keeps it turning.
- auto does what hover does when the theme sets --flow-border-auto.
- beam swaps the two-tone ring for one bright tail.

On a bordered frame the ring sits inside the 1px border and takes the border's inner corner, so the two never leave a gap; a --flow-border-radius on the surface or above it still wins. Colours, width and speed are the module's tokens on the surface or any ancestor: --flow-border-from, --flow-border-to, --flow-border-stops, --flow-border-width and --flow-border-speed. A component that composes a surface passes the key through its surface state: ui-panel has its own flowBorder, and ui-card takes surfaceState.flowBorder.

## Hover border

hoverBorder puts the core hairline hover (effects.css) on a bordered frame as data-hover="hairline": the border takes --hover-hairline-color under the pointer, and the frame sets that token from --surface-hover-border, then the theme's --panel-hover-border. Focus inside the frame lights it too, as it does the flowing border, so the keys see what the pointer sees. The frame eases border-color. A frame without border has nothing to light. A flowing border that lights on hover or always is the frame's hover already, so the border stays put and the edge is drawn once; auto and beam alone leave it on. A component that composes a surface passes the key through: ui-panel, ui-card and ui-profile-card have their own hoverBorder, and a linked card turns it on in the link colour. ui-section takes it as a surface does.

## Methods

frameRadius() returns the frame's top-left corner radius as the browser resolved it, such as 8px. A caller that clips the surface rounds its clip with it, so the frame keeps its corners: ui-panel's maximize morph does.

## Related

- `ui-surface-edge`
- `ui-card`

</i0-component-readme>
