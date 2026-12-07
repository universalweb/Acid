<i0-component-readme name="ai-session-list" tag="ui-ai-session-list" version="1.1.1">

# ai-session-list — `ui-ai-session-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-session-list` |
| **Class** | `UIAiSessionList` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Session list for a chat sidebar with date grouping, search, pin, in-place edit, and remove. Each session is a ui-item row that leads with the session's icon (message-square when it names none). A pinned session marks its top inline-end corner with a small pin in every state, and every row's actions stop short of that corner. The pin action shows a pin on a pinned row and a crossed-out pin on any other. Edit opens an editor in the row: an icon picker (ui-menu) beside the name field (ui-inplace with Save and Cancel). Save, Enter, or focus leaving the editor commits the name and the icon together as ai-session-list:edit; Cancel or Escape drops both, and an empty name keeps the old one. While editing, the row is not a button and its actions hide. The host owns items: UIAiSessionList.nextItems(items, event) returns the next array for a pin (toggle), edit, or remove event, with a new row object so a .state.items binding repaints. Rows pad by the spacing standard's row role; regions sit md apart, a date heading xs above its rows, rows 2xs apart.

## Installation / Usage

### Basic

```html
<ui-ai-session-list
  .state.items=${this.state.items}
  @ai-session-list:pin=${this.handlePin}
  @ai-session-list:edit=${this.handleEdit}
  @ai-session-list:remove=${this.handleRemove}></ui-ai-session-list>
```

```js
// ai-session-list:pin detail.data is id, item.
// ai-session-list:edit detail.data is id, label, icon, item.
// ai-session-list:remove detail.data is id, item.
// UIAiSessionList.nextItems is the list's own method. The app owns items.
static state = {
  items: [
    {
      id: 's1',
      label: 'Ship the row',
      updatedAt: '2026-10-13T12:00:00Z',
    },
  ],
};
handlePin(domEvent) {
  this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
}
handleEdit(domEvent) {
  this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
}
handleRemove(domEvent) {
  this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | { id, label, icon?, updatedAt, pinned?, unread? }. icon is an icon name. SESSION_ICONS (exported) is the set the editor offers.<br>`id` string — The session id. A press, a pin, an edit, and a remove all report it.<br>`label?` string — The session name. The search matches it.<br>`icon?` string — An icon name. Empty uses message-square.<br>`updatedAt?` string\|number — When the session changed. It picks Today, Yesterday, the week, or older.<br>`pinned?` boolean — The row wears a pin and says Pinned.<br>`unread?` boolean — The row shows an unread dot. |
| `query` | string | `''` | Search filter over labels. Typing in the list's own field writes it. |
| `search` | boolean | `true` | The list's own search field. false leaves it out of the DOM, for a host whose search sits elsewhere; that host may still drive query. |
| `activeIndex` | string | `''` | Selected item id. A press writes it. Empty selects nothing. |
| `now` | number | `0` | Clock override in ms. 0 uses Date.now(). |

## Events

| Name | Data |
| --- | --- |
| `ai-session-list:select` | `id: string, item: object` |
| `ai-session-list:pin` | `id: string, item: object` |
| `ai-session-list:edit` | `id: string, label: string, icon: string, item: object` |
| `ai-session-list:remove` | `id: string, item: object` |

## Session row

Sessions are that same `ui-item` row: size `sm` padded by the row-role tokens, `current` when selected, the session's own icon as the lead (`icon`, default message-square), a title and a description, actions in the actions slot, and a small corner pin when pinned. Edit swaps the title for a `ui-inplace` holding a `ui-menu` icon picker and the name field; the row is not `interactive` while editing, and Save emits one `ai-session-list:edit { id, label, icon }`. Hosts write back with `UIAiSessionList.nextItems(items, event)`. The row re-emits `ai-session-item:select` and does not stop `item:select`. A section head is an overline in the default text tone plus a decorative `ui-divider`, not a labelled separator.

</i0-component-readme>
