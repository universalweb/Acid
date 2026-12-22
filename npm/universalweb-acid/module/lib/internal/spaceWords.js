// Space-separated words in their original case; each run of capitals starts a new word.
const capitalRunPattern = /([A-Z]+)/g;
const separatorPattern = /[ _-]+/g;
export function spaceWords(source) {
	return source
		.replace(capitalRunPattern, ' $1')
		.replace(separatorPattern, ' ')
		.trim();
}
