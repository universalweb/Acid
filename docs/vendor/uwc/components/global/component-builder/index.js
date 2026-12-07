/**
 * <i0-component name="component-builder" tag="ui-component-builder" version="3.6.0">
 *
 * NAME: component-builder
 * TAG: ui-component-builder
 * VERSION: 3.6.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A builder for any component on a demo page, driven by drop-downs,
 * with one demo area and one code area that shows the HTML and the JS.
 * With no controls it reads the component's manifest: each attribute
 * row that names a key of the component's state becomes a control, a
 * drop-down for a row with values, a switch for a boolean, a text field
 * for a string and a number stepper for a number. A row typed
 * number|null or string|number gets a text field that writes the number
 * its words read as, null for an empty field, or the words, each where
 * the type takes it. A stage shows the sample in its container on a
 * plain, pattern or photo ground. A drop-down writes the value at its
 * place, so a number stays a number and true stays a boolean. Each
 * record in controls draws one labelled control, grouped by group. An
 * off rule of when and reason disables a control, shows the reason, and
 * makes it write its resting value. states lets one control write
 * several keys. container true outlines the sample's container while
 * that control is on. The code names only the keys that differ from the
 * component's defaults, as .state bindings in the HTML and as the
 * constructor state in the JS. The pencil emits component-builder:edit
 * with the HTML, and a camera menu saves or copies a picture of the
 * stage or of the component alone. A script or an agent can read and
 * set every option, and take the code, through methods. A component
 * that shows nothing until it opens marks the row that opens it with
 * trigger true: an attribute row, whose key the stage writes true, or a
 * method row, which it calls. The stage then draws an Open button. A
 * component filed under overlays that has an open row and marks none,
 * or a component with no controls, leaves the builder hidden. A part
 * filed under overlays with no open row, such as a palette's row, shows
 * as drawn. A list row with no sample starts empty.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-component-builder
 *   .state.tag=${this.state.tag}
 *   .state.sample=${this.state.sample}
 *   .state.controls=${this.state.controls}
 *   .state.picked=${this.state.picked}
 *   @component-builder:edit=${this.handleBuilderEdit}></ui-component-builder>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // detail.data carries { code }. With no controls the builder reads
 * // them from the manifest of the component named by tag.
 * static state = {
 *   tag: 'ui-button',
 *   sample: {
 *     text: 'Save',
 *   },
 *   picked: {
 *     tone: 'primary',
 *   },
 *   controls: [
 *     {
 *       key: 'variant',
 *       label: 'Variant',
 *       group: 'Look',
 *       values: [
 *         'solid',
 *         'outline',
 *         'ghost',
 *         'link',
 *       ],
 *     },
 *     {
 *       key: 'tone',
 *       label: 'Tone',
 *       group: 'Look',
 *       values: [
 *         'neutral',
 *         'primary',
 *       ],
 *     },
 *     {
 *       key: 'blur',
 *       label: 'Blur',
 *       group: 'Effects',
 *       values: [
 *         false,
 *         true,
 *         6,
 *         12,
 *       ],
 *     },
 *   ],
 * };
 * handleBuilderEdit(domEvent) {
 *   this.state.liveCode = domEvent.detail?.data?.code ?? '';
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * component-builder:edit { code:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-demo-page
 * ui-demo-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/code-block/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/menu/index.js';
import 'uwc/panel/index.js';
import 'uwc/region-bar/index.js';
import 'uwc/toggle-group/index.js';
import { WebComponent } from 'uwc';
import { pictureOf } from 'uwc/core/ai/picture.js';
import { writeImageToClipboard } from 'uwc/core/clipboard.js';
import { downloadBlob } from 'uwc/core/files/download.js';
import { mergeWords } from 'uwc/core/format/text.js';
import { inheritedManifest } from 'uwc/core/manifest/inherit.js';
import { valueSource } from 'uwc/core/manifest/values.js';
import {
	hasOwn,
	isArray,
	isBoolean,
	isFiniteNumber,
	isFunction,
	isObject,
	isString,
	plainEqual,
} from 'uwc/core/utilities.js';
import { BUILDER_TOOLS } from './aiTools.js';
import { UIComponentBuilderGroup } from './group.js';
import { hostTemplate } from './live.js';
import {
	controls as manifestControls,
	fitsText,
	ruleHolds,
	sample as manifestSample,
	shows,
	slotted as manifestSlotted,
	trigger as manifestTrigger,
} from './rows.js';
// The words the builder paints. A page passes its own through the words key.
const BUILDER_WORDS = Object.freeze({
	backdrop: 'Backdrop',
	plain: 'Plain',
	pattern: 'Pattern',
	photo: 'Photo',
	container: 'Container',
	edit: 'Edit in Live',
	open: 'Open',
	picture: 'Picture',
	saveStage: 'Save stage as PNG',
	copyStage: 'Copy stage',
	saveSample: 'Save component as PNG',
	copySample: 'Copy component',
	copied: 'Picture copied',
	copyFailed: 'The picture could not be copied',
	pictureFailed: 'The picture could not be taken',
});
// The stage's grounds. A pattern or a photo shows what a see-through face does to what lies behind it.
function groundItemsFor(words) {
	return [
		{
			value: 'plain',
			label: words.plain,
		},
		{
			value: 'pattern',
			label: words.pattern,
		},
		{
			value: 'photo',
			label: words.photo,
		},
	];
}
// The picture menu: the stage on its ground, or the component alone, saved as a file or copied.
function pictureItemsFor(words) {
	return [
		{
			value: 'stage:save',
			label: words.saveStage,
			icon: 'download',
		},
		{
			value: 'stage:copy',
			label: words.copyStage,
			icon: 'copy',
		},
		{
			value: 'picture-separator',
			separator: true,
		},
		{
			value: 'sample:save',
			label: words.saveSample,
			icon: 'download',
		},
		{
			value: 'sample:copy',
			label: words.copySample,
			icon: 'copy',
		},
	];
}
// How each subject is pictured: the stage on the colour behind it, the component alone on clear with room round it.
export const PICTURE_OPTIONS = Object.freeze({
	stage: Object.freeze({
		background: 'page',
	}),
	sample: Object.freeze({
		padding: 16,
	}),
});
const PICTURE_ACTIONS = new Set([
	'save',
	'copy',
]);
/**
 * What a picture menu value asks for.
 * @param {string} value - subject:action, as stage:save or sample:copy.
 * @returns {{subject: string, action: string}|null} The request, or null for any other value.
 */
