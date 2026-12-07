<i0-component-readme name="map" tag="ui-map" version="1.0.11">

# map — `ui-map`

| Field | Value |
| --- | --- |
| **Tag** | `ui-map` |
| **Class** | `UIMap` |
| **Version** | 1.0.11 |
| **Author** | Universal Web |
| **Date** | 2026-12-01 |

A list of places beside a map. A row selects a place and can show its detail.

## Installation / Usage

### Basic

```html
<ui-map
  .state.heading=${'Sites'}
  .state.center=${this.state.center}
  .state.zoom=${8}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map:select=${this.handleSelect}></ui-map>
```

```js
// map:select detail.data is id, item, index, kind.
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
}
```

## Examples

### Select

```html
<button type="button" @click=${this.handlePick}>Select Ada</button>
<ui-map
  .state.center=${this.state.center}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map:select=${this.handleSelect}></ui-map>
```

```js
// map:select detail.data is id, item, index, kind.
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
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `mapProvider` | string | `'auto'` | auto uses google when apiKey is set, leaflet when tileUrl is set, and otherwise openstreetmap. osm is openstreetmap. ol is openlayers. gmaps, google-map and google-maps are google. open-sky and opensky-network are opensky. A map- name is that host. Any other word is auto.<br>Values: `'auto'`, `'openstreetmap'`, `'leaflet'`, `'openlayers'`, `'google'`, `'opensky'` |
| `mapLayer` | string | `'standard'` | Tile preset forwarded to the default host. Empty is standard. Any other word is standard.<br>Values: `'standard'`, `'humanitarian'`, `'cyclosm'`, `'topo'` |
| `tileUrl` | string | `''` | Tile address for the tile host. Empty keeps auto on the default host. |
| `tileAttribution` | string | `''` | Credit line forwarded with tileUrl. |
| `apiKey` | string | `''` | The page supplies this for the keyed host. Empty leaves that host unloaded. |
| `mapId` | string | `''` | Map id forwarded to the keyed host. |
| `center` | object | `{ lat: 51.47, lng: -0.46 }` | Camera center, { lat, lng }.<br>`lat` number — Latitude.<br>`lng` number — Longitude. |
| `zoom` | number | `8` | Camera zoom. |
| `heading` | string | `''` | Title in the toolbar. Empty shows Map. |
| `listHeading` | string | `'Items'` | Title above the side list. |
| `showList` | boolean | `true` | Shows the side list. |
| `showDetail` | boolean | `true` | Shows the detail for the selected place. |
| `listInView` | boolean | `true` | The list keeps places inside the camera. False lists every place. With no camera yet, the full list is kept. |
| `mapInView` | boolean | `true` | Markers keep places inside the camera. False sends every place to the host. |
| `viewPad` | number | `0.08` | Extra fraction of the camera span when testing in-view. |
| `viewBounds` | object | `null` | Camera bounds { north, south, east, west }. Written from the host. A page may set it.<br>`north` number — The north edge.<br>`south` number — The south edge.<br>`east` number — The east edge.<br>`west` number — The west edge. |
| `itemTotal` | number | `0` | Written as the count of normalized places. A page does not bind it. |
| `items` | array | `[]` | Places. Each needs lat and lng, or position, or coords, plus id, label, and kind. A place with no position is dropped.<br>`id?` string — The place key. icao24, then callsign, then the index, when it is absent.<br>`lat?` number — Latitude. position or coords can carry it instead.<br>`lng?` number — Longitude. position or coords can carry it instead.<br>`position?` object — A { lat, lng } used when lat and lng are absent.<br>`coords?` object — A { lat, lng } used when position is absent.<br>`label?` string — The name. callsign, name, or title is used when it is absent.<br>`kind?` string — The kind key. Empty is default.<br>`marker?` string — The pin glyph. The kind supplies it when this is empty.<br>`tone?` string — The pin tone. The kind supplies it when this is empty.<br>`heading?` number — Degrees. The host arrow uses it.<br>`description?` string — A second line, also the list meta when meta is empty.<br>`meta?` string — The list row second line.<br>`name?` string — A label fallback.<br>`title?` string — A label fallback.<br>`callsign?` string — A label and id fallback.<br>`icao24?` string — An id fallback. |
| `listItems` | array | `[]` | Written for the side list. A page does not bind it.<br>`id` string — The place key.<br>`label` string — The row name.<br>`kind` string — The kind key.<br>`kindLabel` string — The kind name.<br>`meta` string — The second line.<br>`active` boolean — The selected row.<br>`lat` number — Latitude.<br>`lng` number — Longitude. |
| `mapItems` | array | `[]` | Written for the host markers, including traffic when present. A page does not bind it.<br>`id` string — The pin key.<br>`lat` number — Latitude.<br>`lng` number — Longitude.<br>`label` string — The name.<br>`description?` string — The popup second line.<br>`heading?` number — Degrees for the arrow. Null draws none.<br>`marker` string — The glyph. plane is drawn as aircraft.<br>`kind` string — aircraft when the marker is a plane.<br>`active` boolean — The selected pin.<br>`iconColor` string — The arrow fill.<br>`tone` string — The pin tone. |
| `userMapItems` | array | `[]` | Written from items for the traffic host. A page does not bind it.<br>`id` string — The pin key.<br>`lat` number — Latitude.<br>`lng` number — Longitude.<br>`label` string — The name.<br>`description?` string — The popup second line.<br>`heading?` number — Degrees for the arrow. Null draws none.<br>`marker` string — The glyph. plane is drawn as aircraft.<br>`kind` string — aircraft when the marker is a plane.<br>`active` boolean — The selected pin.<br>`iconColor` string — The arrow fill.<br>`tone` string — The pin tone. |
| `trafficItems` | array | `[]` | Written from the traffic host. A page does not bind it.<br>`id?` string — The place key. icao24, then callsign, then the index, when it is absent.<br>`lat?` number — Latitude. position or coords can carry it instead.<br>`lng?` number — Longitude. position or coords can carry it instead.<br>`position?` object — A { lat, lng } used when lat and lng are absent.<br>`coords?` object — A { lat, lng } used when position is absent.<br>`label?` string — The name. callsign, name, or title is used when it is absent.<br>`kind?` string — The kind key. Empty is default.<br>`marker?` string — The pin glyph. The kind supplies it when this is empty.<br>`tone?` string — The pin tone. The kind supplies it when this is empty.<br>`heading?` number — Degrees. The host arrow uses it.<br>`description?` string — A second line, also the list meta when meta is empty.<br>`meta?` string — The list row second line.<br>`name?` string — A label fallback.<br>`title?` string — A label fallback.<br>`callsign?` string — A label and id fallback.<br>`icao24?` string — An id fallback. |
| `openskyPollMs` | number | `12000` | How often the traffic host asks for aircraft, in milliseconds. |
| `openskyShowTraffic` | boolean | `true` | The traffic host draws aircraft. |
| `openskyApiUser` | string | `''` | The page supplies the traffic account name. Leave it empty here. |
| `openskyApiPassword` | string | `''` | The page supplies the traffic account password. Leave it empty here. |
| `kinds` | object | `the built-in set` | Kind registry. Each entry is { label, marker, tone, fields?, detailTag?, metaKeys? }.<br>`label?` string — The kind name. Empty keeps the default.<br>`marker?` string — The pin glyph. Empty keeps the default.<br>`tone?` string — The pin tone. Empty keeps the default.<br>`fields?` array — Detail keys, each a string or { key, label }.<br>`detailTag?` string — A detail component tag. Empty draws the pair grid.<br>`metaKeys?` array — Keys for the list second line. fields is used when this is absent. |
| `detailPairs` | array | `[]` | Written for the generic detail grid. A page does not bind it.<br>`label` string — The pair name.<br>`value` string — The pair text.<br>`key` string — The item key the value came from. |
| `activeIndex` | string | `''` | Id of the selected place. A list press writes it and emits map:select. |
| `flyOnSelect` | boolean | `true` | A list press moves the camera to that place. |
| `loader` | function | `null` | Called for a fresh item payload. Null uses items and endpoint. |
| `endpoint` | string | `''` | Address fetched for items when loader is null. Empty skips the fetch. |
| `pollMs` | number | `0` | 0 fetches once when a loader or endpoint is set. A positive number repeats. |
| `loading` | boolean | `false` | Written while a fetch is in flight. A page does not bind it. |
| `errorMessage` | string | `''` | Written when a fetch fails. A page does not bind it. |
| `lastUpdated` | number | `0` | Written as the time of the last successful fetch. A page does not bind it. |
| `fitItems` | boolean | `false` | The host frames every marker. Off leaves the camera where center and zoom put it. |
| `lazy` | boolean | `true` | True waits until the board is on screen before mounting the host. |
| `loaded` | boolean | `false` | False shows the placeholder. True mounts the host. Becoming visible sets this. |

## Events

| Name | Data |
| --- | --- |
| `map:error` | `message: string, errKind: string` |
| `map:change` | `items: array, count: number` |
| `map:view` | `bounds: object, center: object, zoom: number` |
| `map:select` | `id: string, item: object, index: number, kind: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `goTo(target, zoom?)` | `boolean` | Pan or fly the nested map to a point. False when the point is missing or no host is mounted.<br>`target` object — A { lat, lng }, or a record with position or coords.<br>`zoom?` number — The zoom to land on. Empty keeps the host zoom. |
| `goToItem(idOrItem, zoom?)` | `boolean` | Select an item and fly to it. False when the item is missing.<br>`idOrItem` string\|object — An item id, or an item.<br>`zoom?` number — The zoom to land on. |
| `getMapHost()` | `object\|null` | The mounted engine, or null when none is in the tree. |
| `captureCameraFromHost()` | `object\|null` | Read the nested host camera into the board. Null when the host has no view. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--map-panel-bg` | `color-mix(in oklab, var(--background-body) 92%, transparent)` | Fill of the board frame. |

## Notes

Default: list + markers are limited to the current map viewport (listInView / mapInView) so large datasets do not overwhelm the page. Providers: openstreetmap | leaflet | openlayers | google (tags: ui-map-openstreetmap | ui-map-leaflet | ui-map-openlayers | ui-map-google) `mapProvider: 'auto'` → google when apiKey, leaflet when tileUrl, else OSM.

## Engine hooks

Every provider extends MapPhase (map-phase.js). MapPhase boots the engine when loaded turns true or at mount, tears it down on disconnect, watches the host's size, and syncs the overlays at most once a frame. A provider supplies bootMap, teardownMap, onHostResize, syncAllOverlays and fitItemBounds(padding); fitToItems(padding) is the public call. A provider's onConnect calls super.onConnect() first. Every provider reads records through map-geo.js: recordId(item, index) is the id, else the value, else the index; recordPosition(item) is the point from the item, its position or its coords; latLngPath(path) keeps the readable points of a path as { lat, lng }.

</i0-component-readme>
