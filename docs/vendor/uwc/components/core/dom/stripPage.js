/*
	NAME: stripPage
	Paging geometry for a strip of blocks on one axis. The inline axis reads
	offsetLeft / offsetWidth. The block axis reads offsetTop / offsetHeight.
	The last fully-visible block becomes the new start (end arrow). The
	first fully-visible block's window is rewound (start arrow). A remainder
	shorter than a window jumps to the edge.
	A fresh page keeps no block from the window it leaves: toward the end the
	first block that was not fully shown becomes the start, and toward the
	start the window ends on the last such block. With no block fully shown
	(each wider than the window), the block that starts in the window's first
	half is the one being read: toward the end the page lands on the first
	block that starts past the window's middle, and toward the start it ends on
	the last block that ends before it. Neither moves further than one window,
	so nothing is skipped. An item step moves by block starts.
*/
export const SCROLL_EDGE_PX = 1;
/**
 * Start and end of one block on the strip axis.
 * @param {object} block - Element or box with offset metrics.
 * @param {string} [axis] - 'inline' or 'block'.
 * @returns {{start: number, end: number}} Span along that axis.
 */
export function blockSpan(block, axis) {
	if (axis === 'block') {
		const blockStart = block.offsetTop;
		return {
			start: blockStart,
			end: blockStart + block.offsetHeight,
		};
	}
	const inlineStart = block.offsetLeft;
	return {
		start: inlineStart,
		end: inlineStart + block.offsetWidth,
	};
}
/**
 * Scroll offset that brings one block into view.
 * 'center' puts the block in the middle of the window. 'nearest' moves
 * only when the block is clipped, and leaves an already-visible block put.
 * @param {number} spanStart - Block start.
 * @param {number} spanEnd - Block end.
 * @param {number} viewSize - Visible window.
 * @param {number} scrollPos - Current scroll offset.
 * @param {number} maxScroll - Maximum scroll offset.
 * @param {string} align - 'nearest' or 'center'.
 * @returns {number} Clamped destination.
 */
export function childScrollDest(spanStart, spanEnd, viewSize, scrollPos, maxScroll, align) {
	let dest = scrollPos;
	if (align === 'center') {
		const size = spanEnd - spanStart;
		dest = spanStart - ((viewSize - size) / 2);
	} else if (spanStart < scrollPos) {
		dest = spanStart;
	} else if (spanEnd > scrollPos + viewSize) {
		dest = spanEnd - viewSize;
	}
	return Math.max(0, Math.min(maxScroll, dest));
}
/**
 * The first block that starts past one offset, or null.
 * @param {Array} blocks - Strip blocks in order.
 * @param {number} offset - The offset a start must pass.
 * @param {string} [axis] - 'inline' or 'block'.
 * @returns {object|null} That block.
 */
function firstStartPast(blocks, offset, axis) {
	const blockCount = blocks.length;
	for (let index = 0; index < blockCount; index += 1) {
		if (blockSpan(blocks[index], axis).start > offset) {
			return blocks[index];
		}
	}
	return null;
}
/**
 * The block whose end comes last before one offset, or null.
 * @param {Array} blocks - Strip blocks in order.
 * @param {number} offset - The offset an end must come before.
 * @param {string} [axis] - 'inline' or 'block'.
 * @returns {object|null} That block.
 */
function lastEndBefore(blocks, offset, axis) {
	let found = null;
	let foundEnd = -Infinity;
	const blockCount = blocks.length;
	for (let index = 0; index < blockCount; index += 1) {
		const end = blockSpan(blocks[index], axis).end;
		if (end < offset && end > foundEnd) {
			found = blocks[index];
			foundEnd = end;
		}
	}
	return found;
}
/**
 * Destination for one window toward the end.
 * @param {Array} blocks - Strip blocks in order.
 * @param {number} viewSize - Visible window.
 * @param {number} scrollPos - Current scroll offset.
 * @param {number} maxScroll - Maximum scroll offset.
 * @param {string} [axis] - 'inline' or 'block'.
 * @param {boolean} [fresh] - True keeps no block from the window it leaves.
 * @returns {number} Clamped destination.
 */
export function pageStripEndDest(blocks, viewSize, scrollPos, maxScroll, axis, fresh) {
	const remaining = maxScroll - scrollPos;
	if (remaining <= viewSize + SCROLL_EDGE_PX) {
		return maxScroll;
	}
	if (fresh === true) {
		const edges = visibleEdgeIndexes(blocks, viewSize, scrollPos, axis);
		const next = edges.end >= 0 ? blocks[edges.end + 1] : firstStartPast(blocks, scrollPos + (viewSize / 2), axis);
		const oneWindow = scrollPos + viewSize;
		return Math.min(maxScroll, oneWindow, next ? blockSpan(next, axis).start : oneWindow);
	}
	const blockCount = blocks.length;
	const viewEnd = scrollPos + viewSize;
	let lastFully = null;
	let lastFullyIndex = -1;
	for (let index = 0; index < blockCount; index += 1) {
		const span = blockSpan(blocks[index], axis);
		if (span.start >= scrollPos - SCROLL_EDGE_PX && span.end <= viewEnd + SCROLL_EDGE_PX) {
			lastFully = blocks[index];
			lastFullyIndex = index;
		}
	}
	let dest = scrollPos + viewSize;
	if (lastFully) {
		dest = blockSpan(lastFully, axis).start;
		if (dest <= scrollPos + SCROLL_EDGE_PX) {
			const next = blocks[lastFullyIndex + 1];
			dest = next ? blockSpan(next, axis).start : maxScroll;
		}
	}
	return Math.min(maxScroll, dest);
}
/**
 * Destination for one window toward the start.
 * @param {Array} blocks - Strip blocks in order.
 * @param {number} viewSize - Visible window.
 * @param {number} scrollPos - Current scroll offset.
 * @param {number} maxScroll - Maximum scroll offset.
 * @param {string} [axis] - 'inline' or 'block'.
 * @param {boolean} [fresh] - True keeps no block from the window it leaves.
 * @returns {number} Clamped destination.
 */