export function readPictureChoice(value) {
	if (!isString(value)) {
		return null;
	}
	const [
		subject,
		action,
	] = value.split(':');
	if (!hasOwn(PICTURE_OPTIONS, subject) || !PICTURE_ACTIONS.has(action)) {
		return null;
	}
	return {
		subject,
		action,
	};
}
// A ground's cross-fade on the stage.
function isGroundFade(animation) {
	return animation.effect?.target?.classList?.contains('component-builder-ground') === true;
}
// A fade that ends, or is cut short by the next switch, has settled either way.
function fadeSettled() {
	return null;
}
function fadeFinished(animation) {
	return animation.finished.then(fadeSettled, fadeSettled);
}
// The image a picture holds. A failed picture rejects, so the clipboard write it feeds fails too.
function pictureBlob(shot) {
	if (shot.ok === true) {
		return shot.blob;
	}
	return Promise.reject(new Error(shot.message));
}
// The control kinds a record may name. Any other name, or none, reads as a select.
const KINDS = new Set([
	'select',
	'text',
	'number',
	'switch',
]);
// What the builder knows of a component before its manifest loads, or when it will not.
const NO_MANIFEST = Object.freeze({
	className: '',
	dirName: '',
	controls: [],
	sample: {},
	slotted: [],
	shows: false,
	trigger: null,
});
// The words a value shows: its own, or the control's word for the empty value.
function valueWords(control, value) {
	if (value === '') {
		return control.blank ?? 'none';
	}
	return String(value);
}
// A select that does not list its resting value leads with it, so it never shows nothing.
function selectValues(values, rest) {
	if (values.includes(rest)) {
		return values;
	}
	return [rest, ...values];
}
/*
 * The items a drop-down lists. Each carries its value's place, and the
 * control reads the value back from that place, so the value keeps its type.
 */
function controlItems(control, values) {
	const items = [];
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		items.push({
			value: String(index),
			label: valueWords(control, values[index]),
		});
	}
	return items;
}
// A control's kind: one the builder draws, else a select.
function controlKind(control) {
	return KINDS.has(control.control) ? control.control : 'select';
}
function listedValues(control) {
	return isArray(control.values) ? control.values : [];
}
// A stepper's value keeps inside the bounds its control gives.
function withinBounds(control, value) {
	if (isFiniteNumber(control.min) && value < control.min) {
		return false;
	}
	return !(isFiniteNumber(control.max) && value > control.max);
}
/*
 * Whether a value is one the control could hand over itself: a value a
 * select lists, a field's string (or the number or null its row's type
 * takes), a stepper's number inside its bounds, or a switch's boolean.
 */
function fitsControl(control, value, rest) {
	switch (controlKind(control)) {
		case 'text': {
			return fitsText(value, control.accepts);
		}
		case 'number': {
			return isFiniteNumber(value) && withinBounds(control, value);
		}
		case 'switch': {
			return isBoolean(value);
		}
		default: {
			return selectValues(listedValues(control), rest).includes(value);
		}
	}
}
function controlByKey(controls, key) {
	const count = controls.length;
	for (let index = 0; index < count; index += 1) {
		if (controls[index].key === key) {
			return controls[index];
		}
	}
	return null;
}
function refusedPick(key, error, message) {
	return {
		ok: false,
		key,
		error,
		message,
	};
}
// One option as a script or an agent reads it: the row the inspector draws, less its drawing parts.
function optionRecord(control, row) {
	return {
		key: row.key,
		label: row.label,
		group: control.group ?? '',
		control: row.control,
		values: row.values,
		accepts: row.accepts,
		value: row.value,
		off: row.off,
		reason: row.reason,
		hint: row.hint,
		min: row.min,
		max: row.max,
		step: row.step,
	};
}
// A field control at rest: the sample's field, else the component's, else an empty field or a switch that is off.
function fieldRest(view, control) {
	const rowKey = control.path[0];
	const fieldKey = control.path[1];
	const seeded = view.seed[rowKey]?.[fieldKey];
	if (seeded !== undefined) {
		return seeded;
	}
	const fallback = view.defaults[rowKey]?.[fieldKey];
	if (fallback !== undefined) {
		return fallback;
	}
	return control.control === 'switch' ? false : '';
}
/*
 * A field control writes its field into a copy of its row's object, in the
 * field's place. An empty field, and a switch that is off where the sample sets
 * nothing, leave the field out, so the code names only the fields that show.
 */
