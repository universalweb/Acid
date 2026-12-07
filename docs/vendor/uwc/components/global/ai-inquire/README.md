<i0-component-readme name="ai-inquire" tag="ui-ai-inquire" version="2.1.2">

# ai-inquire — `ui-ai-inquire`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-inquire` |
| **Class** | `UIAiInquire` |
| **Version** | 2.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A series of questions on ui-questionnaire. Each question is a step with its own tab. Its question tabs are pills on a frosted bar at the top and its actions sit on a frosted bar at the foot, and long content scrolls under both. allowOther is on, so every question has an Other row and a text field. Next stores the selected option, or the typed text, and moves on. Finish lists the choices. Edit returns to the questions. The last step emits ai-inquire:answer { answers, value }.

## Installation / Usage

### Basic

```html
<ui-ai-inquire
  .state.questions=${this.state.questions}
  @ai-inquire:answer=${this.handleAnswers}></ui-ai-inquire>
```

```js
// ai-inquire:answer detail.data is answers, value.
static state = {
  questions: [
    {
      id: 'ship',
      label: 'Ship the row?',
      items: [
        {
          value: 'yes',
          label: 'Yes',
        },
        {
          value: 'no',
          label: 'No',
        },
      ],
    },
  ],
  answer: '',
};
handleAnswers(domEvent) {
  const value = domEvent.detail.data.value;
  this.state.answer = Array.isArray(value) ? value.join(', ') : String(value);
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `kind` | string | `'step'` | step is a tab per question, the default. single is one radio pick. multi is several checkbox picks. steps and any other word are single.<br>Values: `'single'`, `'multi'`, `'step'` |
| `questions` | array | `[]` | Steps. Each is { id, label, items: [{ value, label }] }. Empty with question set becomes one step.<br>`label?` string — The step's words. Empty uses Question and the place.<br>`description?` string — The line under the step's words. Empty uses the questionnaire's description.<br>`items?` array — The choices. Each is { value, label, other? }. other marks the Other row.<br>`allowOther?` boolean — This step adds an Other row even when the questionnaire does not. |
| `question` | string | `''` | A single question when questions is empty. items are its choices. mode text asks for a typed answer. |
| `mode` | string | `'choice'` | choice uses items. text asks for a typed answer. Empty and any other word are choice.<br>Values: `'choice'`, `'text'` |
| `items` | array | `[]` | Choices for the single question form. Each is { value, label }.<br>`value?` string — The choice's value. A string item is the value and the label.<br>`label?` string — The words. Empty uses the value. A string item is the label. |
| `placeholder` | string | `'Enter a specific answer'` | The text field shown when Other is picked, or when mode is text. |
| `allowOther` | boolean | `true` | Adds an Other row. Picking it reveals the text field. |
| `showAnswers` | boolean | `true` | The last step lists the choices. |
| `allowEdit` | boolean | `true` | Edit on the last step returns to the questions. |
| `glassBars` | boolean | `true` | The question tabs as pills on a frosted bar at the top and the actions on a frosted bar at the foot. Long content scrolls under both once it is taller than --questionnaire-max-block-size. |

## Events

| Name | Data |
| --- | --- |
| `ai-inquire:answer` | `answers: array, value: string|array` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--questionnaire-max-block-size` | `min(28rem, 70dvh)` | How tall the body grows before the content scrolls under the two frosted bars. |

## Notes

ui-ai-inquire extends ui-questionnaire in step mode with allowOther, showAnswers, and allowEdit on. Pass questions: [{ id, label, items: [{ value, label }] }]. A single legacy question still works: question plus items, or mode text with no items, becomes one step. Every question gains an Other row. Picking it reveals the text field. Next stores the selected option, or the trimmed text, and advances. Finish lists the choices. Edit returns to the questions. Finish again emits ai-inquire:answer again. One question puts that answer in value. Several questions put the array in value and in answers.

## Related

- `ui-questionnaire`

</i0-component-readme>