export function pageStripStartDest(blocks, viewSize, scrollPos, maxScroll, axis, fresh) {
	if (scrollPos <= viewSize + SCROLL_EDGE_PX) {
		return 0;
	}
	if (fresh === true) {
		const edges = visibleEdgeIndexes(blocks, viewSize, scrollPos, axis);
		let previous = edges.start > 0 ? blocks[edges.start - 1] : null;
		if (edges.start < 0) {
			previous = lastEndBefore(blocks, scrollPos + (viewSize / 2), axis);
		}
		const oneWindow = scrollPos - viewSize;
		return Math.max(0, oneWindow, previous ? blockSpan(previous, axis).end - viewSize : oneWindow);
	}
	const blockCount = blocks.length;
	const viewEnd = scrollPos + viewSize;
	let firstFullyIndex = -1;
	for (let index = 0; index < blockCount; index += 1) {
		const span = blockSpan(blocks[index], axis);
		if (span.start >= scrollPos - SCROLL_EDGE_PX && span.end <= viewEnd + SCROLL_EDGE_PX) {
			firstFullyIndex = index;
			break;
		}
	}
	let dest = Math.max(0, scrollPos - viewSize);
	if (firstFullyIndex >= 0) {
		const firstFully = blocks[firstFullyIndex];
		const raw = blockSpan(firstFully, axis).end - viewSize;
		dest = 0;
		for (let index = 0; index < blockCount; index += 1) {
			const spanStart = blockSpan(blocks[index], axis).start;
			if (spanStart <= raw + SCROLL_EDGE_PX) {
				dest = spanStart;
			} else {
				break;
			}
		}
		if (dest >= scrollPos - SCROLL_EDGE_PX) {
			const previous = blocks[firstFullyIndex - 1];
			dest = previous ? blockSpan(previous, axis).start : 0;
		}
	}
	return Math.max(0, Math.min(maxScroll, dest));
}
/**
 * Destination for a step of whole blocks. Toward the end the window starts
 * on the next block start past it, and toward the start on the one before.
 * @param {Array} blocks - Strip blocks in order.
 * @param {number} scrollPos - Current scroll offset.
 * @param {number} maxScroll - Maximum scroll offset.
 * @param {number} direction - Positive toward the end.
 * @param {number} [count] - Blocks per step. One when omitted.
 * @param {string} [axis] - 'inline' or 'block'.
 * @returns {number} Clamped destination.
 */
export function itemStripDest(blocks, scrollPos, maxScroll, direction, count, axis) {
	const blockCount = blocks.length;
	const extra = Math.max(1, Math.floor(count) || 1) - 1;
	// The first block that starts past the window start. blockCount when none does.
	let ahead = blockCount;
	for (let index = 0; index < blockCount; index += 1) {
		if (blockSpan(blocks[index], axis).start > scrollPos + SCROLL_EDGE_PX) {
			ahead = index;
			break;
		}
	}
	if (direction > 0) {
		const forward = blocks[Math.min(blockCount - 1, ahead + extra)];
		if (ahead === blockCount || !forward) {
			return maxScroll;
		}
		return Math.min(maxScroll, blockSpan(forward, axis).start);
	}
	// The last block that starts before the window start.
	let behind = ahead - 1;
	if (behind >= 0 && blockSpan(blocks[behind], axis).start >= scrollPos - SCROLL_EDGE_PX) {
		behind -= 1;
	}
	const backward = blocks[Math.max(0, behind - extra)];
	if (behind < 0 || !backward) {
		return 0;
	}
	return Math.max(0, Math.min(maxScroll, blockSpan(backward, axis).start));
}
/**
 * Fully visible block indexes, plus whether the neighbour is clipped.
 * @param {Array} blocks - Strip blocks in order.
 * @param {number} viewSize - Visible window.
 * @param {number} scrollPos - Current scroll offset.
 * @param {string} [axis] - 'inline' or 'block'.
 * @returns {{start: number, end: number, clipStart: boolean, clipEnd: boolean}} Edges.
 */
export function visibleEdgeIndexes(blocks, viewSize, scrollPos, axis) {
	const blockCount = blocks.length;
	const viewEnd = scrollPos + viewSize;
	let start = -1;
	let end = -1;
	for (let index = 0; index < blockCount; index += 1) {
		const span = blockSpan(blocks[index], axis);
		if (span.start >= scrollPos - SCROLL_EDGE_PX && span.end <= viewEnd + SCROLL_EDGE_PX) {
			if (start < 0) {
				start = index;
			}
			end = index;
		}
	}
	const previous = start > 0 ? blocks[start - 1] : null;
	const next = end >= 0 && (end + 1) < blockCount ? blocks[end + 1] : null;
	const clipStart = Boolean(previous && blockSpan(previous, axis).end > scrollPos + SCROLL_EDGE_PX);
	const clipEnd = Boolean(next && blockSpan(next, axis).start < viewEnd - SCROLL_EDGE_PX);
	return {
		start,
		end,
		clipStart,
		clipEnd,
	};
}
