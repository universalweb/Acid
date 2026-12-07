<i0-component-readme name="radio-option" tag="ui-radio-option" version="1.1.2">

# radio-option — `ui-radio-option`

| Field | Value |
| --- | --- |
| **Tag** | `ui-radio-option` |
| **Class** | `UIRadioOption` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-radio-option — one option of a ui-radio-group: a value with a label and an optional description, which can be disabled on its own. The group sets tile and lit through rowState. A tile carries data-glide-hover. A lit tile fills solid.

## Installation / Usage

### Basic

```html
<ui-radio-group
  .state.legend=${'Plan'}
  .state.value=${this.state.plan}
  .state.items=${this.state.plans}
  @radio-group:change=${this.handlePlan}></ui-radio-group>
```

```js
// ui-radio-group draws one ui-radio-option per item. A page does not place the row.
// radio-group:change detail.data is value.
static state = {
  plan: 'pro',
  plans: [
    {
      value: 'free',
      label: 'Free',
    },
    {
      value: 'pro',
      label: 'Pro',
      description: 'For a team',
    },
  ],
};
handlePlan(domEvent) {
  this.state.plan = domEvent.detail.data.value;
}
```

## Examples

### Disabled

```html
<ui-radio-group
  .state.value=${this.state.plan}
  .state.items=${this.state.plans}
  @radio-group:change=${this.handlePlan}></ui-radio-group>
```

```js
// A disabled item ignores its own press. The group still owns the value.
// radio-group:change detail.data is value.
static state = {
  plan: 'free',
  plans: [
    {
      value: 'free',
      label: 'Free',
    },
    {
      value: 'pro',
      label: 'Pro',
      disabled: true,
    },
  ],
};
handlePlan(domEvent) {
  this.state.plan = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The choice key. The group matches the picked row by this. |
| `label` | string | `''` | The choice words. |
| `description` | string | `''` | A second line. Empty draws none. |
| `disabled` | boolean | `false` | This choice ignores input. The rest of the group stays usable. |
| `tile` | boolean | `false` | Set by the group through rowState. A tile is a metro part and carries data-glide-hover, so the group's glide ring draws the hover. |
| `lit` | boolean | `false` | Set by the group through rowState, true on the checked tile. A lit tile fills solid. Off a tile it paints nothing. |

## Form

The input ref is input. Its name stays opt, so the outer form does not see it. ui-radio-group owns the submission.

</i0-component-readme>
