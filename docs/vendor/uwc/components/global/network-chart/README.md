<i0-component-readme name="network-chart" tag="ui-network-chart" version="2.3.4">

# network-chart — `ui-network-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-network-chart` |
| **Class** | `UINetworkChart` |
| **Version** | 2.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A map of an IT network: routers, firewalls, switches, servers, AI servers and clients, ranked by tier, with their links, status and groups. An admin finds a device by name, address, host name or MAC, opens its details over the map with a card's details button, drags a card to a new place, filters and groups the map, and with editing on changes it in place: each edit is a cancelable event the host carries out on the real equipment. Every kind, medium, status, group kind and word is a table the caller extends.

## Installation / Usage

### Basic

```html
<ui-network-chart
  .state.items=${this.state.devices}
  .state.links=${this.state.links}></ui-network-chart>
```

```js
static state = {
  devices: [
    {
      id: 'isp',
      label: 'Internet',
      kind: 'internet',
    },
    {
      id: 'fw-01',
      kind: 'firewall',
      address: '10.0.0.1',
      status: 'online',
    },
    {
      id: 'core-sw',
      kind: 'core-switch',
      address: '10.0.0.2',
      status: 'degraded',
    },
    {
      id: 'web-01',
      kind: 'server',
      address: '10.0.1.10',
    },
  ],
  links: [
    {
      from: 'isp',
      to: 'fw-01',
      relation: 'wan',
    },
    {
      from: 'fw-01',
      to: 'core-sw',
      relation: 'fiber',
      speed: 10000,
    },
    {
      from: 'core-sw',
      to: 'web-01',
      relation: 'copper',
      speed: 1000,
      status: 'down',
    },
  ],
};
```

## Examples

### Configure

```html
<ui-network-chart
  .state.items=${this.state.devices}
  .state.links=${this.state.links}
  .state.groups=${this.state.groups}
  .state.editable=${true}
  @network-chart:change=${this.handleChange}></ui-network-chart>
```

```js
// network-chart:change detail.data is op, target, id, item, changes, and links when a device goes.
// applyNetworkChange is an export of the network chart's index.js.
static state = {
  devices: [
    {
      id: 'fw-01',
      kind: 'firewall',
      address: '10.0.0.1',
    },
    {
      id: 'sw-01',
      kind: 'switch',
      address: '10.0.0.2',
    },
  ],
  links: [
    {
      from: 'fw-01',
      to: 'sw-01',
      relation: 'copper',
    },
  ],
  groups: [],
};
handleChange(domEvent) {
  const network = applyNetworkChange({
    items: this.state.devices,
    links: this.state.links,
    groups: this.state.groups,
  }, domEvent.detail.data);
  this.assignState({
    devices: network.items,
    links: network.links,
    groups: network.groups,
  });
}
```

### From logs

```html
<ui-network-chart
  .state.items=${this.state.network.items}
  .state.links=${this.state.network.links}
  .state.groups=${this.state.network.groups}></ui-network-chart>
```

```js
// parseNetworkLines and networkFromRecords are exports of the network chart's index.js.
// The app calls readLog with the lines a collector sends.
static state = {
  network: {
    items: [],
    links: [],
    groups: [],
  },
};
readLog(text) {
  const parsed = parseNetworkLines(text);
  this.state.network = networkFromRecords(parsed.records);
}
```

### Own vocabulary

```html
<ui-network-chart
  .state.items=${this.state.devices}
  .state.links=${this.state.links}
  .state.kinds=${this.state.kinds}
  .state.words=${this.state.words}></ui-network-chart>
```

