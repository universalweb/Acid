<i0-component-readme name="morph-drawer" tag="ui-morph-drawer" version="2.0.3">

# morph-drawer — `ui-morph-drawer`

| Field | Value |
| --- | --- |
| **Tag** | `ui-morph-drawer` |
| **Class** | `UIMorphDrawer` |
| **Version** | 2.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-16 |

ui-morph-drawer — A button that opens a drawer growing out of itself, a full-height sheet at the end edge that shrinks back into the button on close. It is a trigger and a ui-drawer with the grow entrance, so it takes every drawer option through drawerState. openFrom(anchor) grows it out of any element instead, such as a tile or a menu row.

## Installation / Usage

### Basic

```html
<ui-morph-drawer .state.text=${'Details'} .state.heading=${'Node details'}>
  <p>Public key and address.</p>
</ui-morph-drawer>
```

## Examples

### A trigger

```html
<ui-morph-drawer .state.heading=${'Node details'}>
  <span slot="trigger">Details</span>
  <p>Public key and address.</p>
</ui-morph-drawer>
```

### Drawer options

```html
<ui-morph-drawer .state.text=${'Activity'} .state.heading=${'Activity'} .state.drawerState=${this.state.activityDrawer}>
  <p>The last day of transfers.</p>
</ui-morph-drawer>
```

```js
static state = {
  activityDrawer: { side: 'start', resizable: true },
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `'Open'` | Trigger words. The trigger slot replaces them. The dialog name stays the heading. |
| `heading` | string | `''` | The drawer title, and the dialog name. Empty leaves the dialog unnamed. |
| `open` | boolean | `false` | Read only. Mirrors the drawer from its drawer:open and drawer:close. Writing it does not open the drawer: open(), openFrom(element) and the trigger do. |
| `aria` | object | `{}` | Screen-reader attributes, forwarded to the drawer. The dialog name is the painted heading. An empty heading leaves it unnamed. aria.label overrides it. The close button stays Close. |
| `anchor` | Element | `null` | An element outside the drawer that it grows out of and shrinks back into, held by reference. openFrom(element) writes it. It gets no listener. While one is set the trigger is hidden (see Anchored). |
| `opener` | Element | `null` | A button handed over to be the trigger, held by reference and forwarded to the drawer, which listens to it. While one is set the trigger is hidden. |
| `drawerState` | object | `{}` | Every other ui-drawer option (side, size, resizable, variant, entrance, dragToClose…), merged over the defaults: variant plain, side end, headAlign start, entrance grow. heading, aria and opener come from this component's own keys. |

## Slots

| Name | Description |
| --- | --- |
| `trigger` | Replaces the trigger words. |
| `default` | Drawer body. |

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
| `open()` |  | Open the drawer. It grows out of the element it last grew from, or slides in from its edge before it has grown from any. |
| `close()` |  | Close the drawer. It shrinks back into the element it grew out of. |
| `toggle()` |  | Close the drawer when it is open, else open it. |
| `openFrom(element)` | `boolean` | Open the drawer growing out of an element outside it, such as a tile or a menu row. The trigger hides while that element is the anchor. True when this call opened it; false when it was already open.<br>`element` Element — The element to grow from. It becomes the anchor. |
| `dismiss(reason?)` |  | The reader closed the drawer from its chrome: Escape, the scrim, a press outside, or the close button. This calls close.<br>`reason?` string — Why it closes. escape is refused while dismissable is false, and the call then returns false. |

## The drawer

This component is a trigger and a ui-drawer, and every drawer behaviour is the drawer's own: the grow entrance, drag to close, the scrim, Escape, the focus trap, sides, size and resize. Its methods are the drawer's names: `open()`, `close()`, `toggle()`, `openFrom(element)` and `dismiss(reason?)`, which return what the drawer's do. The drawer's events leave this host as they are.

The look is the drawer's plain variant at the end side: a sheet flush to the wall along its whole height, 26rem across, with the mono face on the small text and a start-aligned title. As it grows, the head and then the body rise in over the morph.

## Anchored

`openFrom(anchor)` grows the drawer out of any element, so one drawer serves every place that asks for it: a tile, a menu row, a toolbar button. It returns true when that call opened the drawer and false when it was already open. The drawer still lands at the edge; only the box it grows from and shrinks into changes. While an anchor is set the trigger is hidden, so a host that only opens it by script shows nothing in its own place. A close shrinks the drawer into the last box the anchor drew, so a row of a launcher that closed on the press still gives the drawer a place to return to. The anchor gets no listener: a launcher that calls openFrom itself never opens the drawer twice. `opener` is the key for a button handed over to be the trigger.

## Focus

The drawer is modal: its scrim dims the page. As it opens a FocusTrap moves focus to its first control and keeps Tab inside it. The drawer is shown as openFrom returns, so a host that opens it on a form can move focus to its first field right after, and the trap leaves it there. Every close (the close button, the scrim, Escape) lets the trap go and hands focus back, without scrolling, to what had it before the drawer opened, or to the element it grew out of when that was nothing.

</i0-component-readme>
