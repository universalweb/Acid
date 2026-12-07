<i0-component-readme name="page-slide" tag="ui-page-slide" version="3.2.3">

# page-slide — `ui-page-slide`

| Field | Value |
| --- | --- |
| **Tag** | `ui-page-slide` |
| **Class** | `UIPageSlide` |
| **Version** | 3.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A full page that slides in over the current one and locks the page behind it. It is the page preset of ui-drawer: variant page with blockScroll on. The slot is the document. Every page option is the drawer's: the entrances (edge, diagonal, swing, tilt, iris, rise), size and the rail it leaves, the close tab, the page grab, resize, and the floor plan. rise comes up from the bottom, covers the screen, the tab sits inside it, and its content follows it up. floorPlan opens the page with no fill, rail or tab: a compact glass bar and the content over the dimmed, blurred page. A press on the open floor closes a dismissable page.

## Installation / Usage

### Edge

```html
<ui-page-slide .state.heading=${'Design'} .state.side=${'end'}>
  <h1>Design</h1>
</ui-page-slide>
```

```js
import { UIPageSlide } from './index.js';
const host = new UIPageSlide({ heading: 'Design', side: 'end' });
document.body.append(host);
host.open();
```

## Examples

### Diagonal

```html
<ui-page-slide .state.entrance=${'diagonal'} .state.from=${'top-end'} .state.angle=${45} .state.heading=${'Design'}>
  <h1>Design</h1>
</ui-page-slide>
```

```js
import { UIPageSlide } from './index.js';
const host = new UIPageSlide({
  entrance: 'diagonal',
  from: 'top-end',
  angle: 45,
  heading: 'Design',
});
document.body.append(host);
host.open();
```

### Swing

```html
<ui-page-slide .state.entrance=${'swing'} .state.from=${'top-end'} .state.angle=${45} .state.heading=${'Design'}>
  <h1>Design</h1>
</ui-page-slide>
```

```js
import { UIPageSlide } from './index.js';
const host = new UIPageSlide({
  entrance: 'swing',
  from: 'top-end',
  angle: 45,
  heading: 'Design',
});
document.body.append(host);
host.open();
```

### Center

```html
<ui-page-slide .state.heading=${'Design'} .state.centerContent=${true}>
  <h1>Design</h1>
</ui-page-slide>
```

```js
import { UIPageSlide } from './index.js';
const host = new UIPageSlide({ heading: 'Design', centerContent: true });
document.body.append(host);
host.open();
```

### Floor plan

```html
<ui-page-slide .state.floorPlan=${true} .state.heading=${'Share'}>
  <ui-panel .state.heading=${'Who can see this board'}>…</ui-panel>
</ui-page-slide>
<!-- No fill, rail or tab: a glass bar and one component over the dimmed, blurred page. A press on the open floor closes it. -->
```

```js
import { UIPageSlide } from './index.js';
const host = new UIPageSlide({ floorPlan: true, heading: 'Share' });
document.body.append(host);
host.open();
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | string | `'page'` | Always page. Any other variant written to it reverts to page.<br>Values: `'page'` |
| `blockScroll` | boolean | `true` | Lock the page behind the slide while it is open. On here; ui-drawer leaves it off. |

## Slots

| Name | Description |
| --- | --- |
| `(default)` | The page. It scrolls inside the panel. Pad it yourself; the sheet adds none. The slot is the page, so a ui-section in it is a page band with the gutter and the measure, wherever the slide sits. A floor plan pins the section inside, so the body is the content column at the page's measure and the content brings its own fill. |
| `footer` | Optional footer. It is not given a bar of its own. |

## Events

| Name | Data |
| --- | --- |
| `drawer:open` | `open: boolean` |
| `drawer:close` | `open: boolean` |
| `drawer:after-close` | `open: boolean` |
| `drawer:resize` | `size: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `open()` |  | Open the page slide and emit drawer:open. It shows the page before it returns, so the caller can move focus inside. An open page stays as it is. |
| `close(reason?)` |  | Close the page slide and emit drawer:close. A closed page stays as it is.<br>`reason?` string — Why it closes. escape is refused while dismissable is false, and the call then returns false. |
| `toggle()` |  | Close the page slide when it is open, else open it. |
| `openFrom(element)` | `boolean` | Open the page slide growing out of an element's box, whatever its entrance. True when this call opened it; false when it was already open.<br>`element` Element — The element to grow from. The close shrinks back into the last box it drew. |
| `dismiss(reason?)` |  | The reader closed the page slide from its chrome: Escape, the scrim, a press outside, or the close tab. This calls close.<br>`reason?` string — Why it closes. escape is refused while dismissable is false, and the call then returns false. |

## Preset

UIPageSlide extends UIDrawer and keeps two defaults: `variant` page, which it holds (any other variant written to it reverts), and `blockScroll` on. Everything else is ui-drawer's, and a ui-drawer with variant page does the same: the entrances (`entrance`, `from`, `angle`), `size` and the rail it leaves, the close tab (`closePlacement`, `closeAlign`), `grabPage`, `centerContent`, `resizable`, the floor plan, and drag-to-close along the entrance's path. See ui-drawer's Page, Floor plan, Entrances, and Size and resize sections. Its CSS variables are the drawer's page set, `--drawer-page`, `--drawer-page-rail`, `--drawer-page-tab`, `--drawer-page-room` and `--drawer-page-close`, with `--drawer-size` for the run, and a floor plan also reads `--section-measure` and `--section-gutter`.

`rise` comes up from the bottom, covers the screen, the tab sits inside it, and its content follows it up. `floorPlan` opens the page as an open floor plan: no fill, rail or tab, a glass bar and one component over the blurred backdrop. The panel takes no hits, so a press on the open floor reaches the backdrop.

## Related

- `ui-drawer`
- `ui-close-button`
- `ui-backdrop`

</i0-component-readme>
