/**
 *	NAME: Device and OS icon registry
 *
 *	── DESCRIPTION ──────────────────────────────────────────────────────
 *	One place that names the glyph for a kind of device (smartphone,
 *	laptop, router, server…) and for an operating system (macOS, Windows,
 *	Linux…), so ui-ai-worker's footer and ui-hardware-panel draw the same
 *	mark for the same id. Device types are Lucide glyphs in the main
 *	sprite. An OS names its brand mark (a Simple Icons slug in brands.svg,
 *	drawn as brand-<slug>) and a Lucide glyph for an OS with no mark or a
 *	slug brands.js does not list yet: osIcon() returns the brand when
 *	brands.js lists it, else the glyph, so a slug added to BRAND_ICONS and
 *	regenerated into the sprite lights its mark up with no change here.
 *	ChromeOS has no mark of its own in Simple Icons and wears the Chrome
 *	mark. An OS with no mark at all (webOS, Solaris, Unix, RTOS, Tizen)
 *	keeps its glyph. An unknown device type or OS
 *	takes the generic glyph. A value is matched by its letters and digits
 *	alone, so "Mac OS X", "macOS" and "darwin" are one OS, and the
 *	vocabulary of core/environment/device.js (mobile, tablet, desktop,
 *	iOS, Android, macOS, Windows, Linux) resolves as it is.
 *	The words each id is called by are DEVICE_WORDS, the default words of
 *	every component that paints them.
 *	─────────────────────────────────────────────────────────────────────
 *
 *	── META ─────────────────────────────────────────────────────────────
 *	Author: Universal Web
 *	Date: 2026-11-24
 *	─────────────────────────────────────────────────────────────────────
 */
