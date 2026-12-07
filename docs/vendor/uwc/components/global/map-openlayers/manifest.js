/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `map-openlayers`,
	tag: `ui-map-openlayers`,
	className: `UIMapOpenLayers`,
	dirName: `map-openlayers`,
	version: `1.0.10`,
	description: `ui-map-openlayers — A map drawn with OpenLayers, with markers and shapes, on OpenStreetMap tiles that need no key. It is a blank-slate map host that loads OpenLayers from a CDN. Same app-facing surface as ui-map-leaflet / ui-map-google: markers as \`items\`, polylines/polygons/circles, two-way \`activeIndex\`, fit/pan/fly, escape hatch \`getMap()\` / \`getOpenLayers()\`.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-map-openlayers
  .state.center=\${this.state.center}
  .state.zoom=\${8}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map-openlayers:select=\${this.handleSelect}></ui-map-openlayers>`,
			js: `// map-openlayers:select detail.data is id, item, index.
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
    {
      id: 'bea',
      label: 'Bea',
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
			title: `A route line`,
			html: `<ui-map-openlayers
  .state.items=\${this.state.stops}
  .state.polylines=\${this.state.route}
  .state.fitItems=\${true}
  @map-openlayers:click=\${this.handleClick}></ui-map-openlayers>`,
			js: `// map-openlayers:click detail.data is lat, lng. A press on a marker or a shape emits map-openlayers:select instead.
static state = {
  point: null,
  stops: [
    {
      id: 'start',
      label: 'Start',
      lat: 51.47,
      lng: -0.45,
    },
    {
      id: 'end',
      label: 'End',
      lat: 51.5,
      lng: -0.12,
    },
  ],
  route: [
    {
      id: 'leg',
      path: [
        {
          lat: 51.47,
          lng: -0.45,
        },
        {
          lat: 51.5,
          lng: -0.12,
        },
      ],
    },
  ],
};
handleClick(domEvent) {
  this.state.point = domEvent.detail.data;
}`,
		},
	],
	attributes: [
		{
			name: `center`,
			type: `object`,
			default: `{ lat: 20, lng: 0 }`,
			description: `Camera center, { lat, lng }. A drag or zoom by the user writes it back, and the map then ignores a parent re-bind until setCenter or flyTo.`,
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
			description: `Camera zoom. The user's zoom writes it back.`,
			sample: 12,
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
			default: `''`,
			description: `An XYZ tile address template. Empty uses the public OpenStreetMap tiles, which need no key.`,
		},
		{
			name: `tileAttribution`,
			type: `string`,
			default: `''`,
			description: `Credit shown on the map. Empty uses the tile source's own credit.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Markers. Each needs lat and lng, or position, or coords, plus id and label.`,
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
					description: `The name carried on the record.`,
				},
			],
		},
		{
			name: `polylines`,
			type: `array`,
			default: `[]`,
			description: `Lines. Each is { id, path, strokeColor?, strokeWeight? }. path, or points, is a list of two or more { lat, lng }.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The line key.`,
				},
				{
					name: `path`,
					type: `array`,
					optional: true,
					description: `Two or more { lat, lng }.`,
				},
				{
					name: `points`,
					type: `array`,
					optional: true,
					description: `The path when path is absent.`,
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
			],
		},
		{
			name: `polygons`,
			type: `array`,
			default: `[]`,
			description: `Polygons. Each is { id, path, strokeColor?, strokeWeight?, fillColor? }. path, or points, is a list of three or more { lat, lng }.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The polygon key.`,
				},
				{
					name: `path`,
					type: `array`,
					optional: true,
					description: `Three or more { lat, lng }.`,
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
					description: `Rings. The first is drawn.`,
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
					name: `fillColor`,
					type: `string`,
					optional: true,
					description: `The fill. Empty is indigo at a quarter.`,
				},
			],
		},
		{
			name: `circles`,
			type: `array`,
			default: `[]`,
			description: `Circles. Each is { id, lat, lng, radius } or { id, center, radius }. radius is in meters, 1000 when missing.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The circle key.`,
				},
				{
					name: `lat`,
					type: `number`,
					optional: true,
					description: `The center latitude.`,
				},
				{
					name: `lng`,
					type: `number`,
					optional: true,
					description: `The center longitude.`,
				},
				{
					name: `center`,
					type: `object`,
					optional: true,
					description: `A { lat, lng }.`,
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
					name: `fillColor`,
					type: `string`,
					optional: true,
					description: `The fill. Empty is sky at a low opacity.`,
				},
			],
		},
		{
			name: `fitItems`,
			type: `boolean`,
			default: `false`,
			description: `Frames the markers when they change.`,
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `Id of the selected marker. A press on a marker or a shape writes its id and emits map-openlayers:select.`,
		},
		{
			name: `panOnActive`,
			type: `boolean`,
			default: `true`,
			description: `Setting activeIndex moves the camera to that marker.`,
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
			description: `False shows the status face. True boots the engine. Becoming visible sets this.`,
			derived: true,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'Map'`,
			description: `Status label before the map is ready.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `Written while the engine is booting. A page does not bind it.`,
		},
		{
			name: `errorMessage`,
			type: `string`,
			default: `''`,
			description: `Written when the engine cannot boot. A page does not bind it.`,
		},
		{
			name: `ready`,
			type: `boolean`,
			default: `false`,
			description: `Written when the map instance exists. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `map-openlayers:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `map-openlayers:click`,
			data: {
				lat: `number`,
				lng: `number`,
			},
		},
		{
			name: `map-openlayers:view`,
			data: {
				center: `object`,
				zoom: `number`,
				width: `number`,
				height: `number`,
				bounds: `object`,
			},
		},
		{
			name: `map-openlayers:idle`,
			data: {
				center: `object`,
				zoom: `number`,
				width: `number`,
				height: `number`,
				bounds: `object`,
			},
		},
		{
			name: `map-openlayers:ready`,
			data: {
				center: `object`,
				zoom: `number`,
			},
		},
		{
			name: `map-openlayers:error`,
			data: {
				message: `string`,
				errKind: `string`,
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
	sections: [
		{
			title: `Camera methods`,
			body: `panTo(point), flyTo(point, zoom), setCenter(point), setZoom(zoom) and fitToItems(padding) move the camera from script. getMap() and getOpenLayers() return the engine's own map and namespace once ready is true.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a900b9c89a81f32964709dbbed71bb92d7d047451fb033fa9c2ef8492d9908d6`,
			'index.css': `5c0450d92ae9cfb27c3e581f7ea715a471ccc9256fefd66e9d35b6f1e2055ce1`,
			'index.js': `ad3e4ba7cca7381378d2f752951eace6495210355b07eead8e3de0b38eea82e9`,
			'manifest.js': `5a7ae0764f06d78c9f0931b434b63b3a21eb19a7398ce4c5488fa979d85c18a5`,
		},
	},
};
export default manifest;
