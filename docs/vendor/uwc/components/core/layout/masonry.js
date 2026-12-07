/*
 * Masonry packing — layout math for rows of different heights set in columns
 * of one width. No DOM: the caller measures, this places.
 *
 * Each row goes to the shortest column, and a tie goes to the column at the
 * inline start, so rows keep reading order across the columns. A row's top is
 * the height its column had when the row arrived, and that minimum never
 * falls as rows are added. So tops never decrease with the row index, and the
 * rows that cross a band of the layout are one contiguous range of indexes.
 * masonryWindow relies on that.
 *
 * The same heights and the same column count always give the same layout.
 *
 * Module: core/layout/masonry
 * Author: Universal Web
 * Date: 2026-10-12
 */
/**
 * How many columns fit a container, and how wide each one is. The columns
 * share the container evenly, so they are at least the minimum width and the
 * last one ends at the container's edge.
 * @param {number} containerWidth - Inner width of the container, in pixels.
 * @param {number} minimumColumnWidth - The narrowest a column may be, in pixels.
 * @param {number} gap - Space between columns, in pixels.
 * @returns {{count:number, width:number}} Column count (at least 1) and column width.
 */
export function masonryTracks(containerWidth, minimumColumnWidth, gap) {
	const width = containerWidth > 0 ? containerWidth : 0;
	const space = gap > 0 ? gap : 0;
	const minimum = minimumColumnWidth > 0 ? minimumColumnWidth : width;
	const fitting = minimum > 0 ? Math.floor((width + space) / (minimum + space)) : 1;
	const count = Math.max(1, fitting);
	return {
		count,
		width: Math.max(0, (width - (space * (count - 1))) / count),
	};
}
/**
 * Place every row. Each goes to the shortest column; a tie goes to the first.
 * @param {number[]} heights - Row heights in pixels, in reading order.
 * @param {number} columnCount - Number of columns (at least 1).
 * @param {number} gap - Space under each row, in pixels.
 * @returns {{tops:number[], columns:number[], heights:number[], totalHeight:number, maxHeight:number, columnCount:number, gap:number}}
 * Each row's top and column, the height of the tallest column, and the tallest row.
 */
export function packMasonry(heights, columnCount, gap) {
	const rowCount = heights.length;
	const trackCount = Math.max(1, Math.floor(columnCount) || 1);
	const space = gap > 0 ? gap : 0;
	const columnHeights = new Array(trackCount).fill(0);
	const tops = new Array(rowCount);
	const columns = new Array(rowCount);
	let maxHeight = 0;
	for (let index = 0; index < rowCount; index += 1) {
		let column = 0;
		let rowTop = columnHeights[0];
		for (let track = 1; track < trackCount; track += 1) {
			if (columnHeights[track] < rowTop) {
				rowTop = columnHeights[track];
				column = track;
			}
		}
		const height = heights[index] > 0 ? heights[index] : 0;
		tops[index] = rowTop;
		columns[index] = column;
		columnHeights[column] = rowTop + height + space;
		if (height > maxHeight) {
			maxHeight = height;
		}
	}
	let tallest = 0;
	for (let track = 0; track < trackCount; track += 1) {
		if (columnHeights[track] > tallest) {
			tallest = columnHeights[track];
		}
	}
	return {
		tops,
		columns,
		heights,
		// The gap under the last row of the tallest column is not part of the layout.
		totalHeight: rowCount > 0 ? Math.max(0, tallest - space) : 0,
		maxHeight,
		columnCount: trackCount,
		gap: space,
	};
}
/**
 * The contiguous range of rows that covers a band of a packed layout. Every
 * row that crosses the band is inside the range. A few rows that end above it
 * may be inside too, in a column that a taller neighbour kept open.
 *
 * A band that starts past the layout's end answers for the last band of the
 * same depth, so a reader scrolled past the end still sees the last rows.
 * @param {object} packing - What packMasonry returned.
 * @param {number} bandTop - Top of the band, in the layout's pixels.
 * @param {number} bandBottom - Bottom of the band.
 * @returns {{start:number, end:number}} First row, and one past the last.
 */
export function masonryWindow(packing, bandTop, bandBottom) {
	const {
		tops, heights, maxHeight, totalHeight,
	} = packing;
	const rowCount = tops.length;
	if (rowCount === 0) {
		return {
			start: 0,
			end: 0,
		};
	}
	let viewTop = bandTop;
	let viewBottom = bandBottom;
	if (viewTop >= totalHeight) {
		viewTop = Math.max(0, totalHeight - Math.max(0, bandBottom - bandTop));
		viewBottom = totalHeight;
	}
	// No row is taller than maxHeight, so none that starts above this line reaches the band.
	const reach = viewTop - maxHeight;
	let low = 0;
	let high = rowCount;
	for (let step = 0; step <= rowCount && low < high; step += 1) {
		const middle = Math.floor((low + high) / 2);
		if (tops[middle] < reach) {
			low = middle + 1;
		} else {
			high = middle;
		}
	}
	let start = low;
	for (; start < rowCount; start += 1) {
		if (tops[start] + heights[start] > viewTop) {
			break;
		}
	}
	if (start >= rowCount) {
		start = rowCount - 1;
	}
	let end = start + 1;
	for (; end < rowCount; end += 1) {
		if (tops[end] >= viewBottom) {
			break;
		}
	}
	return {
		start,
		end,
	};
}
