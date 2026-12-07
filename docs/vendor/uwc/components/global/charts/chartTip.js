/*
	DESCRIPTION: Shared tip text for chart marks. joinTip skips empty parts.
*/
export function joinTip(parts) {
	const out = [];
	const count = parts.length;
	for (let index = 0; index < count; index += 1) {
		const part = parts[index];
		if (part == null || part === '') {
			continue;
		}
		out.push(String(part));
	}
	return out.join(' · ');
}
