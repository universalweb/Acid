<i0-component-readme name="accordion" tag="ui-accordion" version="1.1.1">

# accordion — `ui-accordion`

| Field | Value |
| --- | --- |
| **Tag** | `ui-accordion` |
| **Class** | `UIAccordion` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-accordion — ui-collapsible in card chrome: a bordered panel with a padded row. It has the same keys, the same slots (the default body, and heading, start, end and trigger for the row) and the same group. summary is another name for the heading key. A press sends accordion:toggle { open }.

## Installation / Usage

### Basic

```html
  <ui-accordion .state.summary=${'What is UWC?'} .state.group=${'faq'}>
    <p>Body content goes in the default slot.</p>
  </ui-accordion>
```

```js
  import { UIAccordion } from './index.js';
  const card = new UIAccordion({ summary: 'What is UWC?', group: 'faq' });
  card.addEventListener('accordion:toggle', (domEvent) => {
    console.log(domEvent.detail.data.open);
  });
  document.body.append(card);
```

## Examples

### Slotted row

```html
  <ui-accordion .state.group=${'faq'}>
    <ui-icon slot="start" .state.name=${'shield'} .state.size=${'sm'}></ui-icon>
    <span slot="heading">Is my data <em>encrypted</em>?</span>
    <ui-badge slot="end" .state.label=${'Security'} .state.size=${'sm'}></ui-badge>
    <p>Body content goes in the default slot.</p>
  </ui-accordion>
```

```js
  import { UIAccordion } from './index.js';
  const card = new UIAccordion({ group: 'faq' });
  const words = document.createElement('span');
  words.slot = 'heading';
  words.textContent = 'Is my data encrypted?';
  card.append(words, 'Body content.');
  document.body.append(card);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `summary` | string | `''` | The row's words: another name for heading. Writing it writes heading. A node slotted into heading is shown instead. |
| `heading` | string | `''` | The accordion writes it from summary. A page sets summary. A node slotted into heading is shown instead. |

## Slots

| Name | Description |
| --- | --- |
| `(default)` | The body, shown while open. |
| `heading` | The row's words, in place of the summary or heading key. Kept to one line and cut with an ellipsis. |
| `start` | Before the heading, in place of the icon glyph: an avatar, a status dot, a thumbnail. |
| `end` | After the heading and the count badge, before the chevron: a badge, a status, a time. |
| `trigger` | The whole row, chevron included. While it is filled the other row slots and the summary, icon and count keys are not drawn. |

## Events

| Name | Data |
| --- | --- |
| `accordion:toggle` |  |
| `collapsible:group-open` |  |

## Row and group

The class extends UICollapsible and adds only the card: a border, a panel fill, a padded row in the display font and a padded body. The row, its slots and the disclosure are ui-collapsible's, so its notes apply here: row content is for reading, not pressing. Opening a grouped accordion sends collapsible:group-open { group }, the same bus ui-collapsible uses, so a group may mix the two.

## Notes

The row's slot is heading on both components. summary is a state key only: a node with slot="summary" is assigned to no slot and is not shown. REJECTED: a summary slot beside heading (two names for one slot); an accordion container that owns its rows (group already makes separate rows one-open, and each row stays a plain element the page can place).

## Related

- `ui-collapsible`
- `ui-panel`

</i0-component-readme>
