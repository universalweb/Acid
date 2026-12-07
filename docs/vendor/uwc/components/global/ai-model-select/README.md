<i0-component-readme name="ai-model-select" tag="ui-ai-model-select" version="1.0.4">

# ai-model-select — `ui-ai-model-select`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-model-select` |
| **Class** | `UIAiModelSelect` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

The model and agent picker: a menu under a Model caption. It is a preset of ui-menu in selection mode, with its own ai-model-select:change event.

## Installation / Usage

### Basic

```html
  <ui-ai-model-select .state.value=${'local'} .state.items=${[
    { value: 'local', label: 'Local' },
    { value: 'cloud', label: 'Cloud' },
  ]} @ai-model-select:change=${this.onModel}></ui-ai-model-select>
```

```js
  import { UIAiModelSelect } from './index.js';
  const host = new UIAiModelSelect({ items: [{ value: 'local', label: 'Local' }], value: 'local' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `selection` | string | `'single'` | none is a command menu. single is one value: a pick writes value. multiple toggles values and does not write value. The preset starts at single. Any other word is none.<br>Values: `'none'`, `'single'`, `'multiple'` |
| `label` | string | `'Model'` | The caption beside the trigger. ai-prompt passes Agent for its agent picker. Empty leaves the caption out. |
| `placeholder` | string | `''` | Trigger text when nothing is picked. Empty leaves that text blank. |
| `feature` | string | `'ai-model-select'` | Event prefix. The change event is ai-model-select:change. |

## Events

| Name | Data |
| --- | --- |
| `ai-model-select:change` | `value: string, item: object` |

## On the dropdown select core

It was the first single-choice dropdown on ui-menu; the core grew out of it, so it is now a preset: caption Model, feature ai-model-select. The preset has no sheet: the dropdown sizers size the trigger, and a min or max on ui-menu does not. The trigger no longer widens when it opens (ui-menu matchWidth now floors the panel to the trigger instead of growing the trigger), and a pick shows its check before the menu closes.

</i0-component-readme>
