<i0-component-readme name="map-google" tag="ui-map-google" version="1.0.13">

# map-google — `ui-map-google`

| Field | Value |
| --- | --- |
| **Tag** | `ui-map-google` |
| **Class** | `UIMapGoogle` |
| **Version** | 1.0.13 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A map host for markers, shapes, and routes. The page supplies apiKey. Empty leaves the host unloaded.

## Installation / Usage

### Basic

```html
<ui-map-google
  .state.center=${this.state.center}
  .state.zoom=${8}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map-google:select=${this.handleSelect}></ui-map-google>
```

```js
// map-google:select detail.data is id, item, index.
// The page supplies apiKey. This example leaves it empty.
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

### Select

```html
<button type="button" @click=${this.handlePick}>Select Ada</button>
<ui-map-google
  .state.center=${this.state.center}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map-google:select=${this.handleSelect}></ui-map-google>
```

```js
// map-google:select detail.data is id, item, index.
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
| `apiKey` | string | `''` | The page supplies this. Empty leaves the host unloaded and does not request a script. |
| `mapId` | string | `'DEMO_MAP_ID'` | Map id sent with the key. The placeholder is not a credential. |
| `version` | string | `'weekly'` | Script version channel. |
| `language` | string | `''` | Language passed to the script. Empty uses the default. |
| `region` | string | `''` | Region passed to the script. Empty uses the default. |
| `libraries` | Array<string> | `['maps', 'marker', 'geometry']` | Libraries requested with the script. |
| `center` | object | `{ lat: 20, lng: 0 }` | Camera center, { lat, lng }.<br>`lat` number — Latitude.<br>`lng` number — Longitude. |
| `zoom` | number | `2` | Camera zoom. |
| `minZoom` | number | `0` | Closest zoom-out. |
| `maxZoom` | number | `22` | Closest zoom-in. |
| `heading` | number | `0` | Camera heading in degrees. |
| `tilt` | number | `0` | Camera tilt in degrees. |
| `mapTypeId` | string | `'roadmap'` | Any other word is roadmap.<br>Values: `'roadmap'`, `'satellite'`, `'hybrid'`, `'terrain'` |
| `gestureHandling` | string | `'auto'` | How drag and scroll share the camera. |
| `disableDefaultUi` | boolean | `false` | True hides the default controls. |
| `zoomControl` | boolean | `true` | Shows the zoom control. |
| `mapTypeControl` | boolean | `true` | Shows the map-type control. |
| `streetViewControl` | boolean | `true` | Shows the street-level control. |
| `fullscreenControl` | boolean | `true` | Shows the fullscreen control. |
| `scaleControl` | boolean | `false` | Shows the scale bar. |
| `rotateControl` | boolean | `false` | Shows the rotate control. |
| `clickableIcons` | boolean | `true` | Place icons on the base map can be clicked. |
| `draggable` | boolean | `true` | The camera can be dragged. |
| `keyboardShortcuts` | boolean | `true` | Keyboard camera keys are on. |
| `scrollwheel` | boolean | `true` | The wheel zooms. |
| `colorScheme` | string | `''` | Color scheme passed to the map. Empty uses the default. |
| `items` | array | `[]` | Markers. Each needs lat and lng, or position, plus id and label.<br>`id?` string — The record key. The index is used when it is absent.<br>`value?` string — The key when id is absent.<br>`lat?` number — Latitude. Used when position and coords are absent.<br>`lng?` number — Longitude. Used when position and coords are absent.<br>`position?` object — A { lat, lng } used when the record itself has no lat and lng.<br>`coords?` object — A { lat, lng } used when position is absent.<br>`label?` string — The name. The pin title and the popup use it.<br>`description?` string — A second line. The popup uses it when info is empty.<br>`info?` string — Popup HTML. Empty falls back to the label.<br>`active?` boolean — Draws the pin as the selected one.<br>`heading?` number — Degrees for a heading arrow.<br>`iconColor?` string — The arrow fill.<br>`marker?` string — plane draws the aircraft glyph.<br>`kind?` string — aircraft draws the aircraft glyph.<br>`opacity?` number — The pin opacity. Empty is 1.<br>`draggable?` boolean — The pin can be dragged.<br>`pinText?` string — The letters on the default pin. Empty uses the first two letters of the label.<br>`markerLabel?` string — The pin letters when pinText is empty.<br>`icon?` string\|object — An image address, or { url }.<br>`iconScale?` number — The arrow scale. Empty is 4.<br>`iconStroke?` string — The arrow stroke.<br>`zIndex?` number — The pin stack order. |
| `polylines` | array | `[]` | Lines. Each is a path of { lat, lng }.<br>`id?` string — The line key. The index is used when it is absent.<br>`path?` array — Points, each a { lat, lng }. points is the same list.<br>`points?` array — Points when path is absent.<br>`strokeColor?` string — The line colour. Empty is blue.<br>`strokeWeight?` number — The line width. Empty is 3.<br>`strokeOpacity?` number — The line opacity. Empty is 0.9.<br>`geodesic?` boolean — False draws a straight line. Empty follows the curve.<br>`icons?` array — Line icons the map draws along the path.<br>`clickable?` boolean — False ignores presses. Empty takes presses.<br>`zIndex?` number — The stack order. |
| `polygons` | array | `[]` | Polygons. Each is a path of { lat, lng }.<br>`id?` string — The polygon key. The index is used when it is absent.<br>`path?` array — The ring, each point a { lat, lng }.<br>`points?` array — The ring when path is absent.<br>`paths?` array — Rings. The first is used when the host draws one ring.<br>`strokeColor?` string — The outline colour. Empty is indigo.<br>`strokeWeight?` number — The outline width. Empty is 2.<br>`strokeOpacity?` number — The outline opacity. Empty is 0.85.<br>`fillColor?` string — The fill colour. Empty is indigo.<br>`fillOpacity?` number — The fill opacity. Empty is 0.25.<br>`geodesic?` boolean — False draws straight edges.<br>`clickable?` boolean — False ignores presses.<br>`zIndex?` number — The stack order. |
| `circles` | array | `[]` | Circles. Each is a center and a radius.<br>`id?` string — The circle key. The index is used when it is absent.<br>`lat?` number — The center latitude, when center is absent.<br>`lng?` number — The center longitude, when center is absent.<br>`center?` object — A { lat, lng }. The record itself is the center when this is absent.<br>`radius?` number — Meters. Empty is 1000.<br>`strokeColor?` string — The outline colour. Empty is sky.<br>`strokeWeight?` number — The outline width. Empty is 2.<br>`strokeOpacity?` number — The outline opacity. Empty is 0.85.<br>`fillColor?` string — The fill colour. Empty is sky.<br>`fillOpacity?` number — The fill opacity. Empty is 0.18.<br>`clickable?` boolean — False ignores presses.<br>`zIndex?` number — The stack order. |
| `rectangles` | array | `[]` | Rectangles. Each is a bounds.<br>`id?` string — The rectangle key.<br>`bounds?` object — A { north, south, east, west }. The record itself is the bounds when this is absent.<br>`north?` number — The north edge, when bounds is absent.<br>`south?` number — The south edge, when bounds is absent.<br>`east?` number — The east edge, when bounds is absent.<br>`west?` number — The west edge, when bounds is absent.<br>`strokeColor?` string — The outline colour. Empty is amber.<br>`strokeOpacity?` number — The outline opacity. Empty is 0.85.<br>`strokeWeight?` number — The outline width. Empty is 2.<br>`fillColor?` string — The fill colour. Empty is amber.<br>`fillOpacity?` number — The fill opacity. Empty is 0.16.<br>`clickable?` boolean — False ignores presses.<br>`zIndex?` number — The stack order. |
| `routes` | array | `[]` | Routes drawn on the host.<br>`id?` string — The route key.<br>`origin` object\|string — The start.<br>`destination` object\|string — The end.<br>`travelMode?` string — How the route travels. Empty is driving.<br>`waypoints?` array — Stops between the ends.<br>`optimizeWaypoints?` boolean — Reorder the stops.<br>`provideRouteAlternatives?` boolean — Ask for more than one route.<br>`avoidFerries?` boolean — Stay off ferries.<br>`avoidHighways?` boolean — Stay off highways.<br>`avoidTolls?` boolean — Stay off toll roads.<br>`suppressMarkers?` boolean — Draw the line without the route pins.<br>`polylineOptions?` object — Options for the route line.<br>`preserveViewport?` boolean — Keep the camera where it is. |
| `layers` | object | `{ traffic: false, transit: false, bicycling: false }` | Which extra base layers are on.<br>`traffic?` boolean — The traffic layer.<br>`transit?` boolean — The transit layer.<br>`bicycling?` boolean — The bicycling layer. |
| `fitItems` | boolean | `false` | Frame the markers. |
| `cluster` | boolean | `false` | Group nearby markers. |
| `clusterMaxZoom` | number | `14` | Zoom at which clustered markers split. |
| `activeIndex` | string | `''` | Id of the selected marker. A marker press writes it and emits map-google:select. |
| `showInfo` | boolean | `true` | A selected marker with a label opens an info window. |
| `loading` | boolean | `false` | Written while the host is booting. A page does not bind it. |
| `errorMessage` | string | `''` | The host writes it when the map cannot boot. A page does not bind it. |
| `ready` | boolean | `false` | Written when the map instance exists. A page does not bind it. |
| `emptyLabel` | string | `'Map'` | Status label before the map is ready. |
| `lazy` | boolean | `true` | True waits until the host is on screen. |
| `loaded` | boolean | `false` | False shows the status face. True boots the host. Becoming visible sets this. |

