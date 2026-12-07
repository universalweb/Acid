/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `map`,
	tag: `ui-map`,
	className: `UIMap`,
	dirName: `map`,
	version: `1.0.11`,
	description: `A list of places beside a map. A row selects a place and can show its detail.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-map
  .state.heading=\${'Sites'}
  .state.center=\${this.state.center}
  .state.zoom=\${8}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map:select=\${this.handleSelect}></ui-map>`,
			js: `// map:select detail.data is id, item, index, kind.
// The page supplies the map key. This example leaves it empty.
static state = {
  picked: '',
  center: {
    lat: 51.47,
    lng: -0.46,
  },
  places: [
    {
      id: 'ada',
      label: 'Ada',
      kind: 'place',
      lat: 51.47,
      lng: -0.45,
    },
    {
      id: 'bea',
      label: 'Bea',
      kind: 'place',
      lat: 51.5,
      lng: -0.12,
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}`,
		},
		{
			title: `Select`,
			html: `<button type="button" @click=\${this.handlePick}>Select Ada</button>
<ui-map
  .state.center=\${this.state.center}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map:select=\${this.handleSelect}></ui-map>`,
			js: `// map:select detail.data is id, item, index, kind.
// The page supplies the map key. This example leaves it empty.
static state = {
  picked: '',
  center: {
    lat: 51.47,
    lng: -0.46,
  },
  places: [
    {
      id: 'ada',
      label: 'Ada',
      kind: 'place',
      lat: 51.47,
      lng: -0.45,
    },
    {
      id: 'bea',
      label: 'Bea',
      kind: 'place',
      lat: 51.5,
      lng: -0.12,
    },
  ],
};
handlePick() {
  this.state.picked = 'ada';
}
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `mapProvider`,
			type: `string`,
			default: `'auto'`,
			values: [
				`auto`,
				`openstreetmap`,
				`leaflet`,
				`openlayers`,
				`google`,
				`opensky`,
			],
			description: `auto uses google when apiKey is set, leaflet when tileUrl is set, and otherwise openstreetmap. osm is openstreetmap. ol is openlayers. gmaps, google-map and google-maps are google. open-sky and opensky-network are opensky. A map- name is that host. Any other word is auto.`,
		},
		{
			name: `mapLayer`,
			type: `string`,
			default: `'standard'`,
			values: [
				`standard`,
				`humanitarian`,
				`cyclosm`,
				`topo`,
			],
			description: `Tile preset forwarded to the default host. Empty is standard. Any other word is standard.`,
		},
		{
			name: `tileUrl`,
			type: `string`,
			default: `''`,
			description: `Tile address for the tile host. Empty keeps auto on the default host.`,
		},
		{
			name: `tileAttribution`,
			type: `string`,
			default: `''`,
			description: `Credit line forwarded with tileUrl.`,
		},
		{
			name: `apiKey`,
			type: `string`,
			default: `''`,
			description: `The page supplies this for the keyed host. Empty leaves that host unloaded.`,
		},
		{
			name: `mapId`,
			type: `string`,
			default: `''`,
			description: `Map id forwarded to the keyed host.`,
		},
		{
			name: `center`,
			type: `object`,
			default: `{ lat: 51.47, lng: -0.46 }`,
			description: `Camera center, { lat, lng }.`,
			sample: {
				lat: 51.47,
				lng: -0.46,
			},
			fields: [
				{
					name: `lat`,
					type: `number`,
					description: `Latitude.`,
				},
				{
					name: `lng`,
					type: `number`,
					description: `Longitude.`,
				},
			],
		},
		{
			name: `zoom`,
			type: `number`,
			default: `8`,
			sample: 8,
			description: `Camera zoom.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Title in the toolbar. Empty shows Map.`,
		},
		{
			name: `listHeading`,
			type: `string`,
			default: `'Items'`,
			description: `Title above the side list.`,
		},
		{
			name: `showList`,
			type: `boolean`,
			default: `true`,
			description: `Shows the side list.`,
		},
		{
			name: `showDetail`,
			type: `boolean`,
			default: `true`,
			description: `Shows the detail for the selected place.`,
		},
		{
			name: `listInView`,
			type: `boolean`,
			default: `true`,
			description: `The list keeps places inside the camera. False lists every place. With no camera yet, the full list is kept.`,
		},
		{
			name: `mapInView`,
			type: `boolean`,
			default: `true`,
			description: `Markers keep places inside the camera. False sends every place to the host.`,
		},
		{
			name: `viewPad`,
			type: `number`,
			default: `0.08`,
			description: `Extra fraction of the camera span when testing in-view.`,
		},
		{
			name: `viewBounds`,
			type: `object`,
			default: `null`,
			description: `Camera bounds { north, south, east, west }. Written from the host. A page may set it.`,
			fields: [
				{
					name: `north`,
					type: `number`,
					description: `The north edge.`,
				},
				{
					name: `south`,
					type: `number`,
					description: `The south edge.`,
				},
				{
					name: `east`,
					type: `number`,
					description: `The east edge.`,
				},
				{
					name: `west`,
					type: `number`,
					description: `The west edge.`,
				},
			],
		},
		{
			name: `itemTotal`,
			type: `number`,
			default: `0`,
			description: `Written as the count of normalized places. A page does not bind it.`,
			derived: true,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Places. Each needs lat and lng, or position, or coords, plus id, label, and kind. A place with no position is dropped.`,
			sample: [
				{
					id: `baw123`,
					kind: `flight`,
					label: `BAW123`,
					lat: 51.55,
					lng: -0.35,
				},
				{
					id: `ezy882`,
					kind: `flight`,
					label: `EZY882`,
					lat: 51.38,
					lng: -0.55,
				},
				{
					id: `lhr`,
					kind: `place`,
					label: `Heathrow`,
					lat: 51.47,
					lng: -0.4543,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The place key. icao24, then callsign, then the index, when it is absent.`,
				},
				{
					name: `lat`,
					type: `number`,
					optional: true,
					description: `Latitude. position or coords can carry it instead.`,
				},
				{
					name: `lng`,
					type: `number`,
					optional: true,
					description: `Longitude. position or coords can carry it instead.`,
				},
				{
					name: `position`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when lat and lng are absent.`,
				},
				{
					name: `coords`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when position is absent.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name. callsign, name, or title is used when it is absent.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `The kind key. Empty is default.`,
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `The pin glyph. The kind supplies it when this is empty.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The pin tone. The kind supplies it when this is empty.`,
				},
				{
					name: `heading`,
					type: `number`,
					optional: true,
					description: `Degrees. The host arrow uses it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line, also the list meta when meta is empty.`,
				},
				{
					name: `meta`,
					type: `string`,
					optional: true,
					description: `The list row second line.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `A label fallback.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `A label fallback.`,
				},
				{
					name: `callsign`,
					type: `string`,
					optional: true,
					description: `A label and id fallback.`,
				},
				{
					name: `icao24`,
					type: `string`,
					optional: true,
					description: `An id fallback.`,
				},
			],
		},
		{
			name: `listItems`,
			type: `array`,
			default: `[]`,
			description: `Written for the side list. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The place key.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The row name.`,
				},
				{
					name: `kind`,
					type: `string`,
					description: `The kind key.`,
				},
				{
					name: `kindLabel`,
					type: `string`,
					description: `The kind name.`,
				},
				{
					name: `meta`,
					type: `string`,
					description: `The second line.`,
				},
				{
					name: `active`,
					type: `boolean`,
					description: `The selected row.`,
				},
				{
					name: `lat`,
					type: `number`,
					description: `Latitude.`,
				},
				{
					name: `lng`,
					type: `number`,
					description: `Longitude.`,
				},
			],
		},
		{
			name: `mapItems`,
			type: `array`,
			default: `[]`,
			description: `Written for the host markers, including traffic when present. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The pin key.`,
				},
				{
					name: `lat`,
					type: `number`,
					description: `Latitude.`,
				},
				{
					name: `lng`,
					type: `number`,
					description: `Longitude.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The name.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The popup second line.`,
				},
				{
					name: `heading`,
					type: `number`,
					optional: true,
					description: `Degrees for the arrow. Null draws none.`,
				},
				{
					name: `marker`,
					type: `string`,
					description: `The glyph. plane is drawn as aircraft.`,
				},
				{
					name: `kind`,
					type: `string`,
					description: `aircraft when the marker is a plane.`,
				},
				{
					name: `active`,
					type: `boolean`,
					description: `The selected pin.`,
				},
				{
					name: `iconColor`,
					type: `string`,
					description: `The arrow fill.`,
				},
				{
					name: `tone`,
					type: `string`,
					description: `The pin tone.`,
				},
			],
		},
		{
			name: `userMapItems`,
			type: `array`,
			default: `[]`,
			description: `Written from items for the traffic host. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The pin key.`,
				},
				{
					name: `lat`,
					type: `number`,
					description: `Latitude.`,
				},
				{
					name: `lng`,
					type: `number`,
					description: `Longitude.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The name.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The popup second line.`,
				},
				{
					name: `heading`,
					type: `number`,
					optional: true,
					description: `Degrees for the arrow. Null draws none.`,
				},
				{
					name: `marker`,
					type: `string`,
					description: `The glyph. plane is drawn as aircraft.`,
				},
				{
					name: `kind`,
					type: `string`,
					description: `aircraft when the marker is a plane.`,
				},
				{
					name: `active`,
					type: `boolean`,
					description: `The selected pin.`,
				},
				{
					name: `iconColor`,
					type: `string`,
					description: `The arrow fill.`,
				},
				{
					name: `tone`,
					type: `string`,
					description: `The pin tone.`,
				},
			],
		},
		{
			name: `trafficItems`,
			type: `array`,
			default: `[]`,
			description: `Written from the traffic host. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The place key. icao24, then callsign, then the index, when it is absent.`,
				},
				{
					name: `lat`,
					type: `number`,
					optional: true,
					description: `Latitude. position or coords can carry it instead.`,
				},
				{
					name: `lng`,
					type: `number`,
					optional: true,
					description: `Longitude. position or coords can carry it instead.`,
				},
				{
					name: `position`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when lat and lng are absent.`,
				},
				{
					name: `coords`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when position is absent.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name. callsign, name, or title is used when it is absent.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `The kind key. Empty is default.`,
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `The pin glyph. The kind supplies it when this is empty.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The pin tone. The kind supplies it when this is empty.`,
				},
				{
					name: `heading`,
					type: `number`,
					optional: true,
					description: `Degrees. The host arrow uses it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line, also the list meta when meta is empty.`,
				},
				{
					name: `meta`,
					type: `string`,
					optional: true,
					description: `The list row second line.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `A label fallback.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `A label fallback.`,
				},
				{
					name: `callsign`,
					type: `string`,
					optional: true,
					description: `A label and id fallback.`,
				},
				{
					name: `icao24`,
					type: `string`,
					optional: true,
					description: `An id fallback.`,
				},
			],
		},
		{
			name: `openskyPollMs`,
			type: `number`,
			default: `12000`,
			description: `How often the traffic host asks for aircraft, in milliseconds.`,
		},
		{
			name: `openskyShowTraffic`,
			type: `boolean`,
			default: `true`,
			description: `The traffic host draws aircraft.`,
		},
		{
			name: `openskyApiUser`,
			type: `string`,
			default: `''`,
			description: `The page supplies the traffic account name. Leave it empty here.`,
		},
		{
			name: `openskyApiPassword`,
			type: `string`,
			default: `''`,
			description: `The page supplies the traffic account password. Leave it empty here.`,
		},
		{
			name: `kinds`,
			type: `object`,
			default: `the built-in set`,
			description: `Kind registry. Each entry is { label, marker, tone, fields?, detailTag?, metaKeys? }.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The kind name. Empty keeps the default.`,
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `The pin glyph. Empty keeps the default.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The pin tone. Empty keeps the default.`,
				},
				{
					name: `fields`,
					type: `array`,
					optional: true,
					description: `Detail keys, each a string or { key, label }.`,
				},
				{
					name: `detailTag`,
					type: `string`,
					optional: true,
					description: `A detail component tag. Empty draws the pair grid.`,
				},
				{
					name: `metaKeys`,
					type: `array`,
					optional: true,
					description: `Keys for the list second line. fields is used when this is absent.`,
				},
			],
		},
		{
			name: `detailPairs`,
			type: `array`,
			default: `[]`,
			description: `Written for the generic detail grid. A page does not bind it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The pair name.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The pair text.`,
				},
				{
					name: `key`,
					type: `string`,
					description: `The item key the value came from.`,
				},
			],
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `Id of the selected place. A list press writes it and emits map:select.`,
		},
		{
			name: `flyOnSelect`,
			type: `boolean`,
			default: `true`,
			description: `A list press moves the camera to that place.`,
		},
		{
			name: `loader`,
			type: `function`,
			default: `null`,
			description: `Called for a fresh item payload. Null uses items and endpoint.`,
		},
		{
			name: `endpoint`,
			type: `string`,
			default: `''`,
			description: `Address fetched for items when loader is null. Empty skips the fetch.`,
		},
		{
			name: `pollMs`,
			type: `number`,
			default: `0`,
			description: `0 fetches once when a loader or endpoint is set. A positive number repeats.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `Written while a fetch is in flight. A page does not bind it.`,
		},
		{
			name: `errorMessage`,
			type: `string`,
			default: `''`,
			description: `Written when a fetch fails. A page does not bind it.`,
		},
		{
			name: `lastUpdated`,
			type: `number`,
			default: `0`,
			description: `Written as the time of the last successful fetch. A page does not bind it.`,
		},
		{
			name: `fitItems`,
			type: `boolean`,
			default: `false`,
			description: `The host frames every marker. Off leaves the camera where center and zoom put it.`,
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `true`,
			description: `True waits until the board is on screen before mounting the host.`,
		},
		{
			name: `loaded`,
			type: `boolean`,
			default: `false`,
			description: `False shows the placeholder. True mounts the host. Becoming visible sets this.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--map-panel-bg`,
			default: `color-mix(in oklab, var(--background-body) 92%, transparent)`,
			description: `Fill of the board frame.`,
		},
	],
	events: [
		{
			name: `map:error`,
			data: {
				message: `string`,
				errKind: `string`,
			},
		},
		{
			name: `map:change`,
			data: {
				items: `array`,
				count: `number`,
			},
		},
		{
			name: `map:view`,
			data: {
				bounds: `object`,
				center: `object`,
				zoom: `number`,
			},
		},
		{
			name: `map:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
				kind: `string`,
			},
		},
	],
	methods: [
		{
			name: `goTo`,
			params: [
				{
					name: `target`,
					type: `object`,
					description: `A { lat, lng }, or a record with position or coords.`,
				},
				{
					name: `zoom`,
					type: `number`,
					optional: true,
					description: `The zoom to land on. Empty keeps the host zoom.`,
				},
			],
			returns: `boolean`,
			description: `Pan or fly the nested map to a point. False when the point is missing or no host is mounted.`,
		},
		{
			name: `goToItem`,
			params: [
				{
					name: `idOrItem`,
					type: `string|object`,
					description: `An item id, or an item.`,
				},
				{
					name: `zoom`,
					type: `number`,
					optional: true,
					description: `The zoom to land on.`,
				},
			],
			returns: `boolean`,
			description: `Select an item and fly to it. False when the item is missing.`,
		},
		{
			name: `getMapHost`,
			returns: `object|null`,
			description: `The mounted engine, or null when none is in the tree.`,
		},
		{
			name: `captureCameraFromHost`,
			returns: `object|null`,
			description: `Read the nested host camera into the board. Null when the host has no view.`,
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Default: list + markers are limited to the current map viewport (listInView / mapInView) so large datasets do not overwhelm the page. Providers: openstreetmap | leaflet | openlayers | google (tags: ui-map-openstreetmap | ui-map-leaflet | ui-map-openlayers | ui-map-google) \`mapProvider: 'auto'\` → google when apiKey, leaflet when tileUrl, else OSM.`,
		},
		{
			title: `Engine hooks`,
			body: `Every provider extends MapPhase (map-phase.js). MapPhase boots the engine when loaded turns true or at mount, tears it down on disconnect, watches the host's size, and syncs the overlays at most once a frame. A provider supplies bootMap, teardownMap, onHostResize, syncAllOverlays and fitItemBounds(padding); fitToItems(padding) is the public call. A provider's onConnect calls super.onConnect() first. Every provider reads records through map-geo.js: recordId(item, index) is the id, else the value, else the index; recordPosition(item) is the point from the item, its position or its coords; latLngPath(path) keeps the readable points of a path as { lat, lng }.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-01`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c0e2946d6725d716e8bd95d1c7babe031af8c8248961e7534ad5eb00efc900cb`,
			'index.css': `1bd9ba26a5ada71072387bb791a53fa1406a9fc9921b399188f2fad2c6e15ede`,
			'index.js': `5b73c122f1cac39d8c707844613804c7e097d925f6d42fa996e82983678bfa7f`,
			'manifest.js': `0b99ae74e9fd7312c7e5b6b2a41142a9c0c15bd252b1632eadee24bf79d6a09c`,
		},
	},
};
export default manifest;
