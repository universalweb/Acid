const CHARACTER_SET_TESTS = new Map([
	['numeric', /[0-9]/],
	['alphabetic', /[A-Za-z]/],
	['alphanumeric', /[A-Za-z0-9]/],
]);
/**
 * The one-character test for a named set: numeric, alphabetic, or alphanumeric.
 * An unknown name returns null.
 *
 * @function characterSetTest
 * @category regex
 * @param {String} characterSet - The set's name.
 * @returns {RegExp|null} - The test, or null when the name is unknown.
 *
 * @example
 * import { characterSetTest, assert } from 'Acid';
 * assert(characterSetTest('numeric').test('5'), true);
 * assert(characterSetTest('numeric').test('a'), false);
 * assert(characterSetTest('alphabetic').test('Z'), true);
 * assert(characterSetTest('alphabetic').test('4'), false);
 * assert(characterSetTest('alphanumeric').test('9'), true);
 * assert(characterSetTest('other'), null);
 */
export function characterSetTest(characterSet) {
	return CHARACTER_SET_TESTS.get(characterSet) ?? null;
}
