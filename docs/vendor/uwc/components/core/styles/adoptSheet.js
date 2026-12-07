/*
 * Append one constructed sheet to a root's adoptedStyleSheets.
 * The same sheet object is not added twice. A root with no
 * adoptedStyleSheets is left untouched, so a call during module
 * setup does not throw when there is no document.
 */
/**
 * Append one sheet unless that exact object is already on the root.
 * @param {Document|ShadowRoot|null|undefined} styleRoot - The root that holds the sheets.
 * @param {CSSStyleSheet} sheet - The constructed sheet to adopt.
 */
export function adoptSheet(styleRoot, sheet) {
	if (!styleRoot?.adoptedStyleSheets) {
		return;
	}
	const current = styleRoot.adoptedStyleSheets;
	const count = current.length;
	for (let index = 0; index < count; index += 1) {
		if (current[index] === sheet) {
			return;
		}
	}
	styleRoot.adoptedStyleSheets = [
		...current,
		sheet,
	];
}
