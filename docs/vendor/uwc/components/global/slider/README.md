<i0-component-readme name="slider" tag="ui-slider" version="1.3.19">

# slider — `ui-slider`

| Field | Value |
| --- | --- |
| **Tag** | `ui-slider` |
| **Class** | `UISlider` |
| **Version** | 1.3.19 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

ui-slider — A slider with one thumb, or two for a range, with tick marks, a value bubble and a vertical layout. It is themeable and goes beyond the native classless <input type="range">, with the value bubble in the popup glass and the popup ink.

## Installation / Usage

### Basic

```html
<ui-slider
  .state.value=${this.state.level}
  .state.min=${this.state.min}
  .state.max=${this.state.max}
  @slider:change=${this.handleLevel}></ui-slider>
```

```js
// slider:change detail.data is value. A range emits low, high instead.
static state = {
  level: 40,
  min: 0,
  max: 100,
};
handleLevel(domEvent) {
  this.state.level = domEvent.detail.data.value;
}
```

## Examples

### A range

```html
<ui-slider
  .state.range=${true}
  .state.low=${this.state.low}
  .state.high=${this.state.high}
  .state.showLabel=${'always'}
  @slider:change=${this.handleSpan}></ui-slider>
```

```js
// slider:change detail.data is low, high.
static state = {
  low: 20,
  high: 70,
};
handleSpan(domEvent) {
  this.state.low = domEvent.detail.data.low;
  this.state.high = domEvent.detail.data.high;
}
```

### A clipping row

```html
<ui-slider
  .state.value=${this.state.level}
  .state.showLabel=${'tooltip'}
  @slider:change=${this.handleLevel}></ui-slider>
```

```js
// slider:change detail.data is value. The thumb names it in a tooltip.
static state = {
  level: 40,
};
handleLevel(domEvent) {
  this.state.level = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | The single thumb. Ignored while range is on. |
| `low` | number | `0` | The lower thumb of a range. |
| `high` | number | `100` | The upper thumb of a range. |
| `range` | boolean | `false` | Off is one thumb. On is a low and high pair. |
| `min` | number | `0` | Start of the track. |
| `max` | number | `100` | End of the track. |
| `step` | number | `1` | Grid the thumbs snap to. |
| `orientation` | string | `'horizontal'` | horizontal or vertical. Any other word is horizontal. Inside an app's dir="rtl" a horizontal track runs from the right: the thumbs, the ticks and a press all count from that edge, and Right and Up still raise the value.<br>Values: `'horizontal'`, `'vertical'` |
| `disabled` | boolean | `false` | The thumbs ignore input. |
| `marks` | boolean\|array | `false` | false draws no ticks. true draws one at each step. An array is { value, label? }. A tick is a light core in a dark hairline ring, so it reads on the fill, on the bare rail and in every theme. The rail reaches half its thickness past the first and last positions, so a tick at either end sits inside the bar's round end. The fill starts where the rail does.<br>`value` number — Where the tick sits, on the same scale as the thumb.<br>`label?` string — Words under the tick. Empty draws the tick alone. |
| `showLabel` | string | `'auto'` | auto shows the bubble on hover, focus, and drag. always keeps it. off hides it. tooltip names the thumb's value in a top-layer tooltip and draws no bubble, for a slider in a row that clips. Any other word leaves the bubble hidden.<br>Values: `'auto'`, `'always'`, `'off'`, `'tooltip'` |
| `valueSuffix` | string | `''` | Text after the bubble number. |
| `formatLabel` | function\|null | `null` | The app's own (value) => string. null uses the number plus valueSuffix. |
| `label` | string | `''` | Accessible name of the thumb. aria.label wins over it, since ui-field writes its label there; with neither the name is Value. A range adds minimum to the low thumb's name and maximum to the high one's. |
| `aria` | object | `{}` | The slider's screen-reader names. aria.label names the thumbs, ahead of label. A slider in a ui-field is named by the field's label, which the field writes here.<br>`label?` string — The thumbs' accessible name. A range adds minimum to the low thumb's name and maximum to the high one's. |
| `name` | string | `''` | Form name. A range publishes the pair. |
| `required` | boolean | `false` | The form rejects an empty value. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `slider:input` | `value: number, low: number, high: number` |
| `slider:change` | `value: number, low: number, high: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--slider-track-size` | `0.375rem` | Thickness of the track. |
| `--slider-thumb-size` | `1.125rem` | Box of a thumb. |
| `--slider-radius` | `999px` | Corner of the track and the thumb. |
| `--slider-fill` | `var(--teal)` | Color of the filled span and the thumb stroke. |
| `--slider-track-color` | `var(--border-light-color, var(--dark-divider))` | Color of the unfilled track. It is see-through in every theme, and what shows through it takes the glass blur. |
| `--slider-glass-filter` | `blur(3px)` | The backdrop filter on the rail, so what shows through the unfilled track is slightly blurred. styles/variables.css sets it from --slight-glass-filter; none turns it off. Reduced motion drops it, as with the house glass. |
| `--slider-thumb-color` | `oklch(1 0 0)` | Fill of a thumb. |
| `--slider-thumb-border` | `var(--slider-fill)` | Stroke of a thumb. |
| `--slider-tick-color` | `oklch(1 0 0 / 0.92)` | The core of a tick. |
| `--slider-tick-ring` | `oklch(0 0 0 / 0.5)` | The hairline ring round a tick's core, so a light core still shows on a light fill or rail. |
| `--slider-tick-size` | `max(0.1875rem, calc(var(--slider-track-size) - 0.125rem))` | A tick across, ring included: a pixel clear of each rail edge, never under 0.1875rem. |
| `--slider-length` | `12rem` | Length of a vertical track. |
| `--slider-bubble-bg` | `var(--popup-glass-bg, var(--popup-bg))` | Fill of the value bubble. The default is the popup glass, and the bubble also takes the popup glass blur, so it matches every other popup. |
| `--slider-bubble-color` | `var(--popup-text)` | Text of the value bubble. The default is the popup ink, so the number reads on the glass in every theme. |

## Form

Extends FormControl. Single publishes the number as a string. Zero is filled. A range publishes low and high as two entries under the name. Reset restores that pair. There is no host low or high accessor.

## Subclassing

singleKey() is the state key the single thumb rides. The default is value. A subclass whose model is not a number keeps the thumb's index on its own key and returns that name. sliderFace() is the face root, built with htmlElement: the track, the fill, the marks and the thumbs. render() places it, so a subclass places that same root inside a face of its own. labelMode() is the resolved label mode. The default is showLabel. thumbFace() is what the main thumb holds besides its bubble: nothing by default. ui-step-slider's knob puts its icon there.

## Notes

The track is the pointer surface AND the positioning context; thumbs are real focusable role="slider" buttons (full keyboard: arrows / Page / Home / End), positioned by CSS custom props the render publishes (--slider-val for single, --slider-low/--slider-high for range).

focus(options) moves focus to the main thumb. Focus on the host does not enter its shadow root, so a form or a list that hands focus back to the slider would land on the host, where no thumb shows it.

</i0-component-readme>
