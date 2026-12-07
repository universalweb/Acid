/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `map-leaflet`,
	tag: `ui-map-leaflet`,
	className: `UIMapLeaflet`,
	dirName: `map-leaflet`,
	version: `1.0.10`,
	description: `A map host for tiles, markers, and shapes. It stays unloaded until it is on screen.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-map-leaflet
  .state.center=\${this.state.center}
  .state.zoom=\${8}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map-leaflet:select=\${this.handleSelect}></ui-map-leaflet>`,
			js: `// map-leaflet:select detail.data is id, item, index.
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
<ui-map-leaflet
  .state.center=\${this.state.center}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map-leaflet:select=\${this.handleSelect}></ui-map-leaflet>`,
			js: `// map-leaflet:select detail.data is id, item, index.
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
			name: `tileUrl`,
			type: `string`,
			default: `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`,
			description: `Tile address. The class default needs no key.`,
		},
		{
			name: `tileAttribution`,
			type: `string`,
			default: `the tile credit line`,
			description: `Credit shown on the map. The class default names the tile source.`,
		},
		{
			name: `tileOptions`,
			type: `Record<string, unknown>`,
			default: `null`,
			description: `Extra options for the tile layer, passed on unchanged to the Leaflet tile layer. null uses the host defaults.`,
		},
		{
			name: `scrollWheelZoom`,
			type: `boolean`,
			default: `true`,
			description: `The wheel zooms.`,
		},
		{
			name: `dragging`,
			type: `boolean`,
			default: `true`,
			description: `The camera can be dragged.`,
		},
		{
			name: `zoomControl`,
			type: `boolean`,
			default: `true`,
			description: `Shows the zoom control.`,
		},
		{
			name: `attributionControl`,
			type: `boolean`,
			default: `true`,
			description: `Shows the credit line.`,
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
					name: `icon`,
					type: `string`,
					optional: true,
					description: `plane draws the aircraft glyph.`,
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
			],
		},
		{
			name: `fitItems`,
			type: `boolean`,
			default: `false`,
			description: `Frame the markers.`,
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `Id of the selected marker. A marker press writes it and emits map-leaflet:select.`,
		},
		{
			name: `panOnActive`,
			type: `boolean`,
			default: `true`,
			description: `Setting activeIndex moves the camera to that marker.`,
		},
		{
			name: `showInfo`,
			type: `boolean`,
			default: `true`,
			description: `A selected marker with a label opens a popup.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `Written while the host is booting. A page does not bind it.`,
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `true`,
			description: `True waits until the host is on screen before loading the engine.`,
		},
		{
			name: `loaded`,
			type: `boolean`,
			default: `false`,
			description: `False shows the status face. True boots the host. Becoming visible sets this.`,
			derived: true,
		},
		{
			name: `errorMessage`,
			type: `string`,
			default: `''`,
			description: `Written when the host cannot boot. A page does not bind it.`,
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
	],
	slots: [],
	cssVars: [
		{
			name: `--leaflet-tile-filter`,
			default: `none`,
			description: `Filter applied to the tiles. none leaves them unfiltered.`,
		},
	],
	events: [
		{
			name: `map-leaflet:view`,
			data: {
				center: `object`,
				zoom: `number`,
				width: `number`,
				height: `number`,
				bounds: `object`,
			},
		},
		{
			name: `map-leaflet:error`,
			data: {
				message: `string`,
				errKind: `string`,
			},
		},
		{
			name: `map-leaflet:ready`,
			data: {
				center: `object`,
				zoom: `number`,
			},
		},
		{
			name: `map-leaflet:click`,
			data: {
				lat: `number`,
				lng: `number`,
			},
		},
		{
			name: `map-leaflet:idle`,
			data: {
				center: `object`,
				zoom: `number`,
				bounds: `object`,
				width: `number`,
				height: `number`,
			},
		},
		{
			name: `map-leaflet:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
			},
		},
	],
	methods: [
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
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a8647f9c1a78373b66873940ddb6a619bad42d76c0f2aaa0f4839c6ff19d5c7c`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `77475cb4ea560ca72599d34247802fcc9f2e93da0010f84d26be8441c7e07d81`,
			'manifest.js': `646dff80a86209a9e1814c8c72e9faea2bc4bf20bd0f46f96b9a14b15870116f`,
		},
	},
};
export default manifest;
