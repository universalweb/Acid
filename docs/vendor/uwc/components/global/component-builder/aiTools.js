/*
 * aiTools.js — the component builder's tools, for an agent that drives it
 * without the debug tools. Each tool calls the builder method that does the
 * work, so a script and an agent take one path. The definitions are JSON
 * Schema, whose `type` keys the AI surface needs.
 * Author: Universal Web
 * Date: 2026-11-24
 */
import { settle } from 'uwc/core/ai/settle.js';
const BUILDER_TARGET = Object.freeze({
	type: 'string',
	description: 'Address of the builder, from map or find.',
});
function builderOptionsTool({ target }) {
	return target.options();
}
// A change waits for the page to show it, as the built-in tools do.
async function builderPickTool({
	target, args,
}) {
	const result = target.pick(args?.key, args?.value);
	await settle();
	return result;
}
async function builderResetTool({ target }) {
	target.reset();
	await settle();
	return target.options();
}
function builderCodeTool({
	target, args,
}) {
	const kind = args?.kind === 'js' ? 'js' : 'html';
	return {
		kind,
		code: target.code(kind),
	};
}
// An agent has no press to copy with, so its picture comes back as a data URL.
async function builderPictureTool({
	target, args,
}) {
	const shot = await target.takeSubjectPicture(args?.subject, 'dataUrl');
	if (shot.ok !== true) {
		return shot;
	}
	return {
		ok: true,
		subject: args.subject,
		dataUrl: shot.url,
		width: shot.width,
		height: shot.height,
		mediaType: shot.mediaType,
	};
}
// What UIComponentBuilder.aiTools lists.
export const BUILDER_TOOLS = Object.freeze({
	builderOptions: {
		description: 'The options this builder shows, in order: key, label, group, control (select, text, number or switch), the values a select lists, accepts (the members a text field writes when its type joins a number or text with null), the value it holds, and whether another option has turned it off and why.',
		inputSchema: {
			type: 'object',
			properties: {
				target: BUILDER_TARGET,
			},
			required: ['target'],
		},
		mutating: false,
		handler: builderOptionsTool,
	},
	builderPick: {
		description: 'Sets one option as its control does: a value a select lists, a string for text, or the number or null its accepts list names, a number in range for a stepper, a boolean for a switch. Returns what the option holds once the rules settle, or why the value was refused.',
		inputSchema: {
			type: 'object',
			properties: {
				target: BUILDER_TARGET,
				key: {
					type: 'string',
					description: 'An option key from builderOptions.',
				},
				value: {
					description: 'The value the option takes.',
				},
			},
			required: [
				'target',
				'key',
				'value',
			],
		},
		mutating: true,
		handler: builderPickTool,
	},
	builderReset: {
		description: 'Sets every option back to its resting value and returns the options.',
		inputSchema: {
			type: 'object',
			properties: {
				target: BUILDER_TARGET,
			},
			required: ['target'],
		},
		mutating: true,
		handler: builderResetTool,
	},
	builderCode: {
		description: 'The sample as code: html, the markup the Live editor reads, or js, the script that builds it.',
		inputSchema: {
			type: 'object',
			properties: {
				target: BUILDER_TARGET,
				kind: {
					type: 'string',
					enum: [
						'html',
						'js',
					],
					description: 'html (the default) or js.',
				},
			},
			required: ['target'],
		},
		mutating: false,
		handler: builderCodeTool,
	},
	builderPicture: {
		description: 'A PNG as a data URL: the stage, the sample on its ground, or the sample alone on a clear ground.',
		inputSchema: {
			type: 'object',
			properties: {
				target: BUILDER_TARGET,
				subject: {
					type: 'string',
					enum: [
						'stage',
						'sample',
					],
					description: 'stage or sample.',
				},
			},
			required: [
				'target',
				'subject',
			],
		},
		mutating: false,
		handler: builderPictureTool,
	},
});
