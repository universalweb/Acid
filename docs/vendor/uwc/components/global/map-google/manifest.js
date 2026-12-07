/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `map-google`,
	tag: `ui-map-google`,
	className: `UIMapGoogle`,
	dirName: `map-google`,
	version: `1.0.13`,
	description: `A map host for markers, shapes, and routes. The page supplies apiKey. Empty leaves the host unloaded.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-map-google
  .state.center=\${this.state.center}
  .state.zoom=\${8}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map-google:select=\${this.handleSelect}></ui-map-google>`,
			js: `// map-google:select detail.data is id, item, index.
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
}`,
		},
		{
			title: `Select`,
			html: `<button type="button" @click=\${this.handlePick}>Select Ada</button>
<ui-map-google
  .state.center=\${this.state.center}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map-google:select=\${this.handleSelect}></ui-map-google>`,
			js: `// map-google:select detail.data is id, item, index.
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
}`,
		},
	],
	attributes: [
		{
			name: `apiKey`,
			type: `string`,
			default: `''`,
			description: `The page supplies this. Empty leaves the host unloaded and does not request a script.`,
		},
		{
			name: `mapId`,
			type: `string`,
			default: `'DEMO_MAP_ID'`,
			description: `Map id sent with the key. The placeholder is not a credential.`,
		},
		{
			name: `version`,
			type: `string`,
			default: `'weekly'`,
			description: `Script version channel.`,
		},
		{
			name: `language`,
			type: `string`,
			default: `''`,
			description: `Language passed to the script. Empty uses the default.`,
		},
		{
			name: `region`,
			type: `string`,
			default: `''`,
			description: `Region passed to the script. Empty uses the default.`,
		},
		{
			name: `libraries`,
			type: `Array<string>`,
			default: `['maps', 'marker', 'geometry']`,
			description: `Libraries requested with the script.`,
		},
		{
			name: `center`,
			type: `object`,
			default: `{ lat: 20, lng: 0 }`,
			description: `Camera center, { lat, lng }.`,
			sample: {
				lat: 37.77,
				lng: -122.42,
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
			default: `2`,
			sample: 12,
			description: `Camera zoom.`,
		},
		{
			name: `minZoom`,
			type: `number`,
			default: `0`,
			description: `Closest zoom-out.`,
		},
		{
			name: `maxZoom`,
			type: `number`,
			default: `22`,
			description: `Closest zoom-in.`,
		},
		{
			name: `heading`,
			type: `number`,
			default: `0`,
			description: `Camera heading in degrees.`,
		},
		{
			name: `tilt`,
			type: `number`,
			default: `0`,
			description: `Camera tilt in degrees.`,
		},
		{
			name: `mapTypeId`,
			type: `string`,
			default: `'roadmap'`,
			values: [
				`roadmap`,
				`satellite`,
				`hybrid`,
				`terrain`,
			],
			description: `Any other word is roadmap.`,
		},
		{
			name: `gestureHandling`,
			type: `string`,
			default: `'auto'`,
			description: `How drag and scroll share the camera.`,
		},
		{
			name: `disableDefaultUi`,
			type: `boolean`,
			default: `false`,
			description: `True hides the default controls.`,
		},
		{
			name: `zoomControl`,
			type: `boolean`,
			default: `true`,
			description: `Shows the zoom control.`,
		},
		{
			name: `mapTypeControl`,
			type: `boolean`,
			default: `true`,
			description: `Shows the map-type control.`,
		},
		{
			name: `streetViewControl`,
			type: `boolean`,
			default: `true`,
			description: `Shows the street-level control.`,
		},
		{
			name: `fullscreenControl`,
			type: `boolean`,
			default: `true`,
			description: `Shows the fullscreen control.`,
		},
		{
			name: `scaleControl`,
			type: `boolean`,
			default: `false`,
			description: `Shows the scale bar.`,
		},
		{
			name: `rotateControl`,
			type: `boolean`,
			default: `false`,
			description: `Shows the rotate control.`,
		},
		{
			name: `clickableIcons`,
			type: `boolean`,
			default: `true`,
			description: `Place icons on the base map can be clicked.`,
		},
		{
			name: `draggable`,
			type: `boolean`,
			default: `true`,
			description: `The camera can be dragged.`,
		},
		{
			name: `keyboardShortcuts`,
			type: `boolean`,
			default: `true`,
			description: `Keyboard camera keys are on.`,
		},
		{
			name: `scrollwheel`,
			type: `boolean`,
			default: `true`,
			description: `The wheel zooms.`,
		},
		{
			name: `colorScheme`,
			type: `string`,
			default: `''`,
			description: `Color scheme passed to the map. Empty uses the default.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Markers. Each needs lat and lng, or position, plus id and label.`,
			sample: [
				{
					id: `ferry`,
					lat: 37.7955,
					lng: -122.3937,
					label: `Ferry`,
				},
				{
					id: `bridge`,
					lat: 37.8199,
					lng: -122.4783,
					label: `GGB`,
				},
				{
					id: `park`,
					lat: 37.7694,
					lng: -122.4862,
					label: `Park`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The record key. The index is used when it is absent.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The key when id is absent.`,
				},
				{
					name: `lat`,
					type: `number`,
					optional: true,
					description: `Latitude. Used when position and coords are absent.`,
				},
				{
					name: `lng`,
					type: `number`,
					optional: true,
					description: `Longitude. Used when position and coords are absent.`,
				},
				{
					name: `position`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when the record itself has no lat and lng.`,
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
					description: `The name. The pin title and the popup use it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line. The popup uses it when info is empty.`,
				},
				{
					name: `info`,
					type: `string`,
					optional: true,
					description: `Popup HTML. Empty falls back to the label.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `Draws the pin as the selected one.`,
				},
				{
					name: `heading`,
					type: `number`,
					optional: true,
					description: `Degrees for a heading arrow.`,
				},
				{
					name: `iconColor`,
					type: `string`,
					optional: true,
					description: `The arrow fill.`,
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `plane draws the aircraft glyph.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `aircraft draws the aircraft glyph.`,
				},
				{
					name: `opacity`,
					type: `number`,
					optional: true,
					description: `The pin opacity. Empty is 1.`,
				},
				{
					name: `draggable`,
					type: `boolean`,
					optional: true,
					description: `The pin can be dragged.`,
				},
				{
					name: `pinText`,
					type: `string`,
					optional: true,
					description: `The letters on the default pin. Empty uses the first two letters of the label.`,
				},
				{
					name: `markerLabel`,
					type: `string`,
					optional: true,
					description: `The pin letters when pinText is empty.`,
				},
				{
					name: `icon`,
					type: `string|object`,
					optional: true,
					description: `An image address, or { url }.`,
				},
				{
					name: `iconScale`,
					type: `number`,
					optional: true,
					description: `The arrow scale. Empty is 4.`,
				},
				{
					name: `iconStroke`,
					type: `string`,
					optional: true,
					description: `The arrow stroke.`,
				},
				{
					name: `zIndex`,
					type: `number`,
					optional: true,
					description: `The pin stack order.`,
				},
			],
		},
		{
			name: `polylines`,
			type: `array`,
			default: `[]`,
			description: `Lines. Each is a path of { lat, lng }.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The line key. The index is used when it is absent.`,
				},
				{
					name: `path`,
					type: `array`,
					optional: true,
					description: `Points, each a { lat, lng }. points is the same list.`,
				},
				{
					name: `points`,
					type: `array`,
					optional: true,
					description: `Points when path is absent.`,
				},
				{
					name: `strokeColor`,
					type: `string`,
					optional: true,
					description: `The line colour. Empty is blue.`,
				},
				{
					name: `strokeWeight`,
					type: `number`,
					optional: true,
					description: `The line width. Empty is 3.`,
				},
				{
					name: `strokeOpacity`,
					type: `number`,
					optional: true,
					description: `The line opacity. Empty is 0.9.`,
				},
				{
					name: `geodesic`,
					type: `boolean`,
					optional: true,
					description: `False draws a straight line. Empty follows the curve.`,
				},
				{
					name: `icons`,
					type: `array`,
					optional: true,
					description: `Line icons the map draws along the path.`,
				},
				{
					name: `clickable`,
					type: `boolean`,
					optional: true,
					description: `False ignores presses. Empty takes presses.`,
				},
				{
					name: `zIndex`,
					type: `number`,
					optional: true,
					description: `The stack order.`,
				},
			],
		},
		{
			name: `polygons`,
			type: `array`,
			default: `[]`,
			description: `Polygons. Each is a path of { lat, lng }.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The polygon key. The index is used when it is absent.`,
				},
				{
					name: `path`,
					type: `array`,
					optional: true,
					description: `The ring, each point a { lat, lng }.`,
				},
				{
					name: `points`,
					type: `array`,
					optional: true,
					description: `The ring when path is absent.`,
				},
				{
					name: `paths`,
					type: `array`,
					optional: true,
					description: `Rings. The first is used when the host draws one ring.`,
				},
				{
					name: `strokeColor`,
					type: `string`,
					optional: true,
					description: `The outline colour. Empty is indigo.`,
				},
				{
					name: `strokeWeight`,
					type: `number`,
					optional: true,
					description: `The outline width. Empty is 2.`,
				},
				{
					name: `strokeOpacity`,
					type: `number`,
					optional: true,
					description: `The outline opacity. Empty is 0.85.`,
				},
				{
					name: `fillColor`,
					type: `string`,
					optional: true,
					description: `The fill colour. Empty is indigo.`,
				},
				{
					name: `fillOpacity`,
					type: `number`,
					optional: true,
					description: `The fill opacity. Empty is 0.25.`,
				},
				{
					name: `geodesic`,
					type: `boolean`,
					optional: true,
					description: `False draws straight edges.`,
				},
				{
					name: `clickable`,
					type: `boolean`,
					optional: true,
					description: `False ignores presses.`,
				},
				{
					name: `zIndex`,
					type: `number`,
					optional: true,
					description: `The stack order.`,
				},
			],
		},
		{
			name: `circles`,
			type: `array`,
			default: `[]`,
			description: `Circles. Each is a center and a radius.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The circle key. The index is used when it is absent.`,
				},
				{
					name: `lat`,
					type: `number`,
					optional: true,
					description: `The center latitude, when center is absent.`,
				},
				{
					name: `lng`,
					type: `number`,
					optional: true,
					description: `The center longitude, when center is absent.`,
				},
				{
					name: `center`,
					type: `object`,
					optional: true,
					description: `A { lat, lng }. The record itself is the center when this is absent.`,
				},
				{
					name: `radius`,
					type: `number`,
					optional: true,
					description: `Meters. Empty is 1000.`,
				},
				{
					name: `strokeColor`,
					type: `string`,
					optional: true,
					description: `The outline colour. Empty is sky.`,
				},
				{
					name: `strokeWeight`,
					type: `number`,
					optional: true,
					description: `The outline width. Empty is 2.`,
				},
				{
					name: `strokeOpacity`,
					type: `number`,
					optional: true,
					description: `The outline opacity. Empty is 0.85.`,
				},
				{
					name: `fillColor`,
					type: `string`,
					optional: true,
					description: `The fill colour. Empty is sky.`,
				},
				{
					name: `fillOpacity`,
					type: `number`,
					optional: true,
					description: `The fill opacity. Empty is 0.18.`,
				},
				{
					name: `clickable`,
					type: `boolean`,
					optional: true,
					description: `False ignores presses.`,
				},
				{
					name: `zIndex`,
					type: `number`,
					optional: true,
					description: `The stack order.`,
				},
			],
		},
		{
			name: `rectangles`,
			type: `array`,
			default: `[]`,
			description: `Rectangles. Each is a bounds.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The rectangle key.`,
				},
				{
					name: `bounds`,
					type: `object`,
					optional: true,
					description: `A { north, south, east, west }. The record itself is the bounds when this is absent.`,
				},
				{
					name: `north`,
					type: `number`,
					optional: true,
					description: `The north edge, when bounds is absent.`,
				},
				{
					name: `south`,
					type: `number`,
					optional: true,
					description: `The south edge, when bounds is absent.`,
				},
				{
					name: `east`,
					type: `number`,
					optional: true,
					description: `The east edge, when bounds is absent.`,
				},
				{
					name: `west`,
					type: `number`,
					optional: true,
					description: `The west edge, when bounds is absent.`,
				},
				{
					name: `strokeColor`,
					type: `string`,
					optional: true,
					description: `The outline colour. Empty is amber.`,
				},
				{
					name: `strokeOpacity`,
					type: `number`,
					optional: true,
					description: `The outline opacity. Empty is 0.85.`,
				},
				{
					name: `strokeWeight`,
					type: `number`,
					optional: true,
					description: `The outline width. Empty is 2.`,
				},
				{
					name: `fillColor`,
					type: `string`,
					optional: true,
					description: `The fill colour. Empty is amber.`,
				},
				{
					name: `fillOpacity`,
					type: `number`,
					optional: true,
					description: `The fill opacity. Empty is 0.16.`,
				},
				{
					name: `clickable`,
					type: `boolean`,
					optional: true,
					description: `False ignores presses.`,
				},
				{
					name: `zIndex`,
					type: `number`,
					optional: true,
					description: `The stack order.`,
				},
			],
		},
		{
			name: `routes`,
			type: `array`,
			default: `[]`,
			description: `Routes drawn on the host.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The route key.`,
				},
				{
					name: `origin`,
					type: `object|string`,
					description: `The start.`,
				},
				{
					name: `destination`,
					type: `object|string`,
					description: `The end.`,
				},
				{
					name: `travelMode`,
					type: `string`,
					optional: true,
					description: `How the route travels. Empty is driving.`,
				},
				{
					name: `waypoints`,
					type: `array`,
					optional: true,
					description: `Stops between the ends.`,
				},
				{
					name: `optimizeWaypoints`,
					type: `boolean`,
					optional: true,
					description: `Reorder the stops.`,
				},
				{
					name: `provideRouteAlternatives`,
					type: `boolean`,
					optional: true,
					description: `Ask for more than one route.`,
				},
				{
					name: `avoidFerries`,
					type: `boolean`,
					optional: true,
					description: `Stay off ferries.`,
				},
				{
					name: `avoidHighways`,
					type: `boolean`,
					optional: true,
					description: `Stay off highways.`,
				},
				{
					name: `avoidTolls`,
					type: `boolean`,
					optional: true,
					description: `Stay off toll roads.`,
				},
				{
					name: `suppressMarkers`,
					type: `boolean`,
					optional: true,
					description: `Draw the line without the route pins.`,
				},
				{
					name: `polylineOptions`,
					type: `object`,
					optional: true,
					description: `Options for the route line.`,
				},
				{
					name: `preserveViewport`,
					type: `boolean`,
					optional: true,
					description: `Keep the camera where it is.`,
				},
			],
		},
		{
			name: `layers`,
			type: `object`,
			default: `{ traffic: false, transit: false, bicycling: false }`,
			description: `Which extra base layers are on.`,
			fields: [
				{
					name: `traffic`,
					type: `boolean`,
					optional: true,
					description: `The traffic layer.`,
				},
				{
					name: `transit`,
					type: `boolean`,
					optional: true,
					description: `The transit layer.`,
				},
				{
					name: `bicycling`,
					type: `boolean`,
					optional: true,
					description: `The bicycling layer.`,
				},
			],
		},
		{
			name: `fitItems`,
			type: `boolean`,
			default: `false`,
			description: `Frame the markers.`,
		},
		{
			name: `cluster`,
			type: `boolean`,
			default: `false`,
			description: `Group nearby markers.`,
		},
		{
			name: `clusterMaxZoom`,
			type: `number`,
			default: `14`,
			description: `Zoom at which clustered markers split.`,
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `Id of the selected marker. A marker press writes it and emits map-google:select.`,
		},
		{
			name: `showInfo`,
			type: `boolean`,
			default: `true`,
			description: `A selected marker with a label opens an info window.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `Written while the host is booting. A page does not bind it.`,
		},
		{
			name: `errorMessage`,
			type: `string`,
			default: `''`,
			description: `The host writes it when the map cannot boot. A page does not bind it.`,
			derived: true,
		},
		{
			name: `ready`,
			type: `boolean`,
			default: `false`,
			description: `Written when the map instance exists. A page does not bind it.`,
			derived: true,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'Map'`,
			description: `Status label before the map is ready.`,
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `true`,
			description: `True waits until the host is on screen.`,
		},
		{
			name: `loaded`,
			type: `boolean`,
			default: `false`,
			description: `False shows the status face. True boots the host. Becoming visible sets this.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `map-google:view`,
			data: {
				center: `object`,
				zoom: `number`,
				width: `number`,
				height: `number`,
				bounds: `object`,
			},
		},
		{
			name: `map-google:error`,
			data: {
				message: `string`,
				errKind: `string`,
			},
		},
		{
			name: `map-google:ready`,
			data: {
				center: `object`,
				zoom: `number`,
			},
		},
		{
			name: `map-google:click`,
			data: {
				lat: `number`,
				lng: `number`,
			},
		},
		{
			name: `map-google:idle`,
			data: {
				center: `object`,
				zoom: `number`,
				bounds: `object`,
				width: `number`,
				height: `number`,
			},
		},
		{
			name: `map-google:bounds-change`,
			data: {
				bounds: `object`,
			},
		},
		{
			name: `map-google:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `map-google:marker-drag`,
			data: {
				id: `string`,
				item: `object`,
				lat: `number`,
				lng: `number`,
			},
		},
	],
	methods: [
		{
			name: `getMap`,
			returns: `object|null`,
			description: `The Google map, or null before it boots.`,
		},
		{
			name: `getMapView`,
			returns: `object|null`,
			description: `The live camera and the container size, or null when the map is not ready.`,
		},
		{
			name: `panTo`,
			params: [
				{
					name: `target`,
					type: `object`,
					description: `A { lat, lng }, or a record with position or coords.`,
				},
			],
			returns: `boolean`,
			description: `Move the camera to a point. False when the map is not ready or the point is missing.`,
		},
		{
			name: `flyTo`,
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
					description: `The zoom to land on.`,
				},
			],
			returns: `boolean`,
			description: `Move the camera to a point at zoom. zoom keeps the current zoom when absent. False when the map is not ready or the point is missing.`,
		},
		{
			name: `setCenter`,
			params: [
				{
					name: `target`,
					type: `object`,
					description: `A { lat, lng }, or a record with position or coords.`,
				},
			],
			returns: `boolean`,
			description: `Set the camera center and remember it. False when the point is missing.`,
		},
		{
			name: `setZoom`,
			params: [
				{
					name: `zoom`,
					type: `number`,
					description: `The zoom to set.`,
				},
			],
			returns: `boolean`,
			description: `Set the zoom and remember it. False when zoom is not a finite number.`,
		},
		{
			name: `fitBounds`,
			params: [
				{
					name: `boundsLike`,
					type: `object`,
					description: `A bounds the map can read.`,
				},
				{
					name: `padding`,
					type: `number`,
					optional: true,
					description: `Inset in px. Empty is 48.`,
				},
			],
			returns: `boolean`,
			description: `Move the camera so a bounds is in view. padding is px, 48 when absent. False when the map is not ready.`,
		},
		{
			name: `geocode`,
			params: [
				{
					name: `address`,
					type: `string`,
					description: `The address to search.`,
				},
			],
			returns: `Promise`,
			description: `Search an address. The promise is { ok, results } or { ok: false, errKind, message }.`,
		},
		{
			name: `reverseGeocode`,
			params: [
				{
					name: `target`,
					type: `object`,
					description: `A { lat, lng }, or a record with position or coords.`,
				},
			],
			returns: `Promise`,
			description: `Search a point. The promise matches geocode.`,
		},
		{
			name: `bootMap`,
			returns: `Promise`,
			description: `Load the Maps script for the api key and build the map. A missing key sets the error and returns. A map already live on that key stays.`,
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Two-way selection: write \`activeIndex\` (item id) to pan/highlight; a marker \`gmp-click\` emits \`map-google:select\`. A draggable pin emits \`map-google:marker-drag\` from \`gmp-dragend\`. \`mapId\` defaults to \`DEMO_MAP_ID\` (Google's sample vector map and its demo watermark). Production sets \`mapId\` to its own Cloud map id. Styling comes from the map style tied to the mapId. An item \`icon\` string, or an object with \`url\`, is the marker image and wins over a heading arrow. The arrow wins over the default pin. Marker items take icon (an image URL), heading with iconScale/iconColor/iconStroke, pinText/markerLabel, opacity, draggable, and zIndex. Full escape hatch via \`getMap()\` / \`getGoogle()\`.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5cbf295c6cbe3cba7cef3428496455ce944046aca014266dd29d1b2e9aaae977`,
			'index.css': `a020c8464d7d6822723da64cf9ae57260b204f3177a5a169a5cf3b1594307701`,
			'index.js': `f5296fbb246616a6e930f73623c82e0bb506b209e270bb2b6e38c09607f3f40b`,
			'manifest.js': `cd2cec737c6fa6a79ca2bc89f86ad534a54b22e503327a61a1ad589d55ce8539`,
		},
	},
};
export default manifest;