import { isString } from 'uwc/core/utilities.js';
import { BRAND_PREFIX, resolveBrandIcon } from './brands.js';
// The glyph for a device type no table names.
export const GENERIC_DEVICE_ICON = 'cpu';
// The glyph for an OS no table names.
export const GENERIC_OS_ICON = 'circle-help';
// Device type id to its Lucide glyph.
export const DEVICE_TYPE_ICONS = Object.freeze({
	smartphone: 'smartphone',
	'feature-phone': 'phone',
	tablet: 'tablet',
	foldable: 'tablet-smartphone',
	watch: 'watch',
	glasses: 'glasses',
	headset: 'headset',
	laptop: 'laptop',
	desktop: 'pc-case',
	'all-in-one': 'monitor',
	workstation: 'monitor-dot',
	'single-board': 'cpu',
	cpu: 'cpu',
	kiosk: 'app-window',
	monitor: 'monitor',
	tv: 'tv',
	projector: 'projector',
	speaker: 'speaker',
	headphones: 'headphones',
	microphone: 'mic',
	streaming: 'cast',
	server: 'server',
	'rack-server': 'server-cog',
	nas: 'hard-drive-download',
	'hard-drive': 'hard-drive',
	database: 'database',
	cloud: 'cloud',
	container: 'container',
	'virtual-machine': 'boxes',
	cluster: 'blocks',
	ups: 'battery-charging',
	'usb-drive': 'usb',
	memory: 'memory-stick',
	router: 'router',
	switch: 'network',
	'access-point': 'wifi',
	firewall: 'shield',
	modem: 'ethernet-port',
	gateway: 'waypoints',
	'load-balancer': 'shuffle',
	antenna: 'antenna',
	'satellite-dish': 'satellite-dish',
	satellite: 'satellite',
	radio: 'radio',
	'radio-tower': 'radio-tower',
	bluetooth: 'bluetooth',
	printer: 'printer',
	scanner: 'scan',
	camera: 'camera',
	cctv: 'cctv',
	webcam: 'webcam',
	'game-console': 'gamepad-2',
	gamepad: 'gamepad',
	keyboard: 'keyboard',
	mouse: 'mouse',
	drone: 'drone',
	vehicle: 'car',
	'smart-home': 'house',
	thermostat: 'thermometer',
	light: 'lightbulb',
	appliance: 'refrigerator',
	sensor: 'radar',
	'access-reader': 'fingerprint',
	nfc: 'nfc',
	'security-module': 'vault',
	'e-reader': 'book-open-text',
	'set-top-box': 'tv-minimal-play',
	'smart-display': 'monitor-speaker',
	'handheld-console': 'gamepad-directional',
	arcade: 'joystick',
	'vr-headset': 'glasses',
	'fitness-tracker': 'activity',
	'medical-device': 'heart-pulse',
	'payment-terminal': 'credit-card',
	'barcode-scanner': 'scan-barcode',
	robot: 'bot',
	'ev-charger': 'ev-charger',
	'solar-inverter': 'solar-panel',
	pdu: 'plug-zap',
	'smart-plug': 'plug',
	'smart-lock': 'lock-keyhole',
	doorbell: 'bell-ring',
	'smoke-detector': 'alarm-smoke',
	'washing-machine': 'washing-machine',
	microwave: 'microwave',
	fan: 'fan',
	'air-conditioner': 'air-vent',
	heater: 'heater',
	gpu: 'gpu',
	microcontroller: 'microchip',
	'desk-phone': 'phone',
	calculator: 'calculator',
	'smart-scale': 'weight',
	irrigation: 'sprout',
	camcorder: 'video',
	mainframe: 'server',
	truck: 'truck',
	bus: 'bus',
	bike: 'bike',
	boat: 'ship',
	aircraft: 'plane',
	tractor: 'tractor',
});
// Other names a source calls a device type by, matched by letters and digits: id.
const DEVICE_TYPE_ALIASES = Object.freeze({
	mobile: 'smartphone',
	phone: 'smartphone',
	cellphone: 'smartphone',
	iphone: 'smartphone',
	ipad: 'tablet',
	pc: 'desktop',
	computer: 'desktop',
	tower: 'desktop',
	minipc: 'desktop',
	notebook: 'laptop',
	macbook: 'laptop',
	ultrabook: 'laptop',
	smartwatch: 'watch',
	wearable: 'watch',
	display: 'monitor',
	television: 'tv',
	ap: 'access-point',
	wifi: 'access-point',
	wireless: 'access-point',
	sbc: 'single-board',
	raspberrypi: 'single-board',
	console: 'game-console',
	gamingconsole: 'game-console',
	vm: 'virtual-machine',
	ipcamera: 'cctv',
	securitycamera: 'cctv',
	smarthome: 'smart-home',
	bulb: 'light',
	storage: 'hard-drive',
	network: 'switch',
	pccase: 'desktop',
	memorystick: 'memory',
	disk: 'hard-drive',
	kindle: 'e-reader',
	tvbox: 'set-top-box',
	stb: 'set-top-box',
	steamdeck: 'handheld-console',
	vr: 'vr-headset',
	xr: 'vr-headset',
	quest: 'vr-headset',
	fitbit: 'fitness-tracker',
	band: 'fitness-tracker',
	pos: 'payment-terminal',
	cardreader: 'payment-terminal',
	solar: 'solar-inverter',
	inverter: 'solar-inverter',
	outlet: 'smart-plug',
	lock: 'smart-lock',
	smokealarm: 'smoke-detector',
	washer: 'washing-machine',
	ac: 'air-conditioner',
	hvac: 'air-conditioner',
	graphicscard: 'gpu',
	videocard: 'gpu',
	arduino: 'microcontroller',
	esp32: 'microcontroller',
	mcu: 'microcontroller',
	voip: 'desk-phone',
	voipphone: 'desk-phone',
	ipphone: 'desk-phone',
	scale: 'smart-scale',
	videocamera: 'camcorder',
	dashcam: 'camcorder',
	ebike: 'bike',
	bicycle: 'bike',
	scooter: 'bike',
	ship: 'boat',
	vessel: 'boat',
	plane: 'aircraft',
	airplane: 'aircraft',
	earbuds: 'headphones',
	airpods: 'headphones',
	smarttv: 'tv',
	appletv: 'streaming',
	chromecast: 'streaming',
	firetv: 'streaming',
	roku: 'streaming',
	iot: 'sensor',
	lamp: 'light',
	cablemodem: 'modem',
});
// OS id to the Simple Icons slug of its brand mark. An OS with no slug has none to draw.
export const OS_BRANDS = Object.freeze({
	macos: 'apple',
	ios: 'apple',
	ipados: 'apple',
	watchos: 'apple',
	tvos: 'apple',
	visionos: 'apple',
	windows: 'windows',
	linux: 'linux',
	android: 'android',
	ubuntu: 'ubuntu',
	debian: 'debian',
	fedora: 'fedora',
	arch: 'archlinux',
	mint: 'linuxmint',
	opensuse: 'opensuse',
	redhat: 'redhat',
	centos: 'centos',
	alpine: 'alpinelinux',
	kali: 'kalilinux',
	nixos: 'nixos',
	'raspberrypi-os': 'raspberrypi',
	freebsd: 'freebsd',
	openbsd: 'openbsd',
	netbsd: 'netbsd',
	harmonyos: 'harmonyos',
	openwrt: 'openwrt',
	routeros: 'mikrotik',
	pfsense: 'pfsense',
	proxmox: 'proxmox',
	esxi: 'vmware',
	truenas: 'truenas',
	chromeos: 'googlechrome',
	wearos: 'wearos',
	manjaro: 'manjaro',
	gentoo: 'gentoo',
	rocky: 'rockylinux',
	alma: 'almalinux',
	zorin: 'zorin',
	popos: 'popos',
	endeavouros: 'endeavouros',
	elementary: 'elementary',
	void: 'voidlinux',
	slackware: 'slackware',
	qubes: 'qubesos',
	reactos: 'reactos',
	sailfish: 'sailfishos',
	kaios: 'kaios',
	steamos: 'steam',
	haos: 'homeassistant',
	openmediavault: 'openmediavault',
	unraid: 'unraid',
	dsm: 'synology',
	qts: 'qnap',
	opnsense: 'opnsense',
	solus: 'solus',
	mx: 'mxlinux',
	deepin: 'deepin',
	asahi: 'asahilinux',
	cachyos: 'cachyos',
});
// OS id to the Lucide glyph drawn while its brand mark is not in brands.svg.
export const OS_FALLBACK_ICONS = Object.freeze({
	macos: 'command',
	ios: 'command',
	ipados: 'command',
	watchos: 'command',
	tvos: 'command',
	visionos: 'command',
	windows: 'app-window',
	linux: 'terminal',
	android: 'bot',
	chromeos: 'laptop',
	ubuntu: 'terminal',
	debian: 'terminal',
	fedora: 'terminal',
	arch: 'terminal',
	mint: 'terminal',
	opensuse: 'terminal',
	redhat: 'terminal',
	centos: 'terminal',
	alpine: 'terminal',
	kali: 'terminal',
	nixos: 'terminal',
	'raspberrypi-os': 'terminal',
	freebsd: 'terminal',
	openbsd: 'terminal',
	netbsd: 'terminal',
	solaris: 'terminal',
	unix: 'terminal',
	harmonyos: 'smartphone',
	wearos: 'watch',
	tizen: 'tv',
	webos: 'tv',
	openwrt: 'router',
	routeros: 'router',
	pfsense: 'router',
	proxmox: 'server',
	esxi: 'server',
	truenas: 'server',
	rtos: 'cpu',
	manjaro: 'terminal',
	gentoo: 'terminal',
	rocky: 'terminal',
	alma: 'terminal',
	zorin: 'terminal',
	popos: 'terminal',
	endeavouros: 'terminal',
	elementary: 'terminal',
	void: 'terminal',
	slackware: 'terminal',
	qubes: 'terminal',
	reactos: 'app-window',
	sailfish: 'smartphone',
	kaios: 'smartphone',
	steamos: 'gamepad-2',
	haos: 'server',
	openmediavault: 'server',
	unraid: 'server',
	dsm: 'server',
	qts: 'server',
	opnsense: 'router',
	solus: 'terminal',
	mx: 'terminal',
	deepin: 'terminal',
	asahi: 'terminal',
	cachyos: 'terminal',
});
// Other names a source calls an OS by, matched by letters and digits: id.
const OS_ALIASES = Object.freeze({
	osx: 'macos',
	macosx: 'macos',
	mac: 'macos',
	darwin: 'macos',
	iphoneos: 'ios',
	win: 'windows',
	win32: 'windows',
	win64: 'windows',
	windows10: 'windows',
	windows11: 'windows',
	windowsnt: 'windows',
	microsoftwindows: 'windows',
	gnulinux: 'linux',
	cros: 'chromeos',
	chromiumos: 'chromeos',
	raspbian: 'raspberrypi-os',
	rhel: 'redhat',
	archlinux: 'arch',
	linuxmint: 'mint',
	alpinelinux: 'alpine',
	kalilinux: 'kali',
	sunos: 'solaris',
	vsphere: 'esxi',
	vmwareesxi: 'esxi',
	proxmoxve: 'proxmox',
	rockylinux: 'rocky',
	almalinux: 'alma',
	voidlinux: 'void',
	qubesos: 'qubes',
	sailfishos: 'sailfish',
	mxlinux: 'mx',
	asahilinux: 'asahi',
	qnapqts: 'qts',
	zorinos: 'zorin',
	pop: 'popos',
	elementaryos: 'elementary',
	homeassistant: 'haos',
	homeassistantos: 'haos',
	hassos: 'haos',
	omv: 'openmediavault',
	synology: 'dsm',
	synologydsm: 'dsm',
	diskstation: 'dsm',
	qnap: 'qts',
	quts: 'qts',
	qutshero: 'qts',
});
/*
 * The words a component paints for each id: type-<id> and os-<id>, with
 * type-unknown and os-unknown for an id no table names. A component spreads
 * these into its own defaultWords, and a host replaces any through words.
 */
