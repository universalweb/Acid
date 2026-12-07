<i0-component-readme name="input-group" tag="ui-input-group" version="1.3.2">

# input-group — `ui-input-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-input-group` |
| **Class** | `UIInputGroup` |
| **Version** | 1.3.2 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

ui-input-group — A field with addons before or after it, such as a protocol, a unit or a menu that picks a currency. Slots: leading, default (control), trailing. One continuous field surface; unused addons collapse (no phantom gap). A side holds any number of ui-input-addon parts, each words, an icon or a menu that pads itself, so its cell drops the padding a bare span gets, and a menu in the group is the field's height at every size. A button in a side joins the field: it fills its cell to the group's edge with no corner or rim of its own, as a search button does.

## Installation / Usage

### Basic

```html
<ui-input-group>
  <span slot="leading">https://</span>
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

## Examples

### A trailing addon

```html
<ui-input-group>
  <ui-input
    .state.value=${this.state.host}
    .state.placeholder=${'example'}
    @input:input=${this.handleHost}></ui-input>
  <span slot="trailing">.io</span>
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

### A joined search button

```html
<ui-input-group>
  <ui-input
    .state.value=${this.state.query}
    .state.type=${'search'}
    .state.placeholder=${'Search models'}
    @input:input=${this.handleQuery}></ui-input>
  <ui-button slot="trailing"
    .state.text=${'Search'}
    .state.leadicon=${'search'}
    .state.variant=${'solid'}
    .state.tone=${'accent'}
    @button:click=${this.handleSearch}></ui-button>
</ui-input-group>
```

```js
// input:input detail.data is value. The button joins the field's end.
static state = {
  query: '',
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}
handleSearch() {
  this.search(this.state.query);
}
```

### Menus on both sides

```html
<ui-input-group>
  <ui-input-addon slot="leading"
    .state.items=${this.state.protocols}
    .state.value=${this.state.protocol}
    .state.aria.label=${'Protocol'}
    @input-addon:change=${this.handleProtocol}></ui-input-addon>
  <ui-input
    .state.value=${this.state.host}
    .state.placeholder=${'example'}
    @input:input=${this.handleHost}></ui-input>
  <ui-input-addon slot="trailing"
    .state.items=${this.state.domains}
    .state.value=${this.state.domain}
    .state.aria.label=${'Domain'}
    @input-addon:change=${this.handleDomain}></ui-input-addon>
</ui-input-group>
```

```js
// input-addon:change detail.data is { value, item }. input:input detail.data is value.
static state = {
  host: '',
  protocol: 'https',
  protocols: [
    {
      label: 'https://',
      value: 'https',
    },
    {
      label: 'http://',
      value: 'http',
    },
  ],
  domain: 'com',
  domains: [
    {
      label: '.com',
      value: 'com',
    },
    {
      label: '.io',
      value: 'io',
    },
  ],
};
handleProtocol(domEvent) {
  this.state.protocol = domEvent.detail.data.value;
}
handleHost(domEvent) {
  this.state.host = domEvent.detail.data.value;
}
handleDomain(domEvent) {
  this.state.domain = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | string | `'md'` | sm, md or lg. The field inside follows it. Any other word is drawn at md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'default'` | default is the resting stroke. error marks it. Any other word is default.<br>Values: `'default'`, `'error'` |
| `disabled` | boolean | `false` | Dims the group, and a disabled group emits no input-group:submit. |
| `action` | string | `''` | The URL the group's parameters are for. input-group:submit joins them to it as href. Empty leaves href to the parameters alone. |

## Slots

| Name | Description |
| --- | --- |
| `leading` | Addons before the control: any number of ui-input-addon parts, a ui-button that joins the field and keeps the outer end (data-leading-button), or any element such as a span. An empty slot collapses. |
| `default` | The control, usually one field. Give it the group's size. |
| `trailing` | Addons after the control: any number of ui-input-addon parts, a ui-button that joins the field and keeps the outer end (data-trailing-button), or any element such as a span. An empty slot collapses. |

## Events

| Name | Data |
| --- | --- |
| `input-group:submit` | `value: string, params: URLSearchParams, href: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `params()` | `URLSearchParams` | Every named part's entries, in the order the parts sit: leading side, field, then trailing side. |
| `href()` | `string` | action with the parameters after it, joined by ? or &. With no action, ? and the parameters. With no parameters, action alone. |
| `submit()` | `void` | Emit input-group:submit. A disabled group emits nothing. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--input-group-addon-padding-inline` | `0.7rem` | Inline room of an addon. A bare span gets it from its cell; a ui-input-addon pads its words and its menu with it. |

## One value

Each slotted part that is a form control with a name adds its own entries, so the group reads as one set of URL parameters. A part with a set adds one entry per value, and an unnamed or empty part adds none. A form that holds the group submits the same entries. A press on a button slotted into a side, or Enter in the field, emits input-group:submit with value (the query string), params and href. The button's own click still fires. Enter on an addon's menu stays with the menu.

## Related

- `ui-input-addon`
- `ui-input`
- `ui-field`

</i0-component-readme>
