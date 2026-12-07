<i0-component-readme name="nav-rail" tag="ui-nav-rail" version="1.4.7">

# nav-rail — `ui-nav-rail`

| Field | Value |
| --- | --- |
| **Tag** | `ui-nav-rail` |
| **Class** | `UINavRail` |
| **Version** | 1.4.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Vertical navigation rail. Groups of collapsible link lists (ui-nav-group → ui-collapsible + ui-nav-link). The list scrolls inside ui-scroll-area, and slim draws no scrollbar. The active link's fill is one glide pill that slides from the last active link to the next on the stretch clocks, leaves while that link sits in a closed group, and lands on it again as the list resizes. The hover is a second glide pill on the fast pace that glides to the link under the pointer, else the link the keys reached, at any depth of the groups (HoverPill); the links paint no hover of their own. There is no ui-panel-menu tag.

## Installation / Usage

### Basic

```html
<ui-nav-rail
  .state.heading=${this.state.heading}
  .state.groups=${this.state.groups}
  @nav-rail:select=${this.handleSelect}
  @nav-rail:toggle=${this.handleToggle}></ui-nav-rail>
```

```js
// nav-rail:select detail.data is id, href, item.
// nav-rail:toggle detail.data is id, open.
static state = {
  heading: 'Library',
  picked: '',
  groupOpen: false,
  groups: [
    {
      id: 'layout',
      label: 'Layout',
      open: true,
      items: [
        {
          linkId: 'surface',
          label: 'Surface',
          href: '/surface',
        },
        {
          linkId: 'stack',
          label: 'Stack',
          href: '/stack',
        },
      ],
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}
handleToggle(domEvent) {
  this.state.groupOpen = domEvent.detail.data.open;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | array | `[]` | Accordion groups. Nested groups expand via collapsible:group-open.<br>`id?` string — The group id.<br>`label?` string — The heading.<br>`icon?` string — A glyph on the heading.<br>`open?` boolean — Expanded.<br>`count?` number — A badge on the heading. 0 draws none.<br>`items?` array — Child rows. A row with items is a nested group. Any other row is a link.<br>`collapsible?` boolean — False draws the label as an overline and shows every row. |
| `items` | array | `[]` | Top-level links above the groups, in a group item's shape: { linkId, label, href, icon, active, count }.<br>`linkId?` string — The row id.<br>`label` string — The row label.<br>`href?` string — The address.<br>`icon?` string — A glyph.<br>`active?` boolean — The current page.<br>`count?` number — A badge. 0 draws none. |
| `showSearch` | boolean | `true` | Search field chrome. Optional chrome. |
| `showBrand` | boolean | `true` | Brand/heading chrome. Optional chrome. |
| `guides` | boolean | `false` | Draws a guide down each open group, under its icon, coloured per level. The rail passes it to every group, and a group hands it down its levels. A slim rail folds the guides away. |
| `density` | string | `'full'` | full or slim. Slim is the icon rail. The change folds instead of snapping (see Density fold). Empty is full. Any other word is full. Reflects as data-density. Each top-level link and each group receives it as rail, and a density change re-merges both lists.<br>Values: `'full'`, `'slim'` |
| `heading` | string | `''` | The brand words. Empty, or showBrand false, leaves them out. A slotted brand stands in for them. |
| `caption` | string | `''` | The line under the brand words. Empty leaves it out. It stays when a slotted brand replaces the heading. |
| `query` | string | `''` | The search field's text. Typing writes it, and the rail emits nav-rail:search with that text. It does not filter the links. |
| `searchPlaceholder` | string | `'filter…'` | Placeholder of the search field. |
| `showDensityToggle` | boolean | `true` | The control that folds the rail between full and slim. false leaves it out. |
| `showProfile` | boolean | `false` | The profile button in the foot. false leaves it out. |
| `profileName` | string | `''` | The name on the profile button, and its accessible name when aria.label is empty. Empty says Profile. |
| `profileCaption` | string | `''` | The line under the profile name. Empty leaves it out. profileVariant avatar hides it with the name. |
| `profileSrc` | string | `''` | The profile photo. Empty shows the initials of profileName. |
| `profileVariant` | string | `'row'` | row lays the photo beside the name. stack wraps the name under the photo. avatar hides the name and the caption. Empty is row. Any other word is set on the foot and lays out as the row.<br>Values: `'row'`, `'stack'`, `'avatar'` |
| `showSettings` | boolean | `true` | The settings button in the foot. false leaves it out. The foot hides when the profile and the settings are both off. |
| `aria` | object | `{}` | Screen-reader attributes on the profile button. The name is profileName, or Profile. aria.label overrides it. The heading, the density toggle and Settings stay separate.<br>`label?` string — The profile button name. Empty keeps profileName, then Profile. |

## Slots

| Name | Description |
| --- | --- |
| `brand` | A logo drawn in place of the heading text. The caption stays under it, and the slim rail folds it away with the heading. |

## Events

| Name | Data |
| --- | --- |
| `nav-rail:select` | `id: string, href: string, item: object` |
| `nav-rail:toggle` | `id: string, open: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--density-hit` | `var(--hit-minimum)` | Face of the density toggle. |
| `--nav-rail-padding-block-start` | `1.25rem` | Room above the rail's inner frame. A layout that places the rail's head itself sets it to 0. Falls back to 1.25rem. |

## Grouped navigation

There is no `ui-panel-menu` tag. Nested groups use `ui-nav-rail` + `ui-nav-group` (accordion nested groups; exclusive expand via `collapsible:group-open`).

Do not use `ui-nav-section` for this — that is the horizontal hover mega-nav.

- `ui-nav-rail`
- `ui-nav-group`
- not on the row — rows are href-centric `ui-nav-link`

Policy gaps (do not mint a tag to close them):

1. **Row kind.** `ui-nav-link` is href-centric. `ui-menu-item` is the command/kbd/danger row. Items that fire a command rather than navigate still belong on `ui-menu-item` (inside a menu), not a new nav row.
2. **Chrome.** `ui-nav-rail` has search, brand, and density. A bar of links does not. Leave those keys off (`showSearch: false`, `showBrand: false`) when the rail should not show that chrome.

## Top-level links

`items` puts links straight in the rail, above every group, with no category header. Each entry has a group item's shape (`linkId`, `label`, `href`, `icon`, `active`, `count`) and renders as a `ui-nav-link`, so selecting one fires `nav-rail:select` like a grouped link.

Use `items` alone for a flat app menu, or with `groups` for primary links above the categories. In the slim rail a top-level link shows only its icon and navigates on click; it has no flyout. The links block is left out while `items` is empty.

## Brand logo

Put an image in the `brand` slot to show a logo instead of the heading text. Keep `heading` set: it still turns the brand row on, and the slot only replaces how it is drawn. Give the image its own `alt`, since the heading text is left out and is not read out. The `caption` stays under the logo.

```html
<ui-nav-rail .state.heading=${'Acme'} .state.caption=${'Console'} .state.items=${items}>
  <img slot="brand" src="/images/logo.svg" alt="Acme" height="40">
