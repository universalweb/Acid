<i0-component-readme name="input-addon" tag="ui-input-addon" version="1.1.2">

# input-addon — `ui-input-addon`

| Field | Value |
| --- | --- |
| **Tag** | `ui-input-addon` |
| **Class** | `UIInputAddon` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

ui-input-addon — One side of an input group: fixed words, an icon, or a menu that picks what the field means, such as a currency. With items it is a menu that picks one value or a set; with none it is the words and the icon, so one addon swaps between the two by its state alone. It pads itself in every face, its menu fills the group's height with no corner or frost of its own, and a pick never changes its width.

## Installation / Usage

### A currency menu

```html
<ui-input-group>
  <ui-input
    .state.value=${this.state.amount}
    .state.placeholder=${'0.00'}
    .state.inputmode=${'decimal'}
    .state.aria.label=${'Amount'}
    @input:input=${this.handleAmount}></ui-input>
  <ui-input-addon slot="trailing"
    .state.items=${this.state.currencies}
    .state.value=${this.state.currency}
    .state.aria.label=${'Currency'}
    @input-addon:change=${this.handleCurrency}></ui-input-addon>
</ui-input-group>
```

```js
// input:input detail.data is value. input-addon:change detail.data is { value, item }.
static state = {
  amount: '',
  currency: 'usd',
  currencies: [
    {
      label: 'USD',
      value: 'usd',
      icon: 'dollar-sign',
    },
    {
      label: 'EUR',
      value: 'eur',
      icon: 'euro',
    },
  ],
};
handleAmount(domEvent) {
  this.state.amount = domEvent.detail.data.value;
}
handleCurrency(domEvent) {
  this.state.currency = domEvent.detail.data.value;
}
```

## Examples

### Words and an icon

```html
<ui-input-group>
  <ui-input-addon slot="leading" .state.icon=${'globe'} .state.text=${'https://'}></ui-input-addon>
  <ui-input
    .state.value=${this.state.host}
    .state.placeholder=${'example.com'}
    @input:input=${this.handleHost}></ui-input>
</ui-input-group>
```

```js
// input:input detail.data is value.
static state = {
  host: '',
};
handleHost(domEvent) {
  this.state.host = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `''` | The words of an addon with no items, such as https:// or VIAT. |
| `icon` | string | `''` | A lucide glyph before the words of an addon with no items. Alone, it is the whole addon. With items it is the menu's own icon. |
| `items` | array | `[]` | The menu's rows, { label, value, icon?, description? }. A list with rows makes the addon a menu; an empty list makes it the words and the icon again.<br>`label` string — The row words.<br>`value` string — The picked value.<br>`icon?` string — A glyph before the words.<br>`description?` string — A second line. |
| `value` | string | `''` | The picked row's value while selection is single. A pick writes it, so a parent that binds it gets the same value back. |
| `placeholder` | string | `'Select…'` | The menu's words while no row is picked. |
| `disabled` | boolean | `false` | Turns the menu off, and a form takes nothing from a disabled addon. Words and an icon look the same either way. |
| `aria` | object | `{ label: '' }` | aria.label names the menu for a screen reader, such as Currency; the picked label follows it in the name.<br>`label?` string — The menu name. The picked label follows it. |
| `selection` | string | `'single'` | single picks one value. multiple toggles a set of values. Anything else is single.<br>Values: `'single'`, `'multiple'` |
| `values` | array | `[]` | The set a multiple addon holds. A pick writes it. |
| `iconFace` | boolean | `false` | Draws the menu as an icon button, with the pick count on a badge for a set. The addon is then as wide as that button, and a pointer over it brightens the glyph with no wash behind it. |
| `name` | string | `''` | Form name. A named addon submits its pick, or one entry per value of its set, to a form that holds it, and ui-input-group reads the same entries as its parameters. |
| `required` | boolean | `false` | The form rejects an addon with nothing picked. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `input-addon:change` | `value: string, item: object, values: string[], items: object[]` |

## In a group

Put addons in the leading or trailing slot of ui-input-group, any number on either side or both. Each draws a rule on its field side. The group drops its own cell padding for an addon, because the addon pads itself with the group's --input-group-addon-padding-inline, and the group's --menu-trigger-hit makes the menu the field's height at every size. A leading menu opens from its start edge and a trailing one from its end edge.

## Form value

The addon is a form control. value is its model while selection is single, and values while it is multiple. input-addon:change carries { value, item } for a single pick and { values, items } for a set.

## Related

- `ui-input-group`
- `ui-menu`
- `ui-input`

</i0-component-readme>