export const DEVICE_WORDS = Object.freeze({
	'type-unknown': 'Device',
	'os-unknown': 'Unknown OS',
	'type-smartphone': 'Smartphone',
	'type-feature-phone': 'Feature phone',
	'type-tablet': 'Tablet',
	'type-foldable': 'Foldable',
	'type-watch': 'Smartwatch',
	'type-glasses': 'Smart glasses',
	'type-headset': 'Headset',
	'type-laptop': 'Laptop',
	'type-desktop': 'Desktop',
	'type-all-in-one': 'All-in-one PC',
	'type-workstation': 'Workstation',
	'type-single-board': 'Single-board computer',
	'type-cpu': 'Processor',
	'type-kiosk': 'Kiosk',
	'type-monitor': 'Monitor',
	'type-tv': 'TV',
	'type-projector': 'Projector',
	'type-speaker': 'Speaker',
	'type-headphones': 'Headphones',
	'type-microphone': 'Microphone',
	'type-streaming': 'Streaming device',
	'type-server': 'Server',
	'type-rack-server': 'Rack server',
	'type-nas': 'NAS',
	'type-hard-drive': 'Hard drive',
	'type-database': 'Database',
	'type-cloud': 'Cloud instance',
	'type-container': 'Container',
	'type-virtual-machine': 'Virtual machine',
	'type-cluster': 'Cluster',
	'type-ups': 'UPS',
	'type-usb-drive': 'USB drive',
	'type-memory': 'Memory module',
	'type-router': 'Router',
	'type-switch': 'Network switch',
	'type-access-point': 'Access point',
	'type-firewall': 'Firewall',
	'type-modem': 'Modem',
	'type-gateway': 'Gateway',
	'type-load-balancer': 'Load balancer',
	'type-antenna': 'Antenna',
	'type-satellite-dish': 'Satellite dish',
	'type-satellite': 'Satellite',
	'type-radio': 'Radio',
	'type-radio-tower': 'Radio tower',
	'type-bluetooth': 'Bluetooth device',
	'type-printer': 'Printer',
	'type-scanner': 'Scanner',
	'type-camera': 'Camera',
	'type-cctv': 'Security camera',
	'type-webcam': 'Webcam',
	'type-game-console': 'Game console',
	'type-gamepad': 'Controller',
	'type-keyboard': 'Keyboard',
	'type-mouse': 'Mouse',
	'type-drone': 'Drone',
	'type-vehicle': 'Vehicle',
	'type-smart-home': 'Smart home hub',
	'type-thermostat': 'Thermostat',
	'type-light': 'Smart light',
	'type-appliance': 'Appliance',
	'type-sensor': 'Sensor',
	'type-access-reader': 'Access reader',
	'type-nfc': 'NFC reader',
	'type-security-module': 'Security module',
	'type-e-reader': 'E-reader',
	'type-set-top-box': 'Set-top box',
	'type-smart-display': 'Smart display',
	'type-handheld-console': 'Handheld console',
	'type-arcade': 'Arcade cabinet',
	'type-vr-headset': 'VR headset',
	'type-fitness-tracker': 'Fitness tracker',
	'type-medical-device': 'Medical device',
	'type-payment-terminal': 'Payment terminal',
	'type-barcode-scanner': 'Barcode scanner',
	'type-robot': 'Robot',
	'type-ev-charger': 'EV charger',
	'type-solar-inverter': 'Solar inverter',
	'type-pdu': 'Power distribution unit',
	'type-smart-plug': 'Smart plug',
	'type-smart-lock': 'Smart lock',
	'type-doorbell': 'Doorbell',
	'type-smoke-detector': 'Smoke detector',
	'type-washing-machine': 'Washing machine',
	'type-microwave': 'Microwave',
	'type-fan': 'Fan',
	'type-air-conditioner': 'Air conditioner',
	'type-heater': 'Heater',
	'type-gpu': 'Graphics card',
	'type-microcontroller': 'Microcontroller',
	'type-desk-phone': 'Desk phone',
	'type-calculator': 'Calculator',
	'type-smart-scale': 'Smart scale',
	'type-irrigation': 'Irrigation controller',
	'type-camcorder': 'Camcorder',
	'type-mainframe': 'Mainframe',
	'type-truck': 'Truck',
	'type-bus': 'Bus',
	'type-bike': 'E-bike',
	'type-boat': 'Boat',
	'type-aircraft': 'Aircraft',
	'type-tractor': 'Tractor',
	'os-macos': 'macOS',
	'os-ios': 'iOS',
	'os-ipados': 'iPadOS',
	'os-watchos': 'watchOS',
	'os-tvos': 'tvOS',
	'os-visionos': 'visionOS',
	'os-windows': 'Windows',
	'os-linux': 'Linux',
	'os-android': 'Android',
	'os-chromeos': 'ChromeOS',
	'os-ubuntu': 'Ubuntu',
	'os-debian': 'Debian',
	'os-fedora': 'Fedora',
	'os-arch': 'Arch Linux',
	'os-mint': 'Linux Mint',
	'os-opensuse': 'openSUSE',
	'os-redhat': 'Red Hat Enterprise Linux',
	'os-centos': 'CentOS',
	'os-alpine': 'Alpine Linux',
	'os-kali': 'Kali Linux',
	'os-nixos': 'NixOS',
	'os-raspberrypi-os': 'Raspberry Pi OS',
	'os-freebsd': 'FreeBSD',
	'os-openbsd': 'OpenBSD',
	'os-netbsd': 'NetBSD',
	'os-solaris': 'Solaris',
	'os-unix': 'Unix',
	'os-harmonyos': 'HarmonyOS',
	'os-wearos': 'Wear OS',
	'os-tizen': 'Tizen',
	'os-webos': 'webOS',
	'os-openwrt': 'OpenWrt',
	'os-routeros': 'RouterOS',
	'os-pfsense': 'pfSense',
	'os-proxmox': 'Proxmox VE',
	'os-esxi': 'VMware ESXi',
	'os-truenas': 'TrueNAS',
	'os-rtos': 'RTOS',
	'os-manjaro': 'Manjaro',
	'os-gentoo': 'Gentoo',
	'os-rocky': 'Rocky Linux',
	'os-alma': 'AlmaLinux',
	'os-zorin': 'Zorin OS',
	'os-popos': 'Pop!_OS',
	'os-endeavouros': 'EndeavourOS',
	'os-elementary': 'elementary OS',
	'os-void': 'Void Linux',
	'os-slackware': 'Slackware',
	'os-qubes': 'Qubes OS',
	'os-reactos': 'ReactOS',
	'os-sailfish': 'Sailfish OS',
	'os-kaios': 'KaiOS',
	'os-steamos': 'SteamOS',
	'os-haos': 'Home Assistant OS',
	'os-openmediavault': 'openmediavault',
	'os-unraid': 'Unraid',
	'os-dsm': 'Synology DSM',
	'os-qts': 'QNAP QTS',
	'os-opnsense': 'OPNsense',
	'os-solus': 'Solus',
	'os-mx': 'MX Linux',
	'os-deepin': 'deepin',
	'os-asahi': 'Asahi Linux',
	'os-cachyos': 'CachyOS',
});
const TOKEN_STRIP = /[^a-z0-9]+/g;
/**
 * A value reduced to its lower-case letters and digits, so spelling and
 * spacing do not split one name in two.
 * @param {*} value - A device type or OS as a source wrote it.
 * @returns {string} The token, or '' for anything but a string.
 */