</ui-nav-rail>
```

The logo is start-aligned and keeps its aspect ratio; size it with its own `block-size`. The slim rail folds it away sideways, with the heading. Inside `ui-sidebar`, put the image on the sidebar: it forwards the slot to its rail.

## Density toggle and Settings

Both are `ui-icon-button`, named by their tooltip. `--density-hit` sets the toggle's face and `::part(density)` reaches its button. Settings is 2rem at every width. The profile is the rail's own button: it is a pressable surface, not an icon action.

## List scroll

The groups and the top-level links scroll inside a ui-scroll-area. Its adaptive edge fades show there is more. Slim sets the area's scrollbar to none, so no bar sits over the icons. Full keeps the thin bar.

## Guides

`guides` draws a line down each open group, centred under that group's icon, in a colour of its own for each level. The level that holds the active link lights up. A slim rail folds the room and the line away with the density fold.

## Density fold

Full to slim and back is one motion, not a snap. The rail's inner frame eases the registered `--nav-fold` from 0 to 1 on `--nav-fold-duration` (`--duration-slow`) and `--nav-fold-ease` (`--ease-out`), and derives `--nav-icon-size` from it, so the icons grow from 1rem to `--nav-icon-size-slim` (1.5rem). Tune those tokens on the host; a transition a page sets on the host does not touch the fold. The rail does not set its own width: its container narrows it, as `ui-sidebar` does with `--sidebar-rail-slim`. In a box that stays wide, slim icons sit in a hit-target column at the start. Links and group triggers blend their padding and height by the fold and slide their icon to the centre of the slim row. Their words stay in flow and fade out fast, then fade back in after `--nav-fold-fade`, so the text keeps naming the icon-only rows. The brand and profile words fold sideways and fade; the search row folds shut (the core `[data-collapse]` disclosure) and turns inert; an open group body folds shut and leaves the tab order. The density toggle rides the row's end until the slim row is narrower than it, then stays centred. A foot with a profile stacks avatar over settings once the fold ends; a lone settings button slides to the centre. `ui-sidebar` animates its width on the same timing. Reduced motion lands every part in the first frame. Detail: `docs/library/styles/nav-fold.md`.

</i0-component-readme>
