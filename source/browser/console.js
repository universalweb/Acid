import { isString } from '../types/isString.js';
import { stringify } from '../utilities/json.js';
function generateTheme(color, background) {
	return `color:${color};background:${background};`;
}
export const themes = {
	alert: generateTheme('#fff', '#f44336'),
	important: generateTheme('#fff', '#E91E63'),
	notify: generateTheme('#fff', '#651FFF'),
	warning: generateTheme('#000', '#FFEA00'),
};
/**
 * Console.trace wrapper with theme support.
 *
 * @function cnsl
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {Object} value - The value to be logged.
 * @param {String} themeName - The name of the theme to be used.
 * @returns {undefined} - Returns undefined.
 *
 * @example
 * cnsl('Lucy', 'notify');
 * // 'Lucy'
 */
export function cnsl(value, themeName) {
	const data = isString(value) ? value : stringify(value);
	const theme = Object.hasOwn(themes, themeName) ? themes[themeName] : '';
	const style = `${theme}font-size:13px;padding:2px 5px;border-radius:2px;`;
	if (themeName === 'alert' || themeName === 'warning') {
		return console.trace(`%c${data}`, style);
	}
	console.log(`%c${data}`, style);
}
/**
 * Create color themes for cnsl method.
 *
 * @function cnslTheme
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} themeName - The name of the theme.
 * @param {String} color - The text color.
 * @param {String} background - The background color of the block.
 * @returns {undefined} - Returns undefined.
 *
 * @example
 * cnslTheme('BlackNWhite', '#fff', '#000');
 */
export function cnslTheme(themeName, color, background) {
	themes[themeName] = generateTheme(color, background);
}

