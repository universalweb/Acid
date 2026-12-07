<i0-component-readme name="collapsible" tag="ui-collapsible" version="1.3.7">

# collapsible — `ui-collapsible`

| Field | Value |
| --- | --- |
| **Tag** | `ui-collapsible` |
| **Class** | `UICollapsible` |
| **Version** | 1.3.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-collapsible — inline disclosure on native <details>/<summary>. The body is the default slot. The row takes its heading, icon and count from state, or nodes slotted into heading, start and end; trigger replaces the whole row. group keeps same-group siblings one-open.

## Installation / Usage

### Basic

```html
  <ui-collapsible .state.heading=${'Details'}>
    <p>Body content goes in the default slot.</p>
  </ui-collapsible>
```

```js
  import { UICollapsible } from './index.js';
  const fold = new UICollapsible({ heading: 'Details' });
  fold.addEventListener('collapsible:toggle', (domEvent) => {
    console.log(domEvent.detail.data.open);
  });
  document.body.append(fold);
```

## Examples

### Slotted row

```html
  <ui-collapsible>
    <ui-avatar slot="start" .state.name=${'Ada Lovelace'} .state.size=${'xs'}></ui-avatar>
    <span slot="heading">Release <strong>4.2</strong> notes</span>
    <ui-badge slot="end" .state.label=${'New'} .state.tone=${'success'} .state.size=${'sm'}></ui-badge>
    <p>Body content goes in the default slot.</p>
  </ui-collapsible>
```

```js
  import { UICollapsible } from './index.js';
  const fold = new UICollapsible();
  const words = document.createElement('span');
  words.slot = 'heading';
  words.textContent = 'Release notes';
  fold.append(words, 'Body content.');
  document.body.append(fold);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | boolean | `false` | Whether the body shows. A press on the row flips it and sends collapsible:toggle. The owner may write it too. |
| `heading` | string | `''` | The row's words. A node slotted into heading is shown instead. |
| `icon` | string | `''` | A ui-icon name drawn before the heading. Empty draws none. A node slotted into start is shown instead. |
| `count` | number | `0` | A badge after the heading. 0 or less hides it; above 99 it reads 99+. The badge is aria-hidden. The summary's aria-description is this count. |
| `disabled` | boolean | `false` | The row dims and cannot be pressed, and toggle() does nothing. The body keeps the state it had. |
| `aria` | object | `{}` | Screen-reader attributes for the summary. aria.label replaces the heading as the name. aria.description replaces the count.<br>`label?` string — The accessible name. It replaces the heading.<br>`description?` string — The accessible description. It replaces the count. |
| `group` | string | `''` | Disclosures with the same group are one-open: opening one closes the others. ui-collapsible and ui-accordion share groups. |
| `data-rail` | string | `''` | Host attribute set by ui-nav-group: full or slim, absent outside a rail. The sheet reads :host([data-rail]) and :host([data-rail='slim']). The body does not lay out nav rows. |

## Slots

| Name | Description |
| --- | --- |
| `(default)` | The body, shown while open. |
| `heading` | The row's words, in place of the heading key: text with emphasis, or a title over a caption. |
| `start` | Before the heading, in place of the icon glyph: an avatar, a status dot, a thumbnail. |
| `end` | After the heading and the count badge, before the chevron: a badge, a status, a time. |
| `trigger` | The whole row, chevron included. While it is filled the heading, start and end slots and the heading, icon and count keys are not drawn. |

## Events

| Name | Data |
| --- | --- |
| `collapsible:toggle` |  |
| `collapsible:group-open` |  |

## The row

The row is the native <summary>: one button that opens and closes the body. Its name is the heading. aria.label replaces that name. The count badge is painted and aria-hidden, and the summary's aria-description is that count. aria.description replaces the description. The row is drawn from state (icon, heading, count, then the chevron) and each piece has a slot. heading and start fall back to their state key when nothing is slotted; end sits beside the count badge. A slotted node is laid out as part of the row and keeps its own size, and the heading takes the room between. trigger replaces all of it. Row content is for reading, not pressing: a link or a button inside the summary is a control inside a button. A press on a slotted button runs that button and leaves the body as it was, but assistive technology still meets one control nested in another. ui-panel has header actions that sit outside its toggle.

## Group and motion

Each instance has its own shadow root, so the native name group cannot span them. Opening a grouped disclosure sends collapsible:group-open { group } on the document bus and the others with that group close. The name attribute is still set, so details in one root also group natively. A press sends collapsible:toggle { open } with the new state. The body's height eases between 0 and auto where interpolate-size is supported, and snaps elsewhere and under reduced motion.

## Notes

Inside a ui-nav-rail the row folds with the rail: its padding, the heading and the chevron follow the rail's fold, and the slim count badge sits on the icon's corner. data-rail on this host is full or slim, set by ui-nav-group, and absent outside a rail. The sheet reads :host([data-rail]) and :host([data-rail='slim']). The body does not lay out nav rows; the group keeps that column. Those rules size the icon glyph, not a node slotted into start. REJECTED: an actions slot in the row (a control inside the summary button); a wrapper around the end slot (an empty wrapper would hold a gap open and need a presence sync, and a bare slot adds nothing when empty); copying slotted words into an aria-label (the summary is already named by its content).

## Related

- `ui-accordion`
- `ui-nav-group`
- `ui-panel`

</i0-component-readme>
