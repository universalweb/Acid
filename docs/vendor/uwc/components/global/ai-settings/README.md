<i0-component-readme name="ai-settings" tag="ui-ai-settings" version="1.1.0">

# ai-settings — `ui-ai-settings`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-settings` |
| **Class** | `UIAiSettings` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-09-07 |

Generation settings in a disclosure: temperature, max tokens, and a system prompt. A committed edit emits ai-settings:change. An empty or out-of-range token count keeps the last one.

## Installation / Usage

### Basic

```html
<ui-ai-settings
  .state.temperature=${this.state.heat}
  .state.maxTokens=${this.state.cap}
  .state.systemPrompt=${this.state.prompt}
  @ai-settings:change=${this.handleChange}></ui-ai-settings>
```

```js
// ai-settings:change detail.data is temperature, maxTokens, systemPrompt.
static state = {
  heat: 0.7,
  cap: 2048,
  prompt: '',
};
handleChange(domEvent) {
  const data = domEvent.detail.data;
  this.state.heat = data.temperature;
  this.state.cap = data.maxTokens;
  this.state.prompt = data.systemPrompt;
}
```

## Examples

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<ui-ai-settings .state.expanded=${this.state.expanded}></ui-ai-settings>
```

```js
// The disclosure writes its own expanded and does not emit it.
static state = {
  expanded: false,
};
handleOpen(domEvent) {
  this.state.expanded = true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `'Settings'` | The summary label. |
| `expanded` | boolean | `false` | Opens the disclosure. The summary writes it. No event carries it. |
| `temperature` | number | `0.7` | The slider value, from 0 to 2. A move emits ai-settings:change. |
| `maxTokens` | number | `2048` | The token cap. A value below 1 is ignored. |
| `systemPrompt` | string | `''` | The prompt. A committed edit emits ai-settings:change. |
| `disabled` | boolean | `false` | Disables the three fields. |

## Events

| Name | Data |
| --- | --- |
| `ai-settings:change` | `temperature: number, maxTokens: number, systemPrompt: string` |

</i0-component-readme>
