/*
	Google Maps JavaScript API loader. Dynamic library import, the
	documented bootstrap: install google.maps.importLibrary once, and
	leave an importLibrary that is already there alone. The first call
	injects https://maps.googleapis.com/maps/api/js. Google replaces
	importLibrary when that script runs. No npm package.
*/
import { isFunction, isString } from 'uwc/core/utilities.js';
const DEFAULT_VERSION = 'weekly';
const CORE_LIBRARIES = [
	'maps',
	'marker',
	'geometry',
];
const SCRIPT_URL = 'https://maps.googleapis.com/maps/api/js?';
/** @type {Promise<{ok:true, maps:object}|{ok:false, errKind:string, message:string}>|null} */
let loadPromise = null;
/** @type {object|null} */
let mapsApi = null;
/** @type {string} */
let installedKey = '';
function failResult(errKind, message) {
	return {
		ok: false,
		errKind,
		message,
	};
}
function successResult(maps) {
	return {
		ok: true,
		maps,
	};
}
function lowerCap(letter) {
	return `_${letter.toLowerCase()}`;
}
function camelToSnake(key) {
	return key.replace(/[A-Z]/g, lowerCap);
}
function normalizeLibraries(libraries) {
	if (Array.isArray(libraries) && libraries.length > 0) {
		return libraries;
	}
	if (isString(libraries) && libraries.trim()) {
		return libraries.split(',').map(trimLibrary).filter(Boolean);
	}
	return [];
}
function trimLibrary(value) {
	return String(value).trim();
}
function libraryOrder(libraries) {
	const ordered = CORE_LIBRARIES.slice();
	const extras = normalizeLibraries(libraries);
	const count = extras.length;
	for (let index = 0; index < count; index += 1) {
		const libraryName = extras[index];
		if (libraryName && !ordered.includes(libraryName)) {
			ordered.push(libraryName);
		}
	}
	return ordered;
}
function bootstrapParameters(options) {
	const parameters = {
		key: options.apiKey,
		v: options.version || DEFAULT_VERSION,
	};
	if (options.language) {
		parameters.language = options.language;
	}
	if (options.region) {
		parameters.region = options.region;
	}
	return parameters;
}
function mapsRoot() {
	const root = globalThis.google || {};
	globalThis.google = root;
	const maps = root.maps || {};
	root.maps = maps;
	return maps;
}
function copyBootstrapParams(params, parameters) {
	const keys = Object.keys(parameters);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const key = keys[index];
		params.set(camelToSnake(key), String(parameters[key]));
	}
}
/*
	Google replaces importLibrary before calling __ib__. If that callback
	runs while the forwarder is still installed, calling it again recurses.
	A failed script clears the pending promise so the next import injects again.
*/
class GoogleBootstrap {
	constructor(parameters) {
		this.maps = mapsRoot();
		this.parameters = parameters;
		this.requested = new Set();
		this.scriptPromise = null;
		this.scriptReject = null;
		this.importForwarder = (libraryName) => {
			return this.importLibrary(libraryName);
		};
		this.scriptExecutor = (accept, reject) => {
			this.openScript(accept, reject);
		};
	}
	install() {
		if (isFunction(this.maps.importLibrary)) {
			return this.maps;
		}
		this.maps.importLibrary = this.importForwarder;
		return this.maps;
	}
	async importLibrary(libraryName) {
		this.requested.add(libraryName);
		await this.beginScript();
		return this.finishImport(libraryName);
	}
	finishImport(libraryName) {
		if (this.maps.importLibrary === this.importForwarder) {
			return Promise.reject(new Error('Google Maps loaded without replacing importLibrary'));
		}
		return this.maps.importLibrary(libraryName);
	}
	beginScript() {
		if (this.scriptPromise) {
			return this.scriptPromise;
		}
		this.scriptPromise = new Promise(this.scriptExecutor);
		return this.scriptPromise;
	}
	openScript(accept, reject) {
		const script = document.createElement('script');
		const params = new URLSearchParams();
		params.set('libraries', Array.from(this.requested).join(','));
		copyBootstrapParams(params, this.parameters);
		params.set('callback', 'google.maps.__ib__');
		script.src = `${SCRIPT_URL}${params.toString()}`;
		script.async = true;
		this.maps.__ib__ = accept;
		this.scriptReject = reject;
		script.addEventListener('error', this, {
			once: true,
		});
		const nonceHolder = document.querySelector('script[nonce]');
		if (nonceHolder?.nonce) {
			script.nonce = nonceHolder.nonce;
		}
		document.head.append(script);
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'error': {
				this.handleScriptError();
				break;
			}
			default: {
				break;
			}
		}
	}
	handleScriptError() {
		this.scriptPromise = null;
		const reject = this.scriptReject;
		this.scriptReject = null;
		if (reject) {
			reject(new Error('The Google Maps JavaScript API could not load.'));
		}
	}
}
function installGoogleBootstrap(parameters) {
	const bootstrap = new GoogleBootstrap(parameters);
	return bootstrap.install();
}
async function importLibraries(libraries) {
	const maps = globalThis.google.maps;
	const count = libraries.length;
	for (let index = 0; index < count; index += 1) {
		await maps.importLibrary(libraries[index]);
	}
	return maps;
}
/**
 * Load the Maps JavaScript API once and import maps, marker, then geometry.
 * @param {{ apiKey: string, version?: string, language?: string, region?: string, libraries?: string[]|string }} options
 * @returns {Promise<{ok:true, maps:object}|{ok:false, errKind:string, message:string}>}
 */
export async function loadGoogleMapsApi(options) {
	const apiKey = String(options?.apiKey || '').trim();
	if (!apiKey) {
		return failResult('missing-key', 'A Google Maps API key is required (state.apiKey)');
	}
	if (loadPromise) {
		return loadPromise;
	}
	loadPromise = loadGoogleMapsApiOnce(apiKey, options);
	const outcome = await loadPromise;
	if (!outcome.ok) {
		loadPromise = null;
	}
	return outcome;
}
async function loadGoogleMapsApiOnce(apiKey, options) {
	installGoogleBootstrap(bootstrapParameters({
		apiKey,
		version: options?.version || DEFAULT_VERSION,
		language: options?.language || '',
		region: options?.region || '',
	}));
	let maps = null;
	try {
		maps = await importLibraries(libraryOrder(options?.libraries));
	} catch (cause) {
		return failResult('script-error', cause?.message ?? 'Failed to load the Google Maps JavaScript API');
	}
	if (!maps) {
		return failResult('load-incomplete', 'Google Maps loaded without a maps namespace');
	}
	mapsApi = maps;
	installedKey = apiKey;
	return successResult(maps);
}
/** Reset the singleton (tests / hot-reload). Does not unload Google's script. */
export function resetGoogleMapsLoader() {
	loadPromise = null;
	mapsApi = null;
	installedKey = '';
}
export function getGoogleMapsApi() {
	return mapsApi || globalThis.google?.maps || null;
}
export function getInstalledMapsKey() {
	return installedKey;
}
