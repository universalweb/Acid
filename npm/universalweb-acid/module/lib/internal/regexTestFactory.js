import { testPattern } from '../regexps/testPattern.js';
export function regexTestFactory(regexType) {
	return (item) => {
		return testPattern(regexType, item);
	};
}