function writeField(state, control, value, seed) {
	const rowKey = control.path[0];
	const fieldKey = control.path[1];
	const current = isObject(state[rowKey]) ? state[rowKey] : {};
	const seeded = isObject(seed[rowKey]) ? seed[rowKey] : {};
	const unset = value === '' || value === undefined || (value === false && !hasOwn(seeded, fieldKey));
	const next = {};
	const keys = Object.keys(current);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const key = keys[index];
		if (key !== fieldKey) {
			next[key] = current[key];
		} else if (!unset) {
			next[key] = value;
		}
	}
	if (!unset && !hasOwn(current, fieldKey)) {
		next[fieldKey] = value;
	}
	state[rowKey] = next;
}
// A control that sets several keys writes its value's keys, and every other key it can set goes back to the component's default.
function writeStates(state, states, value, defaults) {
	const picked = states[value] ?? {};
	const patches = Object.values(states);
	const patchCount = patches.length;
	for (let index = 0; index < patchCount; index += 1) {
		const keys = Object.keys(patches[index]);
		const keyCount = keys.length;
		for (let keyIndex = 0; keyIndex < keyCount; keyIndex += 1) {
			const key = keys[keyIndex];
			state[key] = hasOwn(picked, key) ? picked[key] : defaults[key];
		}
	}
}
// The keys of a state that differ from the defaults and can be written as source, each with its source.
function differingKeys(state, defaults) {
	const keys = Object.keys(state);
	const keyCount = keys.length;
	const parts = [];
	for (let index = 0; index < keyCount; index += 1) {
		const key = keys[index];
		if (plainEqual(state[key], defaults[key])) {
			continue;
		}
		const source = valueSource(state[key]);
		if (source !== '') {
			parts.push({
				key,
				source,
			});
		}
	}
	return parts;
}
function bindingText(part) {
	return `.state.${part.key}=\${${part.source}}`;
}
// Every key of a slotted child's state, with its source.
function childParts(state) {
	const keys = Object.keys(state);
	const keyCount = keys.length;
	const parts = [];
	for (let index = 0; index < keyCount; index += 1) {
		parts.push({
			key: keys[index],
			source: valueSource(state[keys[index]]),
		});
	}
	return parts;
}
// The slotted children as HTML, a line each, nested a step deeper than their parent.
function childLines(nodes, depth) {
	const indent = '  '.repeat(depth);
	const lines = [];
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const node = nodes[index];
		const slot = node.slot ? ` slot="${node.slot}"` : '';
		const bindings = childParts(node.state).map(bindingText);
		const head = `${indent}<${node.tag}${slot}${bindings.length > 0 ? ` ${bindings.join(' ')}` : ''}>`;
		if (node.children.length === 0) {
			lines.push(`${head}</${node.tag}>`);
			continue;
		}
		lines.push(head, ...childLines(node.children, depth + 1), `${indent}</${node.tag}>`);
	}
	return lines;
}
function bindingLine(part) {
	return `  ${bindingText(part)}`;
}
function propertyLine(part) {
	return `  ${part.key}: ${part.source},`;
}
// The HTML: no keys is the bare tag, one key stays on one line, more take a line each. Slotted children sit inside, a line each.
function htmlSource(tag, parts, children) {
	let openTag = `<${tag}`;
	if (parts.length === 1) {
		openTag += ` ${bindingText(parts[0])}`;
	} else if (parts.length > 1) {
		openTag += `\n${parts.map(bindingLine).join('\n')}`;
	}
	if (children.length === 0) {
		return `${openTag}></${tag}>`;
	}
	return `${openTag}>\n${childLines(children, 1).join('\n')}\n</${tag}>`;
}
// The class a slotted child's tag names, and the folder it imports from.
function childImport(tag) {
	return {
		className: customElements.get(tag)?.name ?? 'HTMLElement',
		dirName: tag.startsWith('ui-') ? tag.slice(3) : tag,
	};
}
// One import line for each class the slotted children build, each named once.
function childImports(nodes, lines, seen) {
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const names = childImport(nodes[index].tag);
		if (!seen.has(names.className)) {
			seen.add(names.className);
			lines.push(`import { ${names.className} } from 'uwc/${names.dirName}/index.js';`);
		}
		childImports(nodes[index].children, lines, seen);
	}
}
// Each slotted child built with its state and slot, its own children appended, then appended to its parent.
function childBuilds(nodes, parentName, lines, counter) {
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const node = nodes[index];
		counter.count += 1;
		const childName = `child${counter.count}`;
		const entries = childParts(node.state).map((part) => {
			return `${part.key}: ${part.source}`;
		});
		const state = entries.length > 0 ? `{ ${entries.join(', ')} }` : '';
		lines.push(`const ${childName} = new ${childImport(node.tag).className}(${state});`);
		if (node.slot) {
			lines.push(`${childName}.slot = '${node.slot}';`);
		}
		childBuilds(node.children, childName, lines, counter);
		lines.push(`${parentName}.append(${childName});`);
	}
}
// The JS: import the classes, build the host with the keys that differ, append its slotted children, and append it.
function jsSource(className, dirName, parts, children) {
	const lines = [`import { ${className} } from 'uwc/${dirName}/index.js';`];
	childImports(children, lines, new Set([className]));
	if (parts.length === 0) {
		lines.push(`const host = new ${className}();`);
	} else {
		lines.push(`const host = new ${className}({`, ...parts.map(propertyLine), '});');
	}
	childBuilds(children, 'host', lines, {
		count: 0,
	});
	lines.push('document.body.append(host);');
	return lines.join('\n');
}
/*
 * A sample class's defaults, so the code names only what differs. The data
 * keys are the template every instance starts from (the class's fold plan). A
 * key the class computes with a getter runs on an instance and throws when read
 * off the class, so its default is read from one instance, never attached.
 */