function tokenOf(value) {
	if (!isString(value)) {
		return '';
	}
	return value.toLowerCase().replace(TOKEN_STRIP, '');
}
/**
 * Token to id, from each id's own token and then its aliases.
 * @param {object} ids - A table keyed by id.
 * @param {object} aliases - Alias token to id.
 * @returns {Map<string, string>} The lookup.
 */
function buildLookup(ids, aliases) {
	const lookup = new Map();
	const idList = Object.keys(ids);
	const idCount = idList.length;
	for (let index = 0; index < idCount; index += 1) {
		lookup.set(tokenOf(idList[index]), idList[index]);
	}
	const aliasList = Object.keys(aliases);
	const aliasCount = aliasList.length;
	for (let index = 0; index < aliasCount; index += 1) {
		lookup.set(aliasList[index], aliases[aliasList[index]]);
	}
	return lookup;
}
const DEVICE_TYPE_LOOKUP = buildLookup(DEVICE_TYPE_ICONS, DEVICE_TYPE_ALIASES);
const OS_LOOKUP = buildLookup(OS_FALLBACK_ICONS, OS_ALIASES);
/**
 * The device type id a value names.
 * @param {*} value - A type as a source wrote it: laptop, Mobile, Access Point.
 * @returns {string} A DEVICE_TYPE_ICONS key, or '' when no table names it.
 */
