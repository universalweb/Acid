<i0-component-readme name="context-menu" tag="ui-context-menu" version="1.1.8">

# context-menu — `ui-context-menu`

| Field | Value |
| --- | --- |
| **Tag** | `ui-context-menu` |
| **Class** | `UIContextMenu` |
| **Version** | 1.1.8 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A menu that opens at the pointer, on the slotted target.

## Installation / Usage

### Basic

```html
<ui-context-menu
  .state.items=${this.state.actions}
  @menu:select=${this.handleSelect}>
  <span>The row</span>
</ui-context-menu>
```

```js
// menu:select detail.data is value, item, index, href, and path.
static state = {
  picked: '',
  actions: [
    {
      value: 'copy',
      label: 'Copy',
    },
    {
      value: 'paste',
      label: 'Paste',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Examples

### Leave closes

```html
<ui-context-menu
  .state.items=${this.state.actions}
  .state.closeOnLeave=${true}
  @menu:select=${this.handleSelect}
  @menu:close=${this.handleClose}>
  <span>The row</span>
</ui-context-menu>
```

```js
// menu:select detail.data is value, item, index, href, and path.
// menu:close detail.data is empty.
static state = {
  picked: '',
  closed: false,
  actions: [
    {
      value: 'copy',
      label: 'Copy',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
handleClose() {
  this.state.closed = true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Rows: { label, value, description?, icon?, activeIcon?, leadText?, keyboard?, endIcon?, href?, checkable?, checked?, active?, danger?, disabled?, separator?, heading? }. description is a second line. heading: true is a group label. Null is stored as []. clearItems() sets this to []. An empty source closes a non-inline panel. A filter miss keeps the source, so the panel stays open.<br>`label` string — The row words. A heading uses it as the group label.<br>`value` string — The row value.<br>`description?` string — A second line.<br>`icon?` string — A glyph before the label.<br>`activeIcon?` string — The glyph while the row is active.<br>`leadText?` string — Short text before the label, in place of a glyph.<br>`keyboard?` string — A shortcut hint.<br>`endIcon?` string — A glyph at the end of the row.<br>`href?` string — The row is a link.<br>`checkable?` boolean — The row can be checked.<br>`checked?` boolean — The row is checked.<br>`active?` boolean — The row is the active one.<br>`danger?` boolean — The row is a destructive action.<br>`disabled?` boolean — The row does not answer.<br>`separator?` boolean — A rule, not a choice.<br>`heading?` boolean — A group label, not a choice. |
| `checkMode` | string | `'auto'` | auto: a menu with a checkable, checked or active row is a choice menu; checkbox rows show an idle circle, active rows show nothing until picked. A panel whose rows only open submenus reserves nothing. A leaf panel, and a panel that mixes groups and leaves, keeps the column. always: every row shows the idle glyph. active: only the picked row shows a glyph. none: no check glyph at all, including on a checked row. always, active and none win over the group-panel rule. The glyphs are the check column, not the row's own icon.<br>Values: `'auto'`, `'always'`, `'active'`, `'none'` |
| `checkIcon` | string | `''` | Idle glyph for the check column of a choice menu. Given, it shows on every row. |
| `activeCheckIcon` | string | `''` | The picked row's check glyph. Empty is check. Ignored when activeCheckFilled is set and the idle glyph is circle. |
| `activeCheckFilled` | boolean | `false` | A choice menu whose idle check is circle keeps that glyph when picked and fills it. The empty and filled circles cross-fade on the icon swap tokens and the close waits for that swap. The colour is the check column's success colour. Any other idle glyph still uses activeCheckIcon. |
| `checkPosition` | string | `'start'` | start places the check column before the row's own lead icon. end places it after the row's own end icon.<br>Values: `'start'`, `'end'` |
| `label` | string | `''` | Caption beside the button. Empty hides it. In a selection it is the accessible-name prefix, after aria.label. |
| `aria` | object | `{}` | Screen-reader attributes. On a selection button, aria.label replaces only the name prefix and the value stays in the name; label and labelledby stay owned. A plain menu, and the entry and native faces, let aria.label replace the whole name. Expanded, haspopup, controls and invalid stay on the component.<br>`label?` string — The accessible name. On a selection button it replaces only the name prefix. On a plain menu it replaces the whole name. |
| `icon` | string | `''` | An icon name. On a command menu it replaces the trigger words with an icon trigger (data-icon), and text still names the button. A selection with icon set shows that glyph in the trigger, ahead of the value, and does not set data-icon. iconFace uses it only when the picked row has no icon of its own. |
| `iconFace` | boolean | `false` | Single selection only. The trigger is a ui-icon-button (#trigger, part trigger) showing the picked row's icon, or icon when that row has none. size is its size step (xs, sm, md by default, lg), so the button shrinks and grows like every icon button. Hover shows that row's label, or the placeholder. There is no value text or caret. The accessible name is unchanged; aria-expanded and aria-haspopup ride on the button. It is not the popover invoker: a press toggles the panel, and the press that light-dismissed an open panel leaves it closed. Keys are the menu's: Enter, Space and the arrows open. Editable, native and inline ignore it. A command menu ignores it. ui-icon-menu turns it on. |
| `text` | string | `'Menu'` | Button text. An icon trigger hides it. With no slotted words it is the accessible name. In a selection with no caption and no aria.label it is the name prefix. |
| `selection` | string | `'none'` | none is a command menu. single is one value: rows are options, the panel floors to the button, and a pick writes value. multiple toggles values and does not write value. |
| `value` | string | `''` | The selected item value when selection is single. Multiple leaves it alone. |
| `values` | Array<string> | `[]` | Inbound seed for a multiple menu. A parent may re-apply it. Picks do not write it. The same members are ignored. A different array replaces liveValues and does not emit. |
| `liveValues` | Array<string> | `[]` | The multiple set the menu shows. Seeded from values. Picks, clear, and reset write this and emit change. Order is pick order. |
| `path` | Array<string> | `[]` | Inbound seed for a single nested selection. Ancestor values, root first, leaf last. A parent may re-apply it. Picks do not write it. The same members are ignored. A different array replaces livePath and sets value to the leaf, or '' when the path is empty, and does not emit. |
| `livePath` | Array<string> | `[]` | The nested path the menu shows. Seeded from path. A leaf pick, clear, and reset write this. The change payload carries a copy only when the top level has groups. |
| `display` | string | `'comma'` | comma joins multiple labels. chip paints chips and is multiple only. leaf and path are single nested faces. In single mode comma reads as leaf. path joins the labels with ' / '. The accessible name uses that same face text after the prefix.<br>Values: `'comma'`, `'chip'`, `'leaf'`, `'path'` |
| `selectAllText` | string | `'Select all'` | Words on the multiple header checkbox. |
| `selectedItemsText` | string | `'{0} items selected'` | Value text once the picked labels pass maxSelectedLabels. {0} is the number of picked labels. |
| `maxSelectedLabels` | number\|null | `null` | null shows every picked label. A count past this number collapses the value text to selectedItemsText. 0 collapses any non-empty set. It counts item labels. |
| `selectionLimit` | number\|null | `null` | null does not cap. Once the set reaches the number, further unselected rows disable. 0 is a real cap. Picked rows stay operable. |
| `showToggleAll` | boolean | `true` | Multiple draws a header checkbox that selects or clears the visible enabled options. false hides it. Ignored unless selection is multiple. |
| `placeholder` | string | `'Select…'` | Trigger text when a selection has nothing picked. |
| `variant` | string | `''` | '' \| compact (chip) \| text (quiet until hover or open) \| filled.<br>Values: `'compact'`, `'text'`, `'filled'` |
| `size` | string | `''` | '' \| xs \| sm \| lg. Empty keeps the menu hit size.<br>Values: `'xs'`, `'sm'`, `'lg'` |
| `disabled` | boolean | `false` | Disables the trigger. |
| `invalid` | boolean | `false` | Sets aria-invalid and a danger outline on the trigger. |
| `fullwidth` | boolean | `false` | The host fills its container. The face, the control, the non-icon trigger and the entry fill whatever width the host has, so an author width sizes the field the same way. An unsized host stays the content width. An icon trigger keeps the hit box. |
| `sizing` | string | `'adaptive'` | adaptive hugs the current selection. fixed holds the widest label, including the placeholder, with hidden sizers. |
| `feature` | string | `'menu'` | Event prefix. A preset sets its own so the events are not menu:select, menu:change, menu:open, menu:close, menu:focus and menu:blur. |
| `autoOptionFocus` | boolean | `false` | A pointer open leaves the panel unhighlighted. true focuses the selected row, or the first, as the panel opens. A keyboard open focuses a row either way. |
| `selectOnFocus` | boolean | `false` | Arrow, Home, End, Page and type-ahead write the selection while the panel is open. The pick event still waits for Enter or a click. |
| `focusOnHover` | boolean | `true` | Hover moves the roving focus. false leaves that to the keys. |
| `highlightSelected` | boolean | `true` | In selection mode the picked row keeps a tint from --menu-option-selected. false leaves it plain until hover or focus. |
| `filter` | boolean | `false` | Shows ui-search-input at the top of the panel. Rows go through filter(); the keep-test reads filterValue and refreshView rebuilds membership. No second filter engine. |
| `filterValue` | string | `''` | The panel query. A change emits <feature>:filter { value }. |
| `filterPlaceholder` | string | `'Search…'` | Placeholder on the panel search. |
| `filterMatchMode` | string | `'contains'` | contains, startsWith, endsWith or none. none keeps every row. Anything else is contains.<br>Values: `'contains'`, `'startsWith'`, `'endsWith'`, `'none'` |
| `filterFields` | Array<string> | `['label']` | Item keys the query is matched against. Empty falls back to label. |
| `filterLocale` | string | `''` | Passed to toLocaleLowerCase. Empty uses the runtime locale.<br>Values: `''`, `'en'`, `'de'`, `'tr'` |
| `resetFilterOnHide` | boolean | `true` | Clears filterValue when the panel closes. |
| `autoFilterFocus` | boolean | `false` | A pointer open focuses the search. A keyboard open still lands on the row it asked for. |
| `emptyMessage` | string | `'No available options'` | Shown when the list has no options. The empty slot replaces it. |
| `emptyFilterMessage` | string | `'No results found'` | Shown when a query matches nothing. filterUsesEmptyMessage paints emptyMessage there instead. |
| `filterUsesEmptyMessage` | boolean | `false` | A filter miss paints emptyMessage instead of emptyFilterMessage. The combobox preset sets this. |
| `filterMessage` | string | `'{0} results are available'` | Polite live text while a query is set. {0} is the visible option count. |
| `selectionMessage` | string | `'{0} items selected'` | Polite live text for a selection with a value and no query. {0} is 1 in single mode and the set size in multiple mode. |
| `emptySelectionMessage` | string | `'No selected item'` | Polite live text for a selection with no value and no query. |
| `showClear` | boolean | `false` | A clear control in the trigger while a selection value is set. Single writes value '' and emits change. Multiple clears values, emits change, and focuses the trigger. It does not open the panel. On an editable face it is not a tab stop. On the plain face it is. |
| `loading` | boolean | `false` | ui-spinner replaces the caret. Rows still render. loadingIcon names a glyph instead of the spinner. |
| `maxHeight` | string | `'14rem'` | Panel max block size, capped at 60dvh. The property is maxHeight because scrollHeight is an element property. |
| `caretIcon` | string | `''` | ui-icon name for the caret. Empty keeps ui-invert-arrow. |
| `clearIcon` | string\|object | `''` | ui-icon name for the clear control. An object uses its name. Empty is x.<br>`name?` string — The glyph. Empty is x. |
| `clearText` | string | `''` | Accessible name of the clear control. Empty is Clear. |
| `loadingIcon` | string | `''` | ui-icon name that replaces the spinner while loading. Empty keeps ui-spinner. |
| `name` | string | `''` | Form name. A selection publishes validity with or without a name. setFormValue runs only while the name is set and the author has not disabled the control. Disabled, or a cleared name, publishes null. Single publishes the value string, or null when it is empty. Multiple publishes a FormData with one entry per value, or null when the set is empty. That FormData is the restore state. A command menu does not publish. Empty stays out of the form. |
| `required` | boolean | `false` | A required selection with an empty value fails validity with valueMissing, named or not. A required multiple selection fails while the set is empty. The message is Please select an item. The anchor is the face. |
| `formDisabled` | boolean | `false` | Written by the form, not the author. The control is inert when disabled or formDisabled. Clearing formDisabled does not clear disabled. A menu whose isFormControl() is false ignores the callback. |
| `virtual` | object\|null | `null` | { estimatedHeight, overscan } windows the row list through ListVirtualController. estimatedHeight is px and required. overscan defaults inside the controller. Read once, on the first render: set it before the element connects. A later write does not window the list. A window change emits <feature>:load { first, last } with last inclusive.<br>`estimatedHeight` number — The row height in pixels. Required before the element connects.<br>`overscan?` number — How many rows to draw past the window. Empty uses the controller default. |
| `align` | string | `'start'` | start, center, or end. The menu opens from the pointer on this side of the point.<br>Values: `'start'`, `'center'`, `'end'` |
| `matchWidth` | boolean | `false` | Floor the panel's width to the trigger's. The trigger never changes size. |
| `closeOnSelect` | boolean\|null | `null` | null follows the mode: a multiple menu stays open and every other mode closes. true or false is the author's choice. A row's own closeOnSelect true or false wins for that pick. A group row set false keeps a pick inside its list from closing the root. A nested menu that stays open does not dismiss the root. A nested menu copies this value, so null lets that menu resolve its own mode. Ignored when inline is set. |
| `deselectable` | boolean | `false` | A second pick of the current single value clears it and emits change with value ''. Multiple already toggles, so this does not apply there. Default false, so a select stays selected. |
| `showTrigger` | boolean | `false` | False draws no button. The slotted target is the face. True draws the menu button as well. |
| `native` | boolean | `false` | A real select instead of the trigger. It applies only to a single selection that is not editable, not inline, and still shows its trigger. Other modes ignore it. The panel does not open, and open true is written back to false. Options are the items, skipping separators, headings, and rows that open a submenu. An item with value '' is an ordinary option and stays after a pick. With no such item, a disabled lead holds the placeholder and hides once a row matches the value, including 0. A coarse pointer uses the OS picker. A fine pointer keeps the base-select picker. The select's name is the caption, or the trigger words, and nothing when both are empty. It does not include the value. A caption uses aria-labelledby menu_caption. |
| `inline` | boolean | `false` | The panel stays in the page, always visible. No popover, no trigger, and no close on leave, scroll, or pick. The panel is one tab stop. Focus moves onto the selected row, or the first. Arrows, type-ahead and a pick still run. Escape does not dismiss it. An empty source does not close it. A press outside the menu, any button, closes an open flyout submenu. |
| `open` | boolean | `false` | True shows the panel. False hides it. A disabled control forces it false. The popover toggle writes it back. Menubar and nav-section do not use this flag. |
| `submenuIcon` | string | `'chevron-right'` | Glyph on a row whose item has a non-empty items array. Every nested level uses the root menu's glyph. It flips on the inline axis in RTL. |
| `submenuDelay` | number | `150` | Milliseconds a hover waits before it opens a submenu. A popover allows that hover once it is open. An inline menu allows it only after a click or a key. |
| `layout` | string | `'stack'` | Forwarded to ui-menu-pane. stack is a column. columns is the grid.<br>Values: `'stack'`, `'columns'` |
| `columnCount` | number | `0` | Forwarded to ui-menu-pane. With layout columns, the column count. 0 stays a stack. |
| `side` | string | `'bottom'` | The side of the pointer the panel prefers: top, bottom, left, or right.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `offset` | number | `2` | Pixels between the pointer and the panel. |
| `closeOnLeave` | boolean | `false` | True closes the menu when the pointer leaves. False keeps it until a pick, Escape, or a press outside. |
| `leaveScope` | string | `'box'` | Used when closeOnLeave is true. box stays open over the target and the panel. panel closes once the pointer has entered the panel and then leaves it. |
| `closeOnScroll` | boolean | `false` | True closes the menu when the page scrolls. |
| `exclusive` | boolean | `true` | True closes this menu when another context menu opens. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The target. A right-click or a long press on it opens the menu. |
| `trigger` | Trigger content. A slotted ui-invert-arrow turns while the panel is open. |
| `header` | Panel content above the search. |
| `footer` | Panel content below the rows. |
| `empty` | Replaces the empty message when no option is showing. |
| `value` | Replaces the selected label in the trigger. The default is the picked label or the placeholder. |

## Events

| Name | Data |
| --- | --- |
| `context-menu:open` |  |
| `menu:select` | `value: string, item: object, index: number, href: string, path: Array` |
| `menu:change` | `value: string, item: object` |
| `menu:open` |  |
| `menu:close` |  |
| `menu:focus` |  |
| `menu:blur` |  |
| `menu:filter` | `value: string` |
| `menu:load` | `first: number, last: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `openAt(clientX, clientY)` | `Promise` | Open the menu at a viewport point. The promise settles once the manual popover is up and outside presses can close it, or once the menu has gone.<br>`clientX` number — Viewport x of the point.<br>`clientY` number — Viewport y of the point. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--menu-max-height` | `14rem` | Written from maxHeight. A page sets maxHeight. |

## Notes

Extends `ui-menu`: it INHERITS the item schema, `renderItems`, keyboard roving, `handleKey`/`handleClick`/`selectIndex` and the native-Popover dismiss — the ONLY differences from a dropdown are (1) there is no trigger button; the host's slotted content IS the trigger region, and (2) the panel opens at the POINTER, not under an anchor. The face is the default slot, via menuFace(). The panel is UIMenu's panel: filter, the empty state, header and footer slots, the live region, virtual rows, and maxHeight (14rem, capped at 60dvh). popoverMode() returns manual, and position() anchors a 0×0 rect at the cursor. The host listens for contextmenu. The surface is `popover="manual"`. An auto popover opened inside the contextmenu handler is light-dismissed by the right-click's trailing pointer events, so the root owns outside-pointerdown, Escape, and select. Nested submenus are manual popovers, so the owning row's pointerdown does not dismiss them. The closed branch of the toggle still closes them, because a manual root does not take them down. Escape that a nested level already prevented is left alone. closeOnLeave stays false, so the root pointer watch stays armed for hover and leaving does not close the menu.

## TieredMenu

A nested row is a ui-menu, same as ui-menu. submenuMode auto is a flyout at md and an inline accordion below it. Escape closes one level (WAI-ARIA APG), not the whole submenu chain. The closed toggle still takes the submenus down with the manual root. command receives the select event or the keydown. Selection mode ignores nested items. Hierarchical picking is ui-cascade-select. nav-section stays a disclosure of nav-link rows.

</i0-component-readme>
