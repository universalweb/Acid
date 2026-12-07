/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hardware-panel`,
	tag: `ui-hardware-panel`,
	className: `UIHardwarePanel`,
	dirName: `hardware-panel`,
	version: `1.1.0`,
	description: `A card for one piece of hardware: its type icon, name, operating system and status, with readings such as CPU, memory and battery. It opens in place onto the full breakdown, and it paints state without calling the device.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-hardware-panel .state.id=\${'mbp-16'} .state.phase=\${'online'} .state.device=\${{ kind: 'laptop', name: 'MacBook Pro', os: 'macOS', osVersion: '15.1' }} .state.cpuPercent=\${34}></ui-hardware-panel>`,
			js: `  import { UIHardwarePanel } from './index.js';
  const host = new UIHardwarePanel({ id: 'mbp-16', phase: 'online', device: { kind: 'laptop', name: 'MacBook Pro', os: 'macOS' } });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The device id. Every event carries it, the window lists it as the device ID, and a blank id renders nothing.`,
			sample: `mbp-16`,
		},
		{
			name: `device`,
			type: `object`,
			default: `null`,
			description: `The hardware itself. kind picks the face's glyph and the type word, name is the heading, vendor and model sit under it after the type, and os with osVersion leads the readings with its brand mark. A part left out is not drawn.`,
			sample: {
				kind: `laptop`,
				name: `Studio MacBook`,
				vendor: `Apple`,
				model: `MacBook Pro 16`,
				os: `macOS`,
				osVersion: `15.1`,
			},
			fields: [
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `The device type, such as laptop, smartphone, server or router. Any word icon/devices.js does not name draws the generic glyph.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `The device name. It is the heading unless heading is set.`,
				},
				{
					name: `os`,
					type: `string`,
					optional: true,
					description: `The operating system, such as macOS, Windows or Linux. One the icons do not name shows as written.`,
				},
				{
					name: `osVersion`,
					type: `string`,
					optional: true,
					description: `The operating system version, shown after its name.`,
				},
				{
					name: `vendor`,
					type: `string`,
					optional: true,
					description: `Who made it, such as Apple.`,
				},
				{
					name: `model`,
					type: `string`,
					optional: true,
					description: `The model, such as MacBook Pro 16.`,
				},
			],
		},
		{
			name: `phase`,
			type: `string`,
			default: `''`,
			values: [
				`online`,
				`offline`,
				`sleeping`,
				`error`,
			],
			description: `The device's status. It sets the status cell (glyph, words, tone), the ring round the face and the top edge: online is green, offline neutral, sleeping blue and error red with a pulse. Any other word is a neutral cell with its own words.`,
			sample: `online`,
		},
		{
			name: `cpuPercent`,
			type: `number|null`,
			default: `null`,
			description: `Processor use, 0 to 100, drawn with a bar. Null leaves the reading out, or shows the core count alone, with no bar, when cpuCores is set.`,
			sample: 34,
		},
		{
			name: `cpuCores`,
			type: `number|null`,
			default: `null`,
			description: `How many cores the processor has. The tooltip and the window show it beside the use.`,
			sample: 12,
		},
		{
			name: `memoryUsed`,
			type: `number|null`,
			default: `null`,
			description: `Memory in use, in bytes. With memoryTotal the reading draws a bar and the tooltip adds the percent; alone it shows the size.`,
			sample: 25769803776,
		},
		{
			name: `memoryTotal`,
			type: `number|null`,
			default: `null`,
			description: `All the memory, in bytes.`,
			sample: 38654705664,
		},
		{
			name: `storageUsed`,
			type: `number|null`,
			default: `null`,
			description: `Storage in use, in bytes. With storageTotal the reading draws a bar and the tooltip adds the percent; alone it shows the size.`,
			sample: 687194767360,
		},
		{
			name: `storageTotal`,
			type: `number|null`,
			default: `null`,
			description: `All the storage, in bytes.`,
			sample: 1099511627776,
		},
		{
			name: `temperature`,
			type: `number|null`,
			default: `null`,
			description: `Degrees Celsius. Null leaves the reading out.`,
			sample: 48,
		},
		{
			name: `networkDown`,
			type: `number|null`,
			default: `null`,
			description: `Download speed, in bytes per second.`,
			sample: 2516582,
		},
		{
			name: `networkUp`,
			type: `number|null`,
			default: `null`,
			description: `Upload speed, in bytes per second.`,
			sample: 317440,
		},
		{
			name: `batteryPercent`,
			type: `number|null`,
			default: `null`,
			description: `Charge, 0 to 100. Null is a device with no battery, and the reading is left out. The glyph follows the charge.`,
			sample: 82,
		},
		{
			name: `batteryCharging`,
			type: `boolean`,
			default: `false`,
			description: `The device is on power. The battery glyph shows charging and the window adds the word.`,
		},
		{
			name: `uptimeSeconds`,
			type: `number|null`,
			default: `null`,
			description: `Seconds since the device started, shown as days and minutes.`,
			sample: 437400,
		},
		{
			name: `words`,
			type: `object`,
			default: `HARDWARE_WORDS`,
			description: `Every word the card paints, merged over the defaults: phase-online, phase-offline, phase-sleeping and phase-error with a -detail form each, reading-cpu, reading-memory, reading-storage, reading-temperature, reading-network, reading-battery and reading-uptime, cores, charging, open, stamp-prefix, the window's section-device, section-readings and detail-* labels, and the device type and OS names of ui-ai-worker. A new object replaces the last whole, so pass every key you set.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `hardware-panel:maximize`,
			data: {
				maximized: `boolean`,
			},
		},
		{
			name: `hardware-panel:open`,
			data: {
				id: `string`,
			},
		},
		{
			name: `hardware-panel:pin`,
			data: {
				id: `string`,
				pinned: `boolean`,
			},
		},
		{
			name: `hardware-panel:lock`,
			data: {
				id: `string`,
				locked: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Status`,
			body: `Each status has a glyph in the status cell and a ring round the face. online is a check on a green ring, offline a power-off mark on a neutral one, sleeping a moon on a blue one, and error an alert on a red ring that pulses (reduced motion stops the pulse). The cell's tooltip says what the status means, and each word is replaceable through words.`,
		},
		{
			title: `Device and operating system`,
			body: `The face is the glyph of device.kind, and the heading is device.name. The line under it reads the type, then the vendor and model: Laptop · Apple MacBook Pro 16. The operating system leads the readings under it, with its brand mark and version. An operating system the icons do not name shows as written, and one with no brand mark shows its glyph. The type and system names come from icon/devices.js and are words, so a host replaces any of them.`,
		},
		{
			title: `Readings`,
			body: `A reading shows only when its value is given: CPU (with the core count), memory, storage, temperature, network (down and up), battery and uptime. The card draws them in two groups. The figures come first, in one row that wraps: the operating system, then each reading with no bar, a glyph and its value, with the name in the tooltip and for a screen reader. The gauges follow: CPU with its use, and memory and storage with both the used and the total, each on its own line with its name and value over a bar, so the bars line up. A gauge's bar runs toward the heat colours as it fills. Byte counts read as 16 GB or 1.5 KB. Every reading's tooltip holds its full figure, and the open window lists them again under Readings: the gauges as on the card, then a row for each figure.`,
		},
		{
			title: `Opening`,
			body: `A press anywhere on the card, other than its controls, opens the full breakdown in the same window the AI worker opens. The window shows the device's name, type, vendor, model, operating system, id and status, when it was added and last seen (lastEventAt), and the readings, each value whole under its name. A device has no halt or delete, so the card has no toolbar, and the footer's device area is left out because the face already shows the device.`,
		},
	],
	related: [
		`ui-ai-worker`,
		`ui-ai-record-card`,
		`ui-agent-icon`,
		`ui-progress-bar`,
		`ui-detail-list`,
		`ui-status-cell`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7e0277b6565f2535a1c04ba800eca1e50681c56ab2915e4ff591c2212f06f7d1`,
			'index.css': `25f8803a946a9458e0910004781a015ffb5bf62ed9969129638266d6937598c1`,
			'index.js': `b5af99fbb0f85ab68ecbc820603f2e2940a402d9cc77f8c51486e2058c221df4`,
			'manifest.js': `e3bfd0ccbc0d28c51a598039411313c07d5827dbf95379c5e5e464ba704f4d2c`,
		},
	},
};
export default manifest;
