<i0-component-readme name="cycle-button" tag="ui-cycle-button" version="2.1.1">

# cycle-button — `ui-cycle-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-cycle-button` |
| **Class** | `UICycleButton` |
| **Version** | 2.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A button that steps to its next state each time it is pressed, showing that state's words and icon. The states are an ordered states[] list. The face is a ui-button whose words and icon are the current state. Not a checkbox and not a picker — visible choosers are ui-tabs. hoverVariant is wash, iris or spotlight, forwarded to the face ui-button.

## Installation / Usage

### Basic

```html
<ui-cycle-button
  .state.states=${this.state.states}
  .state.value=${this.state.value}
  @cycle-button:change=${this.handleStatus}></ui-cycle-button>
```

```js
// cycle-button:change detail.data is value, index.
static state = {
  value: 'draft',
  states: [
    {
      value: 'draft',
      label: 'Draft',
    },
    {
      value: 'review',
      label: 'Review',
    },
    {
      value: 'shipped',
      label: 'Shipped',
    },
  ],
};
handleStatus(domEvent) {
  this.state.value = domEvent.detail.data.value;
}
```

## Examples

### Iris

```html
<div data-direction="row" data-wrap data-gap="sm">
  <ui-cycle-button .state.states=${this.state.views} .state.value=${'grid'} .state.variant=${'outline'} .state.hoverVariant=${'iris'}></ui-cycle-button>
  <ui-cycle-button .state.states=${this.state.views} .state.value=${'grid'} .state.variant=${'ghost'} .state.hoverVariant=${'iris'}></ui-cycle-button>
</div>
```

```js
static state = {
  views: [
    {
      value: 'grid',
      icon: 'layout-grid',
      label: 'Grid',
      tooltip: 'Show as a grid',
    },
    {
      value: 'list',
      icon: 'list',
      label: 'List',
      tooltip: 'Show as a list',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `states` | array | `[]` | Ordered statuses. Each { value, icon, label, tooltip } required; title, description, subtitle optional. Empty renders nothing and stays inert.<br>`value` string — The status. The button value matches it.<br>`icon` string — The glyph for this status.<br>`label` string — The face words. Empty uses the value.<br>`tooltip` string — The hover text.<br>`title?` string — A heading beside the face.<br>`description?` string — A line under the heading.<br>`subtitle?` string — A smaller line under the description. |
| `value` | string | `` | Current state's value. Unknown values resolve to index 0. el.value reads the shown state's value and writes this key; a write sends no event. |
| `disabled` | boolean | `false` | Non-interactive. |
| `size` | string | `md` | Forwarded to the face ui-button. Empty is md. Any other word is set on the face.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `variant` | string | `ghost` | Forwarded to the face ui-button. Empty is solid on that face. Any other word is set on the face.<br>Values: `'solid'`, `'outline'`, `'ghost'`, `'link'`, `'icon'` |
| `tone` | string | `neutral` | Forwarded to the face ui-button. Empty is neutral. Any other word is set on the face.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `hoverVariant` | string | `'wash'` | Forwarded to the face ui-button. Any other word is wash.<br>Values: `'wash'`, `'iris'`, `'spotlight'` |

## Events

| Name | Data |
| --- | --- |
| `cycle-button:change` | `value: string, index: number` |

## CYCLE vs PICK

A cycle HIDES every state it is not showing. title, description, and subtitle describe ONLY the current state — they are not a chooser. If the caller needs every state visible side by side, that is ui-tabs, not this component. ARIA checkbox is boolean + mixed only, so N named statuses are a button, never a checkbox.

## Keyboard

Click, Enter, and Space advance (Enter and Space through the ui-button). ArrowRight and ArrowDown also advance. ArrowLeft and ArrowUp step backward and wrap. Shift+Enter is not bound — arrows are the reverse. A single-state array is a no-op and emits nothing.

</i0-component-readme>