export function resolveDeviceType(value) {
	return DEVICE_TYPE_LOOKUP.get(tokenOf(value)) ?? '';
}
/**
 * The OS id a value names.
 * @param {*} value - An OS as a source wrote it: macOS, Mac OS X, win32.
 * @returns {string} An OS_FALLBACK_ICONS key, or '' when no table names it.
 */
export function resolveOs(value) {
	return OS_LOOKUP.get(tokenOf(value)) ?? '';
}
/**
 * The ui-icon name for a device type.
 * @param {*} value - A device type.
 * @returns {string} Its Lucide glyph, or the generic one for an unknown type.
 */
export function deviceIcon(value) {
	const id = resolveDeviceType(value);
	if (id === '') {
		return GENERIC_DEVICE_ICON;
	}
	return DEVICE_TYPE_ICONS[id];
}
/**
 * The ui-icon name for an OS: its brand mark when brands.svg carries it,
 * else its Lucide glyph.
 * @param {*} value - An OS.
 * @returns {string} brand-<slug>, a Lucide glyph, or the generic glyph for an unknown OS.
 */
export function osIcon(value) {
	const id = resolveOs(value);
	if (id === '') {
		return GENERIC_OS_ICON;
	}
	const brandName = BRAND_PREFIX + (OS_BRANDS[id] ?? '');
	if (resolveBrandIcon(brandName) !== '') {
		return brandName;
	}
	return OS_FALLBACK_ICONS[id];
}
/**
 * The DEVICE_WORDS key that names a device type.
 * @param {*} value - A device type.
 * @returns {string} type-<id>, or type-unknown.
 */
export function deviceTypeWordKey(value) {
	return `type-${resolveDeviceType(value) || 'unknown'}`;
}
/**
 * The DEVICE_WORDS key that names an OS.
 * @param {*} value - An OS.
 * @returns {string} os-<id>, or os-unknown.
 */
export function osWordKey(value) {
	return `os-${resolveOs(value) || 'unknown'}`;
}
