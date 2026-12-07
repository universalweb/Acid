<i0-component-readme name="comment-composer" tag="ui-comment-composer" version="1.1.0">

# comment-composer — `ui-comment-composer`

| Field | Value |
| --- | --- |
| **Tag** | `ui-comment-composer` |
| **Class** | `UICommentComposer` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-comment-composer — the box a comment is written in: a field that grows with its words, a send button, and Cancel for a reply. ui-comment-section sets one above its thread and ui-comment opens one under the comment being answered.

## Installation / Usage

### Composer

```html
  <ui-comment-composer .state.value=${this.state.draft} .state.name=${'Ada Lovelace'} .state.avatar=${'/images/robot-frien.jpg'}
    @comment-composer:input=${this.handleInput} @comment-composer:submit=${this.handleSubmit}></ui-comment-composer>
```

```js
  import { UICommentComposer } from './index.js';
  const composer = new UICommentComposer({ placeholder: 'Reply to Grace', submitText: 'Reply', showCancel: true });
  composer.addEventListener('comment-composer:submit', (domEvent) => {
    console.log(domEvent.detail.data.value);
    composer.state.value = '';
  });
  document.body.append(composer);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The draft. Typing writes it and sends comment-composer:input. The owner empties it once the comment is kept. el.value reads and writes it; a write from code sends no event. |
| `placeholder` | string | `'Write a comment'` | The hint in the empty field. It also names the field for a screen reader. |
| `submitText` | string | `'Comment'` | The words on the send button. |
| `showCancel` | boolean | `false` | True adds Cancel before the send button, for the box under a comment being answered. |
| `name` | string | `''` | The writer. A name or an avatar draws their face before the field. With neither there is no face. |
| `avatar` | string | `''` | The writer's picture. Empty shows initials from name. |
| `autoFocus` | boolean | `false` | True puts the caret in the field each time the box is shown, as a reply box wants. |
| `disabled` | boolean | `false` | True stops the field and the send button, while a comment is on its way. |

## Events

| Name | Data |
| --- | --- |
| `comment-composer:input` |  |
| `comment-composer:submit` |  |
| `comment-composer:cancel` |  |

## The box

A ui-textarea one line tall that grows with its words, and a send button that stays off until there is something but spaces to send. The row wraps: in a narrow place the buttons drop under the field, and the face stays beside it. The box takes the width it is given.

## Sending

The send button, or Control or Command with Enter, sends comment-composer:submit with { value }: the draft with the space around it removed. Enter alone is a new line. The box changes nothing after it asks: the owner empties value once the comment is kept, so a comment that could not be saved is still there to send again. comment-composer:input carries { value } as it is typed.

## Cancel

With showCancel, Cancel sends comment-composer:cancel. Escape does the same only while the field is empty, so a draft is not lost to one key. The owner closes the box.

## Notes

REJECTED: ui-ai-prompt (a chat prompt: streaming, stop, models and a toolbar, none of which a comment has); a field and a button written into ui-comment-section and again into ui-comment (one box, used by both); a form element (Enter in a form submits, and a comment's Enter is a new line).

## Related

- `ui-comment-section`
- `ui-comment`
- `ui-textarea`
- `ui-avatar`

</i0-component-readme>
