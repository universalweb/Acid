import { isUndefined } from '../../types/isUndefined.js';
// Lookups over the tags and blocks that parseJSDoc returns.
export function findTag(tags, tagName) {
	const tagsLength = tags.length;
	for (let tagIndex = 0; tagIndex < tagsLength; tagIndex++) {
		const tag = tags[tagIndex];
		if (tag.tag === tagName) {
			return tag;
		}
	}
}
export function hasTag(tags, tagName) {
	return !isUndefined(findTag(tags, tagName));
}
export function examplesFromBlocks(blocks, skipIgnored = true) {
	const collected = [];
	const blocksLength = blocks.length;
	for (let blockIndex = 0; blockIndex < blocksLength; blockIndex++) {
		const block = blocks[blockIndex];
		if (skipIgnored && hasTag(block.tags, 'ignoreTest')) {
			continue;
		}
		const examples = block.examples;
		const examplesLength = examples.length;
		for (let exampleIndex = 0; exampleIndex < examplesLength; exampleIndex++) {
			collected.push(examples[exampleIndex]);
		}
	}
	return collected;
}
