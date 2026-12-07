<i0-component-readme name="map-opensky" tag="ui-map-opensky" version="1.0.2">

# map-opensky — `ui-map-opensky`

| Field | Value |
| --- | --- |
| **Tag** | `ui-map-opensky` |
| **Class** | `UIMapOpensky` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A map host that can draw live aircraft next to the page's own markers. It stays unloaded until it is on screen.

## Installation / Usage

### Basic

```html
<ui-map-opensky
  .state.center=${this.state.center}
  .state.zoom=${8}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map-opensky:select=${this.handleSelect}></ui-map-opensky>
```

```js
// map-opensky:select detail.data is id, item, index.
// The page supplies the traffic account. This example leaves it empty.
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
      lat: 51.47,
      lng: -0.45,
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}
```

## Examples

### Places only

```html
<ui-map-opensky
  .state.center=${this.state.center}
  .state.zoom=${8}
  .state.showTraffic=${false}
  .state.items=${this.state.places}></ui-map-opensky>
```

```js
static state = {
  center: {
    lat: 51.47,
    lng: -0.46,
  },
  places: [
    {
      id: 'ada',
      label: 'Ada',
      lat: 51.47,
      lng: -0.45,
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `center` | object | `{ lat: 20, lng: 0 }` | Camera center, { lat, lng }.<br>`lat` number — Latitude.<br>`lng` number — Longitude. |
| `zoom` | number | `2` | Camera zoom. |
| `tileAttribution` | string | `the tile credit and the aircraft credit` | Credit shown on the map. |
| `items` | array | `[]` | The page's markers. Each needs lat and lng, or position, plus id and label. Aircraft are separate.<br>`id?` string — The record key. The index is used when it is absent.<br>`value?` string — The key when id is absent.<br>`lat?` number — Latitude. Used when position and coords are absent.<br>`lng?` number — Longitude. Used when position and coords are absent.<br>`position?` object — A { lat, lng } used when the record itself has no lat and lng.<br>`coords?` object — A { lat, lng } used when position is absent.<br>`label?` string — The name. The pin title and the popup use it.<br>`description?` string — A second line. The popup uses it when info is empty.<br>`info?` string — Popup HTML. Empty falls back to the label.<br>`active?` boolean — Draws the pin as the selected one.<br>`heading?` number — Degrees for a heading arrow.<br>`iconColor?` string — The arrow fill.<br>`marker?` string — plane draws the aircraft glyph.<br>`kind?` string — aircraft draws the aircraft glyph.<br>`opacity?` number — The pin opacity. Empty is 1.<br>`draggable?` boolean — The pin can be dragged.<br>`icon?` string — plane draws the aircraft glyph. |
| `emptyLabel` | string | `'OpenSky Network'` | Status label before the map is ready. |
| `showTraffic` | boolean | `true` | Draws live aircraft inside the camera. False keeps only items. |
| `pollMs` | number | `12000` | How often aircraft are requested, in milliseconds, once the map is up and on screen. |
| `maxTraffic` | number | `400` | Cap on aircraft markers. |
| `trafficItems` | array | `[]` | Written from the aircraft feed. A page does not bind it.<br>`id?` string — The place key. icao24, then callsign, then the index, when it is absent.<br>`lat?` number — Latitude. position or coords can carry it instead.<br>`lng?` number — Longitude. position or coords can carry it instead.<br>`position?` object — A { lat, lng } used when lat and lng are absent.<br>`coords?` object — A { lat, lng } used when position is absent.<br>`label?` string — The name. callsign, name, or title is used when it is absent.<br>`kind?` string — The kind key. Empty is default.<br>`marker?` string — The pin glyph. The kind supplies it when this is empty.<br>`tone?` string — The pin tone. The kind supplies it when this is empty.<br>`heading?` number — Degrees. The host arrow uses it.<br>`description?` string — A second line, also the list meta when meta is empty.<br>`meta?` string — The list row second line.<br>`name?` string — A label fallback.<br>`title?` string — A label fallback.<br>`callsign?` string — A label and id fallback.<br>`icao24?` string — An id fallback. |
| `trafficLoading` | boolean | `false` | Written while an aircraft request is in flight. A page does not bind it. |
| `trafficError` | string | `''` | Written when an aircraft request fails. A page does not bind it. |
| `trafficUpdated` | number | `0` | Written as the time of the last aircraft payload. A page does not bind it. |
| `apiUser` | string | `''` | The page supplies the traffic account name. Leave it empty here. |
| `apiPassword` | string | `''` | The page supplies the traffic account password. Leave it empty here. |

## Events

| Name | Data |
| --- | --- |
| `map-opensky:view` | `center: object, zoom: number, width: number, height: number, bounds: object` |
| `map-opensky:error` | `message: string, errKind: string` |
| `map-opensky:ready` | `center: object, zoom: number` |
| `map-opensky:click` | `lat: number, lng: number` |
| `map-opensky:idle` | `center: object, zoom: number, bounds: object, width: number, height: number` |
| `map-opensky:select` | `id: string, item: object, index: number` |
| `map-opensky:traffic` | `items: array, count: number, bounds: object, recovered: boolean` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `getMapView()` | `object\|null` | The live camera and the container size, or null when the map is not ready. |
| `panTo(target)` | `boolean` | Move the camera to a point. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `flyTo(target, zoom?)` | `boolean` | Move the camera to a point at zoom. zoom keeps the current zoom when absent. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords.<br>`zoom?` number — The zoom to land on. |
| `setCenter(target)` | `boolean` | Set the camera center and remember it. False when the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `setZoom(zoom)` | `boolean` | Set the zoom and remember it. False when zoom is not a finite number.<br>`zoom` number — The zoom to set. |
| `refreshTraffic()` | `Promise` | Load aircraft in the current view. A hidden map, or one with traffic off, returns at once. |
| `openInOpensky()` | `string` | Open the OpenSky map in a new tab. Returns the address. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--leaflet-tile-filter` | `none` | Filter applied to the tiles. none leaves them unfiltered. |

</i0-component-readme>
