/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `network-chart`,
	tag: `ui-network-chart`,
	className: `UINetworkChart`,
	dirName: `network-chart`,
	version: `2.3.4`,
	description: `A map of an IT network: routers, firewalls, switches, servers, AI servers and clients, ranked by tier, with their links, status and groups. An admin finds a device by name, address, host name or MAC, opens its details over the map with a card's details button, drags a card to a new place, filters and groups the map, and with editing on changes it in place: each edit is a cancelable event the host carries out on the real equipment. Every kind, medium, status, group kind and word is a table the caller extends.`,
	category: `base>data>trees`,
	tags: [
		`network`,
		`topology`,
		`infrastructure`,
		`router`,
		`firewall`,
		`switch`,
		`server`,
		`device`,
		`inventory`,
		`monitoring`,
		`graph`,
		`admin`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-network-chart
  .state.items=\${this.state.devices}
  .state.links=\${this.state.links}></ui-network-chart>`,
			js: `static state = {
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
};`,
		},
		{
			title: `Configure`,
			html: `<ui-network-chart
  .state.items=\${this.state.devices}
  .state.links=\${this.state.links}
  .state.groups=\${this.state.groups}
  .state.editable=\${true}
  @network-chart:change=\${this.handleChange}></ui-network-chart>`,
			js: `// network-chart:change detail.data is op, target, id, item, changes, and links when a device goes.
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
}`,
		},
		{
			title: `From logs`,
			html: `<ui-network-chart
  .state.items=\${this.state.network.items}
  .state.links=\${this.state.network.links}
  .state.groups=\${this.state.network.groups}></ui-network-chart>`,
			js: `// parseNetworkLines and networkFromRecords are exports of the network chart's index.js.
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
}`,
		},
		{
			title: `Own vocabulary`,
			html: `<ui-network-chart
  .state.items=\${this.state.devices}
  .state.links=\${this.state.links}
  .state.kinds=\${this.state.kinds}
  .state.words=\${this.state.words}></ui-network-chart>`,
			js: `static state = {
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
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Devices { id, label?, kind, status?, address?, hostname?, mac?, dns?, vendor?, model?, os?, site?, zone?, subnet?, vlan?, rack?, tier?, metrics?, notes?, icon?, aria? }. label is the name the card shows, else the id. hostname is the device's host name, and dns the DNS servers it uses, as text. tier moves one device to another band. metrics is a list of { id?, label, value, max?, unit?, text?, tone? } drawn as meters. A field named by a group kind holds the id of the device's group. The chart edits a copy and never writes into these records.`,
			sample: [
				{
					id: `isp`,
					label: `Internet`,
					kind: `internet`,
				},
				{
					id: `fw`,
					label: `Firewall`,
					kind: `firewall`,
					status: `online`,
				},
				{
					id: `core`,
					label: `Core switch`,
					kind: `core-switch`,
					status: `degraded`,
				},
				{
					id: `web`,
					label: `Web server`,
					kind: `server`,
				},
			],
		},
		{
			name: `links`,
			type: `array`,
			default: `[]`,
			sample: [
				{
					from: `isp`,
					to: `fw`,
					relation: `wan`,
				},
				{
					from: `fw`,
					to: `core`,
					relation: `fiber`,
					speed: 10000,
				},
				{
					from: `core`,
					to: `web`,
					relation: `copper`,
					speed: 1000,
					status: `down`,
				},
			],
			description: `Links { id?, from, to, relation?, status?, speed?, fromPort?, toPort?, utilization?, label?, flow? }. relation is the medium. A link with no id is link-n by its place in the list. speed is in Mb/s and shows on the chip, utilization from 0 to 100 widens the stroke, a status with a dash dashes the line, and flow marches it.`,
		},
		{
			name: `groups`,
			type: `array`,
			default: `[]`,
			description: `Group records { id, kind, label?, cidr?, vlanId?, icon?, tone?, notes? }. kind is a group kind. A device value with no record still makes a group, named by that value.`,
		},
		{
			name: `kinds`,
			type: `object`,
			default: `{}`,
			description: `Device kind records { word?, icon?, tier?, category?, density? } by kind, merged one field at a time over the built-in kinds. density compact draws a pill.`,
		},
		{
			name: `relations`,
			type: `object`,
			default: `{}`,
			description: `Medium records { word?, phrase?, inverse?, color?, dash? } by medium, merged over the built-in media. phrase is what a card says before the device at the other end.`,
		},
		{
			name: `statuses`,
			type: `object`,
			default: `{}`,
			description: `Status records { word?, icon?, color?, tone?, dash? } by status, merged over the built-in statuses. tone is neutral, info, success, warning or danger. A record with a dash also paints every link that carries the status.`,
		},
		{
			name: `groupKinds`,
			type: `object`,
			default: `{}`,
			description: `Group kind records { word?, icon?, tone? }, merged over site, zone, subnet, vlan and rack. A new kind groups by the device field of the same name.`,
		},
		{
			name: `categories`,
			type: `object`,
			default: `{}`,
			description: `Category records { word? } for the kind filter, merged over edge, security, core, compute, services, endpoints, power and other. A kind with no category is other.`,
		},
		{
			name: `lines`,
			type: `object`,
			default: `{}`,
			description: `The fields that fill a card's two lines and a link's chip: { author, description, link }, each a list of field names. kind names the kind's word. The defaults are address, then kind and model, then label and speed.`,
		},
		{
			name: `deviceFields`,
			type: `array`,
			default: `null`,
			description: `The inspector's device fields { key, label?, section?, number?, unit?, mono?, copy?, long? }, each listed under its section's heading, the sections in the order their first fields come. null keeps the built-in list: name, vendor, model and OS under Identity, address, host name, MAC, subnet, VLAN and DNS under Addressing, site, zone, rack and tier under Placement, then notes. A field with no section goes under the details word. A number field takes a finite number, unit follows the value and sits inside the input, mono lines figures up, copy makes the value a copy button, and long lets it wrap.`,
		},
		{
			name: `linkFields`,
			type: `array`,
			default: `null`,
			description: `The inspector's link fields, the same records. null keeps label, speed in Mb/s and utilization in % under Link, then the port at each end under Ports. A label fills {0} and {1} with the names of the two ends.`,
		},
		{
			name: `groupFields`,
			type: `array`,
			default: `null`,
			description: `The inspector's group fields, the same records. null keeps name, address range and VLAN ID under Group, then notes.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `Every word the chart shows or speaks, merged over the exported WORDS one key at a time. name names the stage. emptyHeading and empty fill the inspector while nothing is picked, edit and done open and close its form, and showDetails names each card's details button.`,
		},
		{
			name: `ranking`,
			type: `string`,
			default: `'tiers'`,
			description: `tiers puts each device at its tier, and a device with no tier one band past its nearest tiered neighbour. hops counts links from the devices of the lowest tier. Any other word ranks by tier.`,
			values: [`tiers`, `hops`],
		},
		{
			name: `groupBy`,
			type: `string`,
			default: `''`,
			description: `The group kind drawn as boxes, or empty for none.`,
		},
		{
			name: `direction`,
			type: `string`,
			default: `'down'`,
			description: `down or right. Any other word is down.`,
			values: [`down`, `right`],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked device. A press, a card's details button or a search writes it and emits network-chart:select. Bind it only while you also follow that event.`,
		},
		{
			name: `focus`,
			type: `string`,
			default: `''`,
			description: `The device the view is drawn around, with focusHops steps of its neighbours. A second press and Enter in the search set it and emit network-chart:focus.`,
		},
		{
			name: `focusHops`,
			type: `number`,
			default: `1`,
			description: `How many links from focus stay drawn.`,
		},
		{
			name: `folded`,
			type: `array`,
			default: `[]`,
			description: `Device ids whose links onward are folded. A fold on the map writes it and emits network-chart:toggle with the new list, and a new value replaces the folds.`,
		},
		{
			name: `shownCategories`,
			type: `array`,
			default: `[]`,
			description: `The categories the kind filter keeps. Empty keeps every device. A filter hides devices without moving the rest to another band.`,
		},
		{
			name: `shownStatuses`,
			type: `array`,
			default: `[]`,
			description: `The statuses the status filter keeps. Empty keeps every device.`,
		},
		{
			name: `toolbar`,
			type: `boolean`,
			default: `true`,
			description: `The search, the filters, group by, rank by and direction above the map.`,
		},
		{
			name: `inspector`,
			type: `boolean`,
			default: `true`,
			description: `The details region beside the map. It keeps its place while nothing is picked, so a pick never moves the map. Off, the map takes the whole row and the details open only in the popover, the shape for a tile with little room. The chart then reads only, since its edits happen in the inspector.`,
		},
		{
			name: `popover`,
			type: `boolean`,
			default: `true`,
			description: `Each card carries a details button that opens the device's details over the map, in a popover that grows out of the card and points at it with an arrow. A press on a card only picks it. While the popover is open, a press on another card moves it there, and the button on its own card closes it. It reads only: edits stay in the inspector. Off, the cards carry no button.`,
		},
		{
			name: `movable`,
			type: `boolean`,
			default: `true`,
			description: `A mouse or a pen drags a device's card to a new place, and its links follow it. The drop settles where each link and its chip keep room to read. A touch pans the map.`,
		},
		{
			name: `moved`,
			type: `object`,
			default: `{}`,
			description: `Where drags put cards: { [id]: { x, y } }, in pixels from where the map puts each one. A drop writes it and emits network-chart:move. A new ranking, grouping or direction empties it.`,
		},
		{
			name: `nameOverflow`,
			type: `string`,
			default: `'end'`,
			description: `How a device name too long for its card shows: end, start or none. end cuts the name's end and start cuts its start, on one line, and a tooltip shows the whole name while it is cut. start keeps the end of a host name or a path in view. none cuts nothing, and the card widens to fit its name. Any other word is end.`,
			values: [
				`end`,
				`start`,
				`none`,
			],
		},
		{
			name: `editable`,
			type: `boolean`,
			default: `false`,
			description: `Edit, Add device, Connect and Delete appear, and every edit is a cancelable network-chart:change. Off, the default, the chart reads only. The edits need the inspector, and access turns each kind off by itself.`,
		},
		{
			name: `access`,
			type: `object`,
			default: `null`,
			description: `Which edits an editable chart allows: { canEdit, canCreate, canDelete }, the flag names ui-task-board uses. canEdit is Edit and its form, canCreate is Add device and Connect, and canDelete is Delete. A flag set to false hides its control and refuses its change before network-chart:change. null, or a flag left out, leaves that edit on.`,
		},
		{
			name: `editing`,
			type: `boolean`,
			default: `false`,
			description: `The inspector's form is open: every field is an input, and kind, status and medium are picked from menus. Edit opens it, Done closes it, and a device or a link just made opens in it. It needs editable and a pick.`,
		},
		{
			name: `connecting`,
			type: `string`,
			default: `''`,
			description: `The device a new link starts at while Connect waits for the other end. Escape and Cancel end it.`,
		},
		{
			name: `linkId`,
			type: `string`,
			default: `''`,
			description: `The link the inspector shows instead of the picked device.`,
		},
		{
			name: `groupId`,
			type: `string`,
			default: `''`,
			description: `The group the inspector shows while nothing is picked.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `aria for the stage. Its label defaults to the name word.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `network-chart:select`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `network-chart:focus`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `network-chart:toggle`,
			data: {
				id: `string`,
				expanded: `boolean`,
				folded: `array`,
				item: `object`,
			},
		},
		{
			name: `network-chart:change`,
			data: {
				op: `add, update or remove`,
				target: `device, link or group`,
				id: `string`,
				item: `object`,
				changes: `object or undefined`,
				links: `array or undefined`,
			},
		},
		{
			name: `network-chart:move`,
			data: {
				id: `string`,
				x: `number`,
				y: `number`,
				moved: `object`,
				item: `object or null`,
			},
		},
	],
	sections: [
		{
			title: `Kinds, media and statuses`,
			body: `Forty-one device kinds come built in, each with a word, an icon, a tier and a category. Edge: internet, cloud, modem and router. Security: firewall, VPN gateway, IDS or IPS, and proxy. Core: core switch, wireless controller, switch, load balancer and access point. Compute: server, hypervisor, storage, AI server, GPU node, virtual machine and container. Services: DNS, DHCP, directory, database, web, mail, monitoring, backup and SIEM. Endpoints: desktop, laptop, desk phone, mobile, tablet, printer, camera, IoT device, display and client. Power: UPS and PDU. A virtual machine, a container and every endpoint draw as a pill. Nine media paint a link: copper is the quiet line, and fiber, trunk, bond, WAN, Wi-Fi, VPN tunnel, serial and virtual each take their own colour and dash. Seven statuses serve devices and links alike: online and up, degraded, maintenance, offline and down, and unknown. Degraded, maintenance, offline and down carry a dash, so a broken link is never told by colour alone. kinds, relations, statuses, groupKinds, categories and words each take the caller's records over these: a record for a built-in word changes only the fields it names, and a new word adds an entry.`,
		},
		{
			title: `Tiers and links`,
			body: `Tier 0 is the outside world, and each tier sits one band further in: the edge, the security perimeter, the core, the access layer, the hosts, then what runs on or hangs off a host. A device's own tier wins over its kind's. Every link runs from the device in the higher band to the one below, so folding a device hides what hangs off it. Two devices in one band join side to side, or arch over the band, the way a firewall pair or a core pair is cabled. A link has no arrow. A card shows the kind's icon, the name, the address, the kind and model, the status and the metrics. A link's chip shows its label and speed.`,
		},
		{
			title: `Toolbar`,
			body: `Typing in the search picks the first device it names: an exact name, id, address, host name or MAC first, then a name, id or host name that holds the words, an address that starts with them, or a MAC that holds them with or without its separators. Enter also focuses that device, so the map shows it with its neighbours. The kind and status filters keep the devices they name. Group by draws a box for each site, zone, subnet, VLAN or rack. Rank by and the direction toggles turn the map. A control with nothing to choose is hidden.`,
		},
		{
			title: `Configure`,
			body: `With editable on, the inspector beside the map edits the picked device, a link opened from its list, or a group opened while nothing is picked. Edit opens its form: every field an input under its section's heading, with kind, status and medium picked from menus. Done closes it. Add device names a new device by a free id from its kind, and a device or a link just made opens in the form. Connect draws a link from the picked device to the next one pressed, as copper until its medium is picked. Delete asks first, and a device takes its links with it. Every edit is one cancelable network-chart:change. Prevent it to keep the map as it is, for instance while the change is carried out on the equipment. A change let through is applied to the chart's own copy of the records. A host that keeps the records and renders again applies each change it lets through with applyNetworkChange, an export of index.js, so the records it binds next are the ones the chart already shows. A host write of items, links or groups replaces the chart's copy.`,
		},
		{
			title: `Read only and access`,
			body: `The chart reads only by default: with editable off it shows no Edit, Add device, Connect or Delete, and it announces no change. editable turns the edits on, and access turns each kind off by itself, with the flag names ui-task-board uses: canEdit for Edit and its form, canCreate for Add device and Connect, and canDelete for Delete. So a host can let a reader edit fields and add devices but delete nothing, or delete stale devices and edit nothing. Only false turns an edit off: null, or a flag left out, leaves it on. A change whose flag is off is refused before network-chart:change, so a host write of connecting or editing never gets past it. The edits live in the inspector, so with inspector off the chart reads only, whatever editable says, and the popover alone shows the details: the shape for a tile with little room.`,
		},
		{
			title: `Inspector`,
			body: `The inspector is ui-network-inspector, a child the chart writes in full. Beside the map its regions float as parts of their own, with no frame around them. The head holds a round badge with the kind's icon, the name, the kind and model, the status, and Edit, Connect and Delete, each while the chart is editable and access allows it. The badge lights in the status's tone when the status asks for a look: degraded, maintenance, offline or down. The details list what is known by section, side by side where the panel is wide, or hold the form while editing. A record with nothing known shows no details part at all. A device's links follow as rows, each opening its link, and a device with no links shows none, and while nothing is picked a panel says so and the groups follow, each opening its group. A new pick brings the parts in one after another, each rising into place, and opening or closing the form brings in the details.`,
		},
		{
			title: `Popover`,
			body: `With popover on, each card carries a details button at the end of its title row, named by the showDetails word and the card's name. The button picks the device and opens its details over the map in a popover that grows out of the card. The popover waits for those details to mount, through contentMounted on its #content slot, before it shows. A newer open, or a close, drops an open that is still waiting. A press on a card only picks it, and while the popover is open a press on another card glides it there. It sits beside the card, else above or below it, or over it where the screen is too narrow, and stays inside the screen. Long details scroll inside it, in a ui-scroll-area whose edges fade while there is more that way, and the wheel stays in it at either end, so reading to the end never scrolls the page, which would close it. Beside, above or below, it points at the middle of its card with an arrow from the edge that faces it, and the arrow glides with it. Over the card it has none. It shows the inspector's head and sections, read only, with a Close button, and a link opened from its rows shows there too. It closes on its own card's button, on Escape, on Close, on a press outside the map or on the map off every card, when a drag lifts a card, on a scroll of the map or the page, on a focus or a fold, and when its device is no longer picked or shown. The inspector beside the map keeps the full details and the editing, so either one can be turned off on its own: with the inspector off, the popover alone shows the details and the chart reads only.`,
		},
		{
			title: `Moving devices`,
			body: `With movable on, the default, a mouse or a pen drags a device's card the way ui-org-chart moves a card: its links and their chips follow it, and on release it glides to the clear place nearest the drop, where every link and its chip keep room to read. Lifting a card closes the popover, and the drop never picks the device. network-chart:move gives the device, its offset and the whole moved table. Reset layout, in the map's top corner while any card is moved, puts every card back and emits it with an empty id, a null item and an empty table. A new ranking, grouping or direction puts every card back. A touch pans the map. At either end of the map's height the wheel goes on to the page, so the map never holds the page still.`,
		},
		{
			title: `From logs and monitors`,
			body: `networkFromRecords merges records from an inventory, a monitor or a log into items, links and groups, a later field winning. A record says what it is with a record, entity or type field: device, link, group, status or metric. Without one, a record with two ends is a link, one that names a metric is a metric, and any other is a device. host stands for the id and the name, ip for the address and state for the status, and source, target, localPort, remotePort and medium for the ends, the ports and the medium. hostname stays a field of its own, and names the device only when the record gives no id, device or host. Two reports of one cable from its two ends are one link, and a device only a link names still shows. parseNetworkLines reads JSON lines and key=value lines, passes over blank lines and lines that start with #, and reports by number each line that holds no record. A key that would reach an object's prototype is never copied.`,
		},
		{
			title: `Naming`,
			body: `The stage is named by the name word, or by aria.label. Each card speaks its address, its kind and model, then its links in both directions with the medium's phrase and the link's label and speed, then its status and its metrics. The inspector is a region named by the details word, with the name as a level-two heading and each section's heading at level three. The popover is a dialog named for what it shows.`,
		},
	],
	related: [
		`ui-org-chart`,
		`ui-tree`,
		`ui-search-input`,
		`ui-multi-select`,
		`ui-inplace`,
		`ui-toggle-group`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `bbc9a3fc27b9709f6b473957efc5c27c6cd3fe50b77cedc670b62362957c11e1`,
			'index.css': `36d12c77d949f1c3f9d45a4e710fbfdfc8b4226d87256f126fe232ba6b1a8752`,
			'index.js': `ccdfba9f98718b9d828e7ad2dfb7e61fe644ff85d6cbe0e5d53b752b492bf0b5`,
			'manifest.js': `6e080c0e397fb335ea77e90f518a6f98300097b2383168aafe5d660bcd3184da`,
		},
	},
};
export default manifest;
