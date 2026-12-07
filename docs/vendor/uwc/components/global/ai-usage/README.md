<i0-component-readme name="ai-usage" tag="ui-ai-usage" version="1.2.3">

# ai-usage — `ui-ai-usage`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-usage` |
| **Class** | `UIAiUsage` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A token and cost meter. A count of 0 hides that statistic. limit is the context window. 0 hides the used line and the fill.

## Installation / Usage

### Basic

```html
<ui-ai-usage
  .state.promptTokens=${1200}
  .state.completionTokens=${340}
  .state.totalTokens=${1540}
  .state.limit=${8000}
  .state.fillAria=${this.state.fillName}></ui-ai-usage>
```

```js
static state = {
  fillName: {
    label: 'Context used',
  },
};
```

## Examples

### A cost

```html
<ui-ai-usage
  .state.cost=${0.012}
  .state.currency=${'USD'}></ui-ai-usage>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | string | `'Usage'` | The heading. Empty hides it. The whole meter hides when every count is empty. |
| `promptTokens` | number | `0` | Prompt tokens. 0 hides that statistic. |
| `completionTokens` | number | `0` | Completion tokens. 0 hides that statistic. |
| `totalTokens` | number | `0` | Total tokens. 0 falls back to prompt plus completion. 0 hides that statistic. |
| `cost` | number | `null` | Estimated cost. null, and any value that is not a finite number, hides it. |
| `currency` | string | `'USD'` | The cost currency, an ISO code. Empty is USD.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |
| `limit` | number | `0` | Context window in tokens. 0 hides the used/limit line and the fill bar. A positive limit shows used / limit and a ui-progress-bar. used is totalTokens, or prompt plus completion when total is 0. |
| `fillAria` | object | `{ label: 'Context used' }` | Screen-reader name of the fill, forwarded to ui-progress-bar as aria. label overrides the bar's computed name. The bar paints no caption.<br>`label?` string — The fill name. It overrides Context used. |

</i0-component-readme>
