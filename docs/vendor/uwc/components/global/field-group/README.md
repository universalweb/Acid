<i0-component-readme name="field-group" tag="ui-field-group" version="1.0.2">

# field-group — `ui-field-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-field-group` |
| **Class** | `UIFieldGroup` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-field-group — A group of form fields, stacked by default. It takes an orientation and a gap. Same layout contract as ui-stack; defaults to a vertical form group. Pair with ui-divider between sections.

## Installation / Usage

### Basic

```html
<ui-field-group>
  <ui-field .state.label=${'Name'}>
    <ui-input
      .state.value=${this.state.name}
      @input:input=${this.handleName}></ui-input>
  </ui-field>
  <ui-field .state.label=${'Email'}>
    <ui-input
      .state.value=${this.state.email}
      @input:input=${this.handleEmail}></ui-input>
  </ui-field>
</ui-field-group>
```

```js
// input:input detail.data is value.
// direction is on state and nothing reads it. orientation is the axis.
static state = {
  name: '',
  email: '',
};
handleName(domEvent) {
  this.state.name = domEvent.detail.data.value;
}
handleEmail(domEvent) {
  this.state.email = domEvent.detail.data.value;
}
```

## Examples

### Horizontal

```html
<ui-field-group .state.orientation=${'horizontal'}>
  <ui-input
    .state.value=${this.state.given}
    .state.placeholder=${'Given'}
    @input:input=${this.handleGiven}></ui-input>
  <ui-input
    .state.value=${this.state.family}
    .state.placeholder=${'Family'}
    @input:input=${this.handleFamily}></ui-input>
</ui-field-group>
```

```js
// input:input detail.data is value.
static state = {
  given: '',
  family: '',
};
handleGiven(domEvent) {
  this.state.given = domEvent.detail.data.value;
}
handleFamily(domEvent) {
  this.state.family = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | string | `'vertical'` | vertical stacks the fields. horizontal puts them on one row. Anything else is vertical.<br>Values: `'vertical'`, `'horizontal'` |
| `reverse` | boolean | `false` | Flips the axis. |
| `gap` | string | `'md'` | Space between the fields.<br>Values: `'none'`, `'2xs'`, `'xs'`, `'sm'`, `'md'`, `'base'`, `'lg'`, `'xl'` |
| `align` | string | `'stretch'` | Cross-axis alignment of the fields.<br>Values: `'start'`, `'center'`, `'end'`, `'stretch'`, `'baseline'` |
| `justify` | string | `'start'` | Main-axis alignment of the fields.<br>Values: `'start'`, `'center'`, `'end'`, `'between'`, `'around'`, `'evenly'`, `'stretch'`, `'normal'` |
| `wrap` | boolean | `false` | A horizontal group wraps onto the next line. |
| `inline` | boolean | `false` | The group shrinks to its fields. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The fields. A divider between them splits sections. |

</i0-component-readme>
