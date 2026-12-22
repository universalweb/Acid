// === treats NaN as unequal. Both-NaN is the other half of this leaf.
export function equalLeaf(source, target) {
	return source === target || (Number.isNaN(source) && Number.isNaN(target));
}