```js
static state = {
  kinds: {
    router: {
      word: 'Cell gateway',
    },
    plc: {
      word: 'PLC',
      icon: 'cpu',
      tier: 4,
      category: 'plant',
    },
  },
  words: {
    name: 'Plant network',
    add: 'Add equipment',
  },
  devices: [
    {
      id: 'gw-mix',
      kind: 'router',
    },
    {
      id: 'plc-mix',
      kind: 'plc',
    },
  ],
  links: [
    {
      from: 'gw-mix',
      to: 'plc-mix',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Devices { id, label?, kind, status?, address?, hostname?, mac?, dns?, vendor?, model?, os?, site?, zone?, subnet?, vlan?, rack?, tier?, metrics?, notes?, icon?, aria? }. label is the name the card shows, else the id. hostname is the device's host name, and dns the DNS servers it uses, as text. tier moves one device to another band. metrics is a list of { id?, label, value, max?, unit?, text?, tone? } drawn as meters. A field named by a group kind holds the id of the device's group. The chart edits a copy and never writes into these records. |
| `links` | array | `[]` | Links { id?, from, to, relation?, status?, speed?, fromPort?, toPort?, utilization?, label?, flow? }. relation is the medium. A link with no id is link-n by its place in the list. speed is in Mb/s and shows on the chip, utilization from 0 to 100 widens the stroke, a status with a dash dashes the line, and flow marches it. |
| `groups` | array | `[]` | Group records { id, kind, label?, cidr?, vlanId?, icon?, tone?, notes? }. kind is a group kind. A device value with no record still makes a group, named by that value. |
| `kinds` | object | `{}` | Device kind records { word?, icon?, tier?, category?, density? } by kind, merged one field at a time over the built-in kinds. density compact draws a pill. |
| `relations` | object | `{}` | Medium records { word?, phrase?, inverse?, color?, dash? } by medium, merged over the built-in media. phrase is what a card says before the device at the other end. |
| `statuses` | object | `{}` | Status records { word?, icon?, color?, tone?, dash? } by status, merged over the built-in statuses. tone is neutral, info, success, warning or danger. A record with a dash also paints every link that carries the status. |
| `groupKinds` | object | `{}` | Group kind records { word?, icon?, tone? }, merged over site, zone, subnet, vlan and rack. A new kind groups by the device field of the same name. |
| `categories` | object | `{}` | Category records { word? } for the kind filter, merged over edge, security, core, compute, services, endpoints, power and other. A kind with no category is other. |
| `lines` | object | `{}` | The fields that fill a card's two lines and a link's chip: { author, description, link }, each a list of field names. kind names the kind's word. The defaults are address, then kind and model, then label and speed. |
| `deviceFields` | array | `null` | The inspector's device fields { key, label?, section?, number?, unit?, mono?, copy?, long? }, each listed under its section's heading, the sections in the order their first fields come. null keeps the built-in list: name, vendor, model and OS under Identity, address, host name, MAC, subnet, VLAN and DNS under Addressing, site, zone, rack and tier under Placement, then notes. A field with no section goes under the details word. A number field takes a finite number, unit follows the value and sits inside the input, mono lines figures up, copy makes the value a copy button, and long lets it wrap. |
| `linkFields` | array | `null` | The inspector's link fields, the same records. null keeps label, speed in Mb/s and utilization in % under Link, then the port at each end under Ports. A label fills {0} and {1} with the names of the two ends. |
| `groupFields` | array | `null` | The inspector's group fields, the same records. null keeps name, address range and VLAN ID under Group, then notes. |
| `words` | object | `{}` | Every word the chart shows or speaks, merged over the exported WORDS one key at a time. name names the stage. emptyHeading and empty fill the inspector while nothing is picked, edit and done open and close its form, and showDetails names each card's details button. |
| `ranking` | string | `'tiers'` | tiers puts each device at its tier, and a device with no tier one band past its nearest tiered neighbour. hops counts links from the devices of the lowest tier. Any other word ranks by tier.<br>Values: `'tiers'`, `'hops'` |
| `groupBy` | string | `''` | The group kind drawn as boxes, or empty for none. |
| `direction` | string | `'down'` | down or right. Any other word is down.<br>Values: `'down'`, `'right'` |
| `value` | string | `''` | The picked device. A press, a card's details button or a search writes it and emits network-chart:select. Bind it only while you also follow that event. |
| `focus` | string | `''` | The device the view is drawn around, with focusHops steps of its neighbours. A second press and Enter in the search set it and emit network-chart:focus. |
| `focusHops` | number | `1` | How many links from focus stay drawn. |
| `folded` | array | `[]` | Device ids whose links onward are folded. A fold on the map writes it and emits network-chart:toggle with the new list, and a new value replaces the folds. |
| `shownCategories` | array | `[]` | The categories the kind filter keeps. Empty keeps every device. A filter hides devices without moving the rest to another band. |
| `shownStatuses` | array | `[]` | The statuses the status filter keeps. Empty keeps every device. |
| `toolbar` | boolean | `true` | The search, the filters, group by, rank by and direction above the map. |
| `inspector` | boolean | `true` | The details region beside the map. It keeps its place while nothing is picked, so a pick never moves the map. Off, the map takes the whole row and the details open only in the popover, the shape for a tile with little room. The chart then reads only, since its edits happen in the inspector. |
| `popover` | boolean | `true` | Each card carries a details button that opens the device's details over the map, in a popover that grows out of the card and points at it with an arrow. A press on a card only picks it. While the popover is open, a press on another card moves it there, and the button on its own card closes it. It reads only: edits stay in the inspector. Off, the cards carry no button. |
| `movable` | boolean | `true` | A mouse or a pen drags a device's card to a new place, and its links follow it. The drop settles where each link and its chip keep room to read. A touch pans the map. |
| `moved` | object | `{}` | Where drags put cards: { [id]: { x, y } }, in pixels from where the map puts each one. A drop writes it and emits network-chart:move. A new ranking, grouping or direction empties it. |
| `nameOverflow` | string | `'end'` | How a device name too long for its card shows: end, start or none. end cuts the name's end and start cuts its start, on one line, and a tooltip shows the whole name while it is cut. start keeps the end of a host name or a path in view. none cuts nothing, and the card widens to fit its name. Any other word is end.<br>Values: `'end'`, `'start'`, `'none'` |
| `editable` | boolean | `false` | Edit, Add device, Connect and Delete appear, and every edit is a cancelable network-chart:change. Off, the default, the chart reads only. The edits need the inspector, and access turns each kind off by itself. |
| `access` | object | `null` | Which edits an editable chart allows: { canEdit, canCreate, canDelete }, the flag names ui-task-board uses. canEdit is Edit and its form, canCreate is Add device and Connect, and canDelete is Delete. A flag set to false hides its control and refuses its change before network-chart:change. null, or a flag left out, leaves that edit on. |
| `editing` | boolean | `false` | The inspector's form is open: every field is an input, and kind, status and medium are picked from menus. Edit opens it, Done closes it, and a device or a link just made opens in it. It needs editable and a pick. |
| `connecting` | string | `''` | The device a new link starts at while Connect waits for the other end. Escape and Cancel end it. |
| `linkId` | string | `''` | The link the inspector shows instead of the picked device. |
| `groupId` | string | `''` | The group the inspector shows while nothing is picked. |
| `aria` | object | `{}` | aria for the stage. Its label defaults to the name word. |

## Events

| Name | Data |
| --- | --- |
| `network-chart:select` | `id: string, item: object` |
| `network-chart:focus` | `id: string, item: object` |
| `network-chart:toggle` | `id: string, expanded: boolean, folded: array, item: object` |
| `network-chart:change` | `op: add, update or remove, target: device, link or group, id: string, item: object, changes: object or undefined, links: array or undefined` |
| `network-chart:move` | `id: string, x: number, y: number, moved: object, item: object or null` |

## Kinds, media and statuses

Forty-one device kinds come built in, each with a word, an icon, a tier and a category. Edge: internet, cloud, modem and router. Security: firewall, VPN gateway, IDS or IPS, and proxy. Core: core switch, wireless controller, switch, load balancer and access point. Compute: server, hypervisor, storage, AI server, GPU node, virtual machine and container. Services: DNS, DHCP, directory, database, web, mail, monitoring, backup and SIEM. Endpoints: desktop, laptop, desk phone, mobile, tablet, printer, camera, IoT device, display and client. Power: UPS and PDU. A virtual machine, a container and every endpoint draw as a pill. Nine media paint a link: copper is the quiet line, and fiber, trunk, bond, WAN, Wi-Fi, VPN tunnel, serial and virtual each take their own colour and dash. Seven statuses serve devices and links alike: online and up, degraded, maintenance, offline and down, and unknown. Degraded, maintenance, offline and down carry a dash, so a broken link is never told by colour alone. kinds, relations, statuses, groupKinds, categories and words each take the caller's records over these: a record for a built-in word changes only the fields it names, and a new word adds an entry.

## Tiers and links

Tier 0 is the outside world, and each tier sits one band further in: the edge, the security perimeter, the core, the access layer, the hosts, then what runs on or hangs off a host. A device's own tier wins over its kind's. Every link runs from the device in the higher band to the one below, so folding a device hides what hangs off it. Two devices in one band join side to side, or arch over the band, the way a firewall pair or a core pair is cabled. A link has no arrow. A card shows the kind's icon, the name, the address, the kind and model, the status and the metrics. A link's chip shows its label and speed.

## Toolbar

Typing in the search picks the first device it names: an exact name, id, address, host name or MAC first, then a name, id or host name that holds the words, an address that starts with them, or a MAC that holds them with or without its separators. Enter also focuses that device, so the map shows it with its neighbours. The kind and status filters keep the devices they name. Group by draws a box for each site, zone, subnet, VLAN or rack. Rank by and the direction toggles turn the map. A control with nothing to choose is hidden.

## Configure

With editable on, the inspector beside the map edits the picked device, a link opened from its list, or a group opened while nothing is picked. Edit opens its form: every field an input under its section's heading, with kind, status and medium picked from menus. Done closes it. Add device names a new device by a free id from its kind, and a device or a link just made opens in the form. Connect draws a link from the picked device to the next one pressed, as copper until its medium is picked. Delete asks first, and a device takes its links with it. Every edit is one cancelable network-chart:change. Prevent it to keep the map as it is, for instance while the change is carried out on the equipment. A change let through is applied to the chart's own copy of the records. A host that keeps the records and renders again applies each change it lets through with applyNetworkChange, an export of index.js, so the records it binds next are the ones the chart already shows. A host write of items, links or groups replaces the chart's copy.

## Read only and access

The chart reads only by default: with editable off it shows no Edit, Add device, Connect or Delete, and it announces no change. editable turns the edits on, and access turns each kind off by itself, with the flag names ui-task-board uses: canEdit for Edit and its form, canCreate for Add device and Connect, and canDelete for Delete. So a host can let a reader edit fields and add devices but delete nothing, or delete stale devices and edit nothing. Only false turns an edit off: null, or a flag left out, leaves it on. A change whose flag is off is refused before network-chart:change, so a host write of connecting or editing never gets past it. The edits live in the inspector, so with inspector off the chart reads only, whatever editable says, and the popover alone shows the details: the shape for a tile with little room.

## Inspector

The inspector is ui-network-inspector, a child the chart writes in full. Beside the map its regions float as parts of their own, with no frame around them. The head holds a round badge with the kind's icon, the name, the kind and model, the status, and Edit, Connect and Delete, each while the chart is editable and access allows it. The badge lights in the status's tone when the status asks for a look: degraded, maintenance, offline or down. The details list what is known by section, side by side where the panel is wide, or hold the form while editing. A record with nothing known shows no details part at all. A device's links follow as rows, each opening its link, and a device with no links shows none, and while nothing is picked a panel says so and the groups follow, each opening its group. A new pick brings the parts in one after another, each rising into place, and opening or closing the form brings in the details.

## Popover

With popover on, each card carries a details button at the end of its title row, named by the showDetails word and the card's name. The button picks the device and opens its details over the map in a popover that grows out of the card. The popover waits for those details to mount, through contentMounted on its #content slot, before it shows. A newer open, or a close, drops an open that is still waiting. A press on a card only picks it, and while the popover is open a press on another card glides it there. It sits beside the card, else above or below it, or over it where the screen is too narrow, and stays inside the screen. Long details scroll inside it, in a ui-scroll-area whose edges fade while there is more that way, and the wheel stays in it at either end, so reading to the end never scrolls the page, which would close it. Beside, above or below, it points at the middle of its card with an arrow from the edge that faces it, and the arrow glides with it. Over the card it has none. It shows the inspector's head and sections, read only, with a Close button, and a link opened from its rows shows there too. It closes on its own card's button, on Escape, on Close, on a press outside the map or on the map off every card, when a drag lifts a card, on a scroll of the map or the page, on a focus or a fold, and when its device is no longer picked or shown. The inspector beside the map keeps the full details and the editing, so either one can be turned off on its own: with the inspector off, the popover alone shows the details and the chart reads only.

## Moving devices

With movable on, the default, a mouse or a pen drags a device's card the way ui-org-chart moves a card: its links and their chips follow it, and on release it glides to the clear place nearest the drop, where every link and its chip keep room to read. Lifting a card closes the popover, and the drop never picks the device. network-chart:move gives the device, its offset and the whole moved table. Reset layout, in the map's top corner while any card is moved, puts every card back and emits it with an empty id, a null item and an empty table. A new ranking, grouping or direction puts every card back. A touch pans the map. At either end of the map's height the wheel goes on to the page, so the map never holds the page still.

## From logs and monitors

networkFromRecords merges records from an inventory, a monitor or a log into items, links and groups, a later field winning. A record says what it is with a record, entity or type field: device, link, group, status or metric. Without one, a record with two ends is a link, one that names a metric is a metric, and any other is a device. host stands for the id and the name, ip for the address and state for the status, and source, target, localPort, remotePort and medium for the ends, the ports and the medium. hostname stays a field of its own, and names the device only when the record gives no id, device or host. Two reports of one cable from its two ends are one link, and a device only a link names still shows. parseNetworkLines reads JSON lines and key=value lines, passes over blank lines and lines that start with #, and reports by number each line that holds no record. A key that would reach an object's prototype is never copied.

## Naming

The stage is named by the name word, or by aria.label. Each card speaks its address, its kind and model, then its links in both directions with the medium's phrase and the link's label and speed, then its status and its metrics. The inspector is a region named by the details word, with the name as a level-two heading and each section's heading at level three. The popover is a dialog named for what it shows.

## Related

- `ui-org-chart`
- `ui-tree`
- `ui-search-input`
- `ui-multi-select`
- `ui-inplace`
- `ui-toggle-group`

</i0-component-readme>