function classDefaults(SampleClass) {
	if (!isFunction(SampleClass?.ensureStateFoldPlan)) {
		return SampleClass?.state ?? {};
	}
	const plan = SampleClass.ensureStateFoldPlan();
	const defaults = {};
	const dataCount = plan.keys.length;
	for (let index = 0; index < dataCount; index += 1) {
		defaults[plan.keys[index]] = plan.values[index];
	}
	const keys = Object.getOwnPropertyNames(SampleClass.ensureMergedState());
	const keyCount = keys.length;
	let probe = null;
	for (let index = 0; index < keyCount; index += 1) {
		const key = keys[index];
		if (hasOwn(defaults, key)) {
			continue;
		}
		if (!probe) {
			probe = new SampleClass();
		}
		defaults[key] = probe.state[key];
	}
	return defaults;
}
// What the builder keeps of a loaded manifest.
function readManifest(manifest, defaults) {
	return {
		className: isString(manifest.className) ? manifest.className : '',
		dirName: isString(manifest.dirName) ? manifest.dirName : '',
		controls: manifestControls(manifest.attributes, defaults),
		sample: manifestSample(manifest.attributes, defaults),
		slotted: manifestSlotted(manifest.slots),
		shows: shows(manifest, defaults),
		trigger: manifestTrigger(manifest, defaults),
	};
}
function groupKey(group) {
	return group.id;
}
// The stage holds one sample, so the list keeps its element while the options change.
function sampleKey() {
	return 'sample';
}
export class UIComponentBuilder extends WebComponent {
	static url = import.meta.url;
	static styles = {
		contentRise: '../../core/dom/content-rise.css',
		componentBuilder: './index.css',
	};
	static defaultWords = BUILDER_WORDS;
	static aiTools = BUILDER_TOOLS;
	static state = {
		heading: 'Builder',
		description: '',
		// The tag of the component the builder builds.
		tag: '',
		// The state the sample starts from, such as its words. It wins over a starting sample the manifest gives.
		sample: {},
		/*
		 * One record per control, in order: { key, label, group, control,
		 * values, blank, states, placeholder, hint, min, max, step, container,
		 * off }. control is select (a drop-down), text (a field), number (a
		 * stepper) or switch; a record that names no kind, or another one,
		 * is a select. A select lists values, and a pick writes the value at
		 * its place, so a number stays a number and true stays a boolean. blank
		 * names the empty value. states maps a value to the state it writes, for
		 * a control that sets several keys. container marks a control that sizes
		 * the sample against its container, so the stage outlines the container
		 * while it is on. off lists { when, reason }: while every key of when
		 * holds one of its values, or none of them under { not }, the control is
		 * off, says why, and writes its resting value. Empty reads the controls
		 * from the component's manifest.
		 */
		controls: [],
		// The value of each control, by key. A missing key rests on the sample, then on the component's default.
		picked: {},
		// The stage's ground: plain, pattern or photo.
		ground: 'plain',
		/*
		 * The width the sample's lane takes when the stage has room, as a CSS
		 * length. Empty is 18rem, a page column. A sample that lays out across a
		 * page, such as a composer, takes a wider lane.
		 */
		laneSize: '',
		// The words the builder paints, over its defaultWords. A new object replaces the last one whole.
		words: {},
		// The ground switch's and the picture menu's rows, built from the words.
		groundItems: [],
		pictureItems: [],
		// True once the builder has controls it should show.
		shown: false,
		groups: [],
		sampleRows: [],
		framed: false,
		// What opens a sample that shows nothing until it opens, from its manifest: { key } or { method }, else null.
		trigger: null,
		// The sample as HTML and as JS, and the pair as the code block's sources.
		code: '',
		js: '',
		codeSources: [],
	};
	// The manifest's part of the view, for the tag it was read for.
	manifestTag = '';
	manifestInfo = NO_MANIFEST;
	// The sample class the defaults were read for, and those defaults.
	sampleDefaultsClass = null;
	sampleDefaults = {};
	// The state last handed to the sample: the next sync hands it only what changed since.
	handedState = null;
	// The root last built for a sample with slotted children, released when the next is built.
	slottedRoot = null;
	// The sample on the stage, held weakly for its picture.
	sampleRef = null;
	onConnect() {
		super.onConnect();
		this.observe([
			'tag',
			'sample',
			'controls',
			'picked',
		], this.syncView);
		this.observe(['words'], this.syncWords, {
			immediate: true,
		});
		this.syncView();
	}
	// The sample component's own defaults, read once for each class.
	defaultsOf() {
		const SampleClass = customElements.get(this.state.tag) ?? null;
		if (SampleClass !== this.sampleDefaultsClass) {
			this.sampleDefaultsClass = SampleClass;
			this.sampleDefaults = classDefaults(SampleClass);
		}
		return this.sampleDefaults;
	}
	/*
	 * What one sync works from: the page's own controls and sample, else the
	 * manifest's. The page's sample keys win over the manifest's.
	 */
	viewOf() {
		const defaults = this.defaultsOf();
		const given = isArray(this.state.controls) ? this.state.controls : [];
		if (given.length > 0) {
			return {
				controls: given,
				seed: this.state.sample,
				defaults,
				fromPage: true,
			};
		}
		return {
			controls: this.manifestInfo.controls,
			seed: {
				...this.manifestInfo.sample,
				...this.state.sample,
			},
			defaults,
			fromPage: false,
		};
	}
	// A control at rest: empty for one that writes several keys, else the sample's value, else the component's.
	restValue(view, control) {
		if (isObject(control.states)) {
			return '';
		}
		if (isArray(control.path)) {
			return fieldRest(view, control);
		}
		const seeded = view.seed[control.key];
		if (seeded !== undefined) {
			return seeded;
		}
		const fallback = view.defaults[control.key];
		return fallback === undefined ? '' : fallback;
	}
	pickedValue(view, control) {
		const picked = this.state.picked[control.key];
		if (picked !== undefined) {
			return picked;
		}
		return this.restValue(view, control);
	}
	offReason(control, values) {
		const rules = isArray(control.off) ? control.off : [];
		const ruleCount = rules.length;
		for (let index = 0; index < ruleCount; index += 1) {
			if (ruleHolds(rules[index].when, values)) {
				return rules[index].reason;
			}
		}
		return '';
	}
	/*
	 * Each control's value, and why it is off when it is. A rule reads what
	 * the other controls hold, and an off control holds its resting value, so
	 * the reads go round until nothing changes: a fill that goes off frees the
	 * hover it had turned off.
	 */
	settle(view) {
		const controls = view.controls;
		const count = controls.length;
		const values = {};
		const reasons = {};
		for (let index = 0; index < count; index += 1) {
			values[controls[index].key] = this.pickedValue(view, controls[index]);
		}
		let changed = true;
		for (let round = 0; changed && round <= count; round += 1) {
			changed = false;
			for (let index = 0; index < count; index += 1) {
				const control = controls[index];
				const reason = this.offReason(control, values);
				const value = reason ? this.restValue(view, control) : this.pickedValue(view, control);
				reasons[control.key] = reason;
				if (values[control.key] !== value) {
					values[control.key] = value;
					changed = true;
				}
			}
		}
		return {
			values,
			reasons,
		};
	}
	/*
	 * The whole state of the sample. Every key a control owns is written, so a
	 * value set back to its rest clears: a state merge never drops a key that
	 * a later state leaves out.
	 */
	sampleState(view, values) {
		const state = {
			...view.seed,
		};
		const controls = view.controls;
		const count = controls.length;
		for (let index = 0; index < count; index += 1) {
			const control = controls[index];
			if (isObject(control.states)) {
				writeStates(state, control.states, values[control.key], view.defaults);
			} else if (isArray(control.path)) {
				writeField(state, control, values[control.key], view.seed);
			} else {
				state[control.key] = values[control.key];
			}
		}
		return state;
	}
	/*
	 * The controls by group, in the order each group first appears. Each row
	 * carries what it draws: the value, the items of a drop-down, and the
	 * reason it is off, else its own hint.
	 */
	groupRows(view, values, reasons) {
		const groups = [];
		const byName = new Map();
		const controls = view.controls;
		const count = controls.length;
		for (let index = 0; index < count; index += 1) {
			const control = controls[index];
			const groupName = control.group ?? '';
			if (!byName.has(groupName)) {
				const group = {
					id: `group-${groups.length}`,
					label: groupName,
					// The workbench rises first, then each group a step after the one before it.
					order: groups.length + 2,
					controls: [],
				};
				byName.set(groupName, group);
				groups.push(group);
			}
			byName.get(groupName).controls.push(this.controlRow(view, control, values[control.key], reasons[control.key]));
		}
		return groups;
	}
	// Every key of the row's state, so a merge clears what a later row leaves out.
	controlRow(view, control, value, reason) {
		const kind = controlKind(control);
		const values = kind === 'select' ? selectValues(listedValues(control), this.restValue(view, control)) : [];
		return {
			id: control.key,
			key: control.key,
			label: control.label ?? control.key,
			control: kind,
			values,
			items: controlItems(control, values),
			value,
			selected: String(values.indexOf(value)),
			placeholder: control.placeholder ?? '',
			accepts: control.accepts ?? null,
			min: control.min ?? null,
			max: control.max ?? null,
			step: control.step ?? 1,
			hint: control.hint ?? '',
			reason,
			off: reason !== '',
		};
	}
	// The lane's width, while the page sets one.
	laneStyle() {
		return {
			'--component-builder-lane-size': this.state.laneSize || null,
		};
	}
	// The stage outlines the sample's container while a control that sizes the sample against it is on.
	framedBy(view, values) {
		const controls = view.controls;
		const count = controls.length;
		for (let index = 0; index < count; index += 1) {
			if (controls[index].container === true && values[controls[index].key] === true) {
				return true;
			}
		}
		return false;
	}
	// A page's own controls always show. Controls read from the manifest show only where the builder fits the component.
	isShown(view) {
		if (view.controls.length === 0) {
			return false;
		}
		return view.fromPage || this.manifestInfo.shows;
	}
	// The class name and folder the JS imports from: the manifest's, else the class's own name and the tag's.
	importNames() {
		const tag = this.state.tag;
		const fallbackDir = tag.startsWith('ui-') ? tag.slice(3) : tag;
		return {
			className: this.manifestInfo.className || customElements.get(tag).name,
			dirName: this.manifestInfo.dirName || fallbackDir,
		};
	}
	// The sample as code: the HTML the Live editor reads, and the JS that builds it.
	codeOf(view, state) {
		const parts = differingKeys(state, view.defaults);
		const names = this.importNames();
		const children = this.manifestInfo.slotted;
		return {
			html: htmlSource(this.state.tag, parts, children),
			js: jsSource(names.className, names.dirName, parts, children),
		};
	}
	writeCode(view, state) {
		const sources = this.codeOf(view, state);
		this.state.code = sources.html;
		this.state.js = sources.js;
		this.state.codeSources = [
			{
				id: 'html',
				label: 'HTML',
				code: sources.html,
				language: 'html',
			},
			{
				id: 'js',
				label: 'JS',
				code: sources.js,
				language: 'js',
			},
		];
	}
	/*
	 * The groups, the sample and the code follow the picks. They are written
	 * here, on a change, never in render. The sample's class must be defined
	 * before its defaults can be read. Without controls the host is hidden and
	 * draws nothing.
	 */
	syncView() {
		const tag = this.state.tag;
		if (!isString(tag) || tag === '') {
			return;
		}
		if (!customElements.get(tag)) {
			this.syncWhenDefined(tag);
			return;
		}
		this.loadManifest(tag);
		const view = this.viewOf();
		const shown = this.isShown(view);
		this.state.shown = shown;
		this.hidden = !shown;
		if (!shown) {
			this.state.groups = [];
			this.state.sampleRows = [];
			this.handedState = null;
			return;
		}
		const settled = this.settle(view);
		const state = this.sampleState(view, settled.values);
		this.state.trigger = this.manifestInfo.trigger;
		this.state.groups = this.groupRows(view, settled.values, settled.reasons);
		this.state.sampleRows = [this.sampleChange(state)];
		this.state.framed = this.framedBy(view, settled.values);
		this.writeCode(view, state);
	}
	/*
	 * What the sample is handed: its whole state the first time, then only the
	 * keys that changed since. The list merges a row's later state into the
	 * sample, so handing every key would write a control's resting value back
	 * over a key the component writes itself (an image's loaded latch, the press
	 * that opens a video) each time another control changed. An object the field
	 * controls build again with the same fields is not a change.
	 */
	sampleChange(state) {
		const handed = this.handedState;
		this.handedState = state;
		if (!handed) {
			return state;
		}
		const change = {};
		const keys = Object.keys(state);
		const count = keys.length;
		for (let index = 0; index < count; index += 1) {
			const key = keys[index];
			if (!Object.is(state[key], handed[key]) && !plainEqual(state[key], handed[key])) {
				change[key] = state[key];
			}
		}
		return change;
	}
	async syncWhenDefined(tag) {
		await customElements.whenDefined(tag);
		this.syncView();
	}
	/*
	 * The manifest is read once for a tag: its controls, starting sample and the
	 * names the JS imports. A manifest that does not load leaves the builder on
	 * the page's controls, and hidden when it has none.
	 */
	async loadManifest(tag) {
		if (this.manifestTag === tag) {
			return;
		}
		this.manifestTag = tag;
		this.manifestInfo = NO_MANIFEST;
		const loaded = await inheritedManifest(customElements.get(tag));
		if (this.manifestTag !== tag || loaded?.ok !== true) {
			return;
		}
		this.manifestInfo = readManifest(loaded.manifest, this.defaultsOf());
		this.syncView();
	}
	/*
	 * The sample is built once. The list hands it each later state, so it keeps
	 * its element while the options change. A component that holds content is
	 * built with the children its manifest's slot rows give, from strings as the
	 * Live section builds its canvas: each tag is held to a ui- name and each
	 * state rides as a bound value, never as markup.
	 */
	liveSample(state) {
		const children = this.manifestInfo.slotted;
		const template = children.length > 0 ? hostTemplate({
			tag: this.state.tag,
			state,
			children,
		}) : null;
		if (!template) {
			const SampleClass = customElements.get(this.state.tag);
			return this.keepSample(new SampleClass(state));
		}
		const root = this.htmlElement(template.strings, ...template.values);
		if (this.slottedRoot !== null && this.slottedRoot !== root) {
			this.releaseHtmlElement(this.slottedRoot);
		}
		this.slottedRoot = root;
		return this.keepSample(root);
	}
	keepSample(element) {
		this.sampleRef = new WeakRef(element);
		return element;
	}
	// The builder's words: its defaults under the page's own. The item lists are rebuilt only when the words change.
	syncWords() {
		const words = mergeWords(this.constructor.defaultWords, this.state.words);
		this.state.groundItems = groundItemsFor(words);
		this.state.pictureItems = pictureItemsFor(words);
	}
	word(key) {
		return mergeWords(this.constructor.defaultWords, this.state.words)[key];
	}
	backdropWord() {
		return this.word('backdrop');
	}
	containerWord() {
		return this.word('container');
	}
	editWord() {
		return this.word('edit');
	}
	pictureWord() {
		return this.word('picture');
	}
	openWord() {
		return this.word('open');
	}
	/**
	 * Every option the builder shows, in order, as it holds now.
	 * @returns {object[]} { key, label, group, control, values, value, off, reason, hint, min, max, step } for each.
	 */
	options() {
		const view = this.viewOf();
		const settled = this.settle(view);
		const controls = view.controls;
		const count = controls.length;
		const records = [];
		for (let index = 0; index < count; index += 1) {
			const control = controls[index];
			records.push(optionRecord(control, this.controlRow(view, control, settled.values[control.key], settled.reasons[control.key])));
		}
		return records;
	}
	/**
	 * Set one option, as its control does. A select takes a value it lists, a
	 * text field a string, or the number or null its row's type takes, a stepper
	 * a number inside its bounds and a switch a boolean. The answer is what the option holds once the rules settle: an
	 * option another one turns off keeps its resting value and says why.
	 * @param {string} key - The option's key, from options().
	 * @param {*} value - The value.
	 * @returns {object} { ok: true, key, value, off, reason } or { ok: false, key, error, message }.
	 */
	pick(key, value) {
		const view = this.viewOf();
		const control = controlByKey(view.controls, key);
		if (control === null) {
			return refusedPick(key, 'unknown-option', 'No option has that key; options() lists them.');
		}
		if (!fitsControl(control, value, this.restValue(view, control))) {
			return refusedPick(key, 'invalid-value', 'That value does not fit the option.');
		}
		this.state.picked = {
			...this.state.picked,
			[key]: value,
		};
		const settled = this.settle(view);
		return {
			ok: true,
			key,
			value: settled.values[key],
			off: settled.reasons[key] !== '',
			reason: settled.reasons[key],
		};
	}
	// Every option back to its resting value.
	reset() {
		this.state.picked = {};
	}
	/**
	 * The sample as code, from the picks as they are now: a pick made a moment
	 * ago is in it before the code block shows it.
	 * @param {string} [kind] - 'html' (the default) or 'js'.
	 * @returns {string} The markup the Live editor reads, or the script that builds the sample. Empty before the component is defined.
	 */
	code(kind) {
		if (!customElements.get(this.state.tag)) {
			return '';
		}
		const view = this.viewOf();
		const settled = this.settle(view);
		const sources = this.codeOf(view, this.sampleState(view, settled.values));
		return kind === 'js' ? sources.js : sources.html;
	}
	handleControl(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		if (isObject(data)) {
			this.pick(data.key, data.value);
		}
	}
	handleGround(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value;
		if (isString(value) && value !== '') {
			this.state.ground = value;
		}
	}
	handleEdit() {
		this.emit('component-builder:edit', {
			code: this.state.code,
		});
	}
	/*
	 * The Open button writes true to the key the manifest marks, or calls the
	 * method it marks. The component closes itself as it always does, and the
	 * button opens it again.
	 */
	handleOpen(domEvent) {
		domEvent.stopPropagation();
		const sample = this.sampleRef?.deref() ?? null;
		const openBy = this.state.trigger;
		if (!sample || openBy === null) {
			return;
		}
		if (isString(openBy.method)) {
			sample[openBy.method]();
			return;
		}
		sample.state[openBy.key] = true;
	}
	handlePicture(domEvent) {
		domEvent.stopPropagation();
		const choice = readPictureChoice(domEvent.detail?.data?.value);
		if (choice === null) {
			return;
		}
		if (choice.action === 'copy') {
			this.copyPicture(choice.subject);
			return;
		}
		this.savePicture(choice.subject);
	}
	// What a subject pictures: the stage, or the sample it holds.
	pictureTarget(subject) {
		if (subject === 'stage') {
			return this.refs.stage ?? null;
		}
		return this.sampleRef?.deref() ?? null;
	}
	/**
	 * A picture of the stage or of the component alone, as it shows now.
	 * @param {string} subject - 'stage' or 'sample'.
	 * @param {string} [as] - 'dataUrl' adds the picture as a data URL, for an agent.
	 * @returns {Promise<object>} { ok: true, blob, width, height, url?, ... } or { ok: false, error, message }.
	 */
	async takeSubjectPicture(subject, as) {
		if (!hasOwn(PICTURE_OPTIONS, subject)) {
			return {
				ok: false,
				error: 'no-subject',
				message: 'A picture is of the stage or of the sample.',
			};
		}
		if (subject === 'stage') {
			await this.groundSettled();
		}
		return pictureOf(this.pictureTarget(subject), {
			...PICTURE_OPTIONS[subject],
			as,
		});
	}
	// The ground's cross-fade, finished, so a picture right after a switch shows the ground it switched to.
	async groundSettled() {
		const fades = this.refs.stage?.getAnimations({
			subtree: true,
		}).filter(isGroundFade) ?? [];
		await Promise.all(fades.map(fadeFinished));
	}
	/**
	 * Save a picture of the stage or of the component alone as a PNG file.
	 * @param {string} subject - 'stage' or 'sample'.
	 * @returns {Promise<object>} The picture, or { ok: false, error, message }.
	 */
	async savePicture(subject) {
		const shot = await this.takeSubjectPicture(subject);
		if (shot.ok !== true) {
			this.notifyPicture('pictureFailed', 'error');
			return shot;
		}
		downloadBlob(shot.blob, this.pictureFileName(subject));
		return shot;
	}
	/**
	 * Copy a picture of the stage or of the component alone. The clipboard
	 * write starts in the press, before the picture is drawn, so it has to be
	 * called from one; a script or an agent takes the picture instead.
	 * @param {string} subject - 'stage' or 'sample'.
	 * @returns {Promise<boolean>} Whether the picture reached the clipboard.
	 */
	async copyPicture(subject) {
		const copied = await writeImageToClipboard(this.takeSubjectPicture(subject).then(pictureBlob));
		if (copied) {
			this.notifyPicture('copied', 'success');
			return true;
		}
		this.notifyPicture('copyFailed', 'error');
		return false;
	}
	pictureFileName(subject) {
		const fileStem = this.state.tag || 'component';
		return subject === 'stage' ? `${fileStem}-stage.png` : `${fileStem}.png`;
	}
	notifyPicture(wordKey, itemType) {
		this.emit('toast:notify', {
			message: this.word(wordKey),
			itemType,
		});
	}
	// A sample that shows nothing until it opens, such as a dialog, has a button on the stage that opens it.
	openPart() {
		if (this.state.trigger === null) {
			return '';
		}
		return this.htmlElement`<ui-button class="component-builder-open" .state.text=${this.openWord} .state.leadicon=${'app-window'} @button:click=${this.handleOpen}></ui-button>`;
	}
	/*
	 * One frame, two regions. The workbench: a strip with the ground switch,
	 * over the stage, where the sample stands in its container on that ground
	 * and nothing else, then the code, the HTML and the JS in one block, with a
	 * press that takes the HTML to the page's Live section. The options: the
	 * controls by group, as inspector rows. A wide builder sets the options
	 * beside the workbench, which stays in view while they scroll past it; a
	 * narrow one stacks them under it. A builder with nothing to show is not
	 * drawn.
	 */
	builderPart() {
		if (!this.state.shown) {
			return '';
		}
		return this.htmlElement`<ui-panel class="component-builder-panel" .state.heading=${this.state.heading} .state.description=${this.state.description}>
			<div class="component-builder">
				<div class="component-builder-workbench" data-direction="column" data-gap="md" data-rise="head">
					<div class="component-builder-canvas" data-shrink="0">
						<ui-region-bar class="component-builder-tools">
							<ui-toggle-group
								slot="start"
								.state.items=${this.state.groundItems}
								.state.value=${this.state.ground}
								.state.size=${'xs'}
								.state.aria.label=${this.backdropWord}
								@toggle-group:change=${this.handleGround}></ui-toggle-group>
							<ui-menu
								slot="end"
								class="component-builder-picture"
								.state.icon=${'camera'}
								.state.iconFace=${true}
								.state.size=${'xs'}
								.state.align=${'end'}
								.state.tooltip=${this.pictureWord}
								.state.aria.label=${this.pictureWord}
								.state.items=${this.state.pictureItems}
								@menu:select=${this.handlePicture}></ui-menu>
						</ui-region-bar>
						<div #stage class="component-builder-stage" data-ground=${this.state.ground} data-direction="column" data-align="center" data-justify="center">
							<span class="component-builder-ground" data-kind="plain" aria-hidden="true"></span>
							<span class="component-builder-ground" data-kind="pattern" aria-hidden="true"></span>
							<span class="component-builder-ground" data-kind="photo" aria-hidden="true"></span>
							<div class="component-builder-lane" ?data-framed=${this.state.framed} style=${this.laneStyle}>
								<span class="component-builder-lane-name" aria-hidden="true">${this.containerWord}</span>
								${this.openPart}
								${this.list('sampleRows', this.liveSample, sampleKey)}
							</div>
						</div>
					</div>
					<ui-code-block class="component-builder-code" data-shrink="0" .state.sources=${this.state.codeSources} .state.highlight=${true}>
						<ui-icon-button
							slot="actions"
							.state.icon=${'pencil'}
							.state.tooltip=${this.editWord}
							.state.size=${'xs'}
							@icon-button:click=${this.handleEdit}></ui-icon-button>
					</ui-code-block>
				</div>
				<div class="component-builder-options" data-direction="column" data-gap="lg" @component-builder-control:change=${this.handleControl}>
					${this.list('groups', UIComponentBuilderGroup, groupKey)}
				</div>
			</div>
		</ui-panel>`;
	}
	render() {
		this.html`${this.builderPart}`;
	}
}
customElements.define('ui-component-builder', UIComponentBuilder);