## Events

| Name | Data |
| --- | --- |
| `map-google:view` | `center: object, zoom: number, width: number, height: number, bounds: object` |
| `map-google:error` | `message: string, errKind: string` |
| `map-google:ready` | `center: object, zoom: number` |
| `map-google:click` | `lat: number, lng: number` |
| `map-google:idle` | `center: object, zoom: number, bounds: object, width: number, height: number` |
| `map-google:bounds-change` | `bounds: object` |
| `map-google:select` | `id: string, item: object, index: number` |
| `map-google:marker-drag` | `id: string, item: object, lat: number, lng: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `getMap()` | `object\|null` | The Google map, or null before it boots. |
| `getMapView()` | `object\|null` | The live camera and the container size, or null when the map is not ready. |
| `panTo(target)` | `boolean` | Move the camera to a point. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `flyTo(target, zoom?)` | `boolean` | Move the camera to a point at zoom. zoom keeps the current zoom when absent. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords.<br>`zoom?` number — The zoom to land on. |
| `setCenter(target)` | `boolean` | Set the camera center and remember it. False when the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `setZoom(zoom)` | `boolean` | Set the zoom and remember it. False when zoom is not a finite number.<br>`zoom` number — The zoom to set. |
| `fitBounds(boundsLike, padding?)` | `boolean` | Move the camera so a bounds is in view. padding is px, 48 when absent. False when the map is not ready.<br>`boundsLike` object — A bounds the map can read.<br>`padding?` number — Inset in px. Empty is 48. |
| `geocode(address)` | `Promise` | Search an address. The promise is { ok, results } or { ok: false, errKind, message }.<br>`address` string — The address to search. |
| `reverseGeocode(target)` | `Promise` | Search a point. The promise matches geocode.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `bootMap()` | `Promise` | Load the Maps script for the api key and build the map. A missing key sets the error and returns. A map already live on that key stays. |

## Notes

Two-way selection: write `activeIndex` (item id) to pan/highlight; a marker `gmp-click` emits `map-google:select`. A draggable pin emits `map-google:marker-drag` from `gmp-dragend`. `mapId` defaults to `DEMO_MAP_ID` (Google's sample vector map and its demo watermark). Production sets `mapId` to its own Cloud map id. Styling comes from the map style tied to the mapId. An item `icon` string, or an object with `url`, is the marker image and wins over a heading arrow. The arrow wins over the default pin. Marker items take icon (an image URL), heading with iconScale/iconColor/iconStroke, pinText/markerLabel, opacity, draggable, and zIndex. Full escape hatch via `getMap()` / `getGoogle()`.

</i0-component-readme>
