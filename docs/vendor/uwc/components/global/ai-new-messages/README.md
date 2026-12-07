<i0-component-readme name="ai-new-messages" tag="ui-ai-new-messages" version="1.2.3">

# ai-new-messages — `ui-ai-new-messages`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-new-messages` |
| **Class** | `UIAiNewMessages` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A chip for turns that arrived while the log was scrolled up. It shows when count is above zero and active is true. A press emits ai-new-messages:click.

## Installation / Usage

### Basic

```html
<ui-ai-new-messages
  .state.count=${this.state.count}
  @ai-new-messages:click=${this.handleJump}></ui-ai-new-messages>
```

```js
// ai-new-messages:click detail.data is count.
// The chip does not clear count. The handler does.
static state = {
  count: 3,
  jumped: false,
};
handleJump(domEvent) {
  this.state.jumped = true;
  this.state.count = 0;
}
```

## Examples

### A custom count

```html
<ui-ai-new-messages
  .state.count=${2}
  .state.text=${'{n} waiting'}></ui-ai-new-messages>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | number | `0` | How many new turns. 0 hides the chip. |
| `text` | string | `'{n} new'` | The label. {n} is replaced with the count. |
| `active` | boolean | `true` | false hides the chip even when count is above zero. |

## Events

| Name | Data |
| --- | --- |
| `ai-new-messages:click` | `count: number` |

</i0-component-readme>
