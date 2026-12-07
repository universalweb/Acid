<i0-component-readme name="fieldset" tag="ui-fieldset" version="1.1.4">

# fieldset — `ui-fieldset`

| Field | Value |
| --- | --- |
| **Tag** | `ui-fieldset` |
| **Class** | `UIFieldset` |
| **Version** | 1.1.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-fieldset — legend + optional toggleable body. Semantic fieldset/legend. Public state key is `legend` (`heading` aliases it). The legend sits on the top border, which runs on both sides of it, toggleable or not. When toggleable, the legend is a button, the whole top band presses it, and it emits fieldset:toggle { open }. legendAlign and toggleAlign place the text and the control on start, center, or end. An empty toggleAlign keeps the control with the legend, after the text. icon / iconCollapsed swap the indicator; omit both for a rotating chevron.

## Installation / Usage

### Basic

```html
<ui-fieldset .state.legend=${'Shipping'}>
  <ui-field .state.label=${'City'}>
    <ui-input
      .state.value=${this.state.city}
      @input:input=${this.handleCity}></ui-input>
  </ui-field>
</ui-fieldset>
```

```js
// input:input detail.data is value.
static state = {
  city: '',
};
handleCity(domEvent) {
  this.state.city = domEvent.detail.data.value;
}
```

## Examples

### Toggle

```html
<ui-fieldset
  .state.legend=${'Invoice'}
  .state.toggleable=${true}
  .state.open=${this.state.open}
  @fieldset:toggle=${this.handleToggle}>
  <p>Issued 12 Aug.</p>
</ui-fieldset>
```

```js
// fieldset:toggle detail.data is open.
static state = {
  open: true,
};
handleToggle(domEvent) {
  this.state.open = domEvent.detail.data.open;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `legend` | string | `''` | Text on the top border. heading is the same key. |
| `heading` | string | `''` | The legend setter writes it. A page sets legend, and that write lands here. |
| `toggleable` | boolean | `false` | The legend is a button and the body can close. |
| `open` | boolean | `true` | The body is showing. A press flips it when toggleable is on and disabled is off. |
| `disabled` | boolean | `false` | The legend button does not toggle. |
| `icon` | string | `''` | Glyph while open. With iconCollapsed, the two swap. Omit both for a rotating chevron. |
| `iconCollapsed` | string | `''` | Glyph while closed. Used with icon. |
| `legendAlign` | string | `'start'` | Where the legend sits on the top border. Anything else is start.<br>Values: `'start'`, `'center'`, `'end'` |
| `toggleAlign` | string | `''` | Where the control sits. Empty keeps it with the legend, after the text. Anything else uses the legend's place.<br>Values: `''`, `'start'`, `'center'`, `'end'` |

## Slots

| Name | Description |
| --- | --- |
| `default` | The body. Hidden while a toggleable fieldset is closed. |

## Events

| Name | Data |
| --- | --- |
| `fieldset:toggle` | `open: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--fieldset-border-width` | `var(--border-width, 1px)` | Stroke of the frame. |
| `--fieldset-padding-inline` | `1rem` | Inline padding inside the frame. |
| `--fieldset-padding-block-end` | `0.85rem` | Padding under the body. |
| `--fieldset-legend-inset` | `0.35rem` | How far the legend sits in from the frame's inline edge. |
| `--fieldset-legend-padding` | `0.4rem` | Padding around the legend text. |
| `--fieldset-legend-offset` | `calc(var(--fieldset-border-width) + var(--fieldset-padding-inline) + var(--fieldset-legend-inset))` | Distance from the frame edge to the legend. Set the three pieces, or set this directly. |
| `--fieldset-body-gap` | `0.35rem` | Room between the legend and the body. |
| `--fieldset-fill` | `var(--background-panel)` | Fill of the frame and of the legend chip that cuts the border. |
| `--fieldset-chip-size` | `calc(1rem + 2 * var(--fieldset-legend-padding))` | Box of a control parked on the border away from the legend. |

## Toggle

A toggleable fieldset looks like a static one: the legend straddles the top border and the line runs on both sides of it. The legend holds the button. Its hit area runs the frame's full width over the legend's row and down to the body, and covers the whole frame while closed, so a press anywhere on the top band toggles; hovering the band washes the legend. A control parked away from the legend (toggleAlign other than legendAlign) sits on the border too, as far from its edge as a legend there would be, on a chip of the frame's fill that cuts the line. It stays inside the button.

</i0-component-readme>
