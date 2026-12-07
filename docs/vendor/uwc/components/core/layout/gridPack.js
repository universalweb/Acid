/*
 * Grid packing — where a grid's column flow places items that span whole
 * cells, and how those items grow over the cells it leaves empty. No DOM: the
 * caller knows each item's span in cells, this places them.
 *
 * placeByColumn mirrors the browser's sparse auto-placement under
 * grid-auto-flow: column, in a grid with a fixed number of rows and as many
 * columns as the items need. Each item takes the first place, down a column
 * and then across, where all of its cells are empty, and never a place before
 * the item before it. So an item too tall for the room left in a column moves
 * on and leaves that room empty.
 *
 * growIntoHoles closes those holes where it can. An item whose end edge
 * borders empty cells along its whole length grows over them, a column or a
 * row at a time. It grows only toward the inline end and the block end, so it
 * keeps its first cell, and every other item keeps its own: placing the grown
 * spans again gives the same places. An empty cell that no item borders along
 * a whole edge stays empty.
 *
 * outerCorners names the corners of each item that are convex corners of
 * every filled cell together. The cell across each of the corner's two edges
 * has to be empty, and the diagonal cell does not count, so two items that
 * touch only at a point both round there.
 *
 * The same spans and the same row count always give the same layout, and the
 * same places always name the same corners.
 *
 * Module: core/layout/gridPack
 * Author: Universal Web
 * Date: 2026-11-03
 */
// The two ways an item grows: a column toward the inline end, or a row toward the block end.
const GROW_COLUMN = 0;
const GROW_ROW = 1;
/**
 * A count of whole cells, one at the fewest.
 * @param {*} value - A count.
 * @returns {number} The count, at least 1.
 */
function wholeCells(value) {
	const count = Math.floor(Number(value));
	return count >= 1 ? count : 1;
}
/**
 * Whether every cell of an area is empty. The cells are numbered down each
 * column: column × rowCount + row.
 * @param {Set<number>} filled - The filled cells.
 * @param {number} rowCount - The grid's rows.
 * @param {number} column - The area's first column.
 * @param {number} row - The area's first row.
 * @param {number} columns - Its width in cells.
 * @param {number} rows - Its height in cells.
 * @returns {boolean} True when no cell of the area is filled.
 */
function areaIsEmpty(filled, rowCount, column, row, columns, rows) {
	const columnEnd = column + columns;
	const rowEnd = row + rows;
	for (let columnIndex = column; columnIndex < columnEnd; columnIndex += 1) {
		for (let rowIndex = row; rowIndex < rowEnd; rowIndex += 1) {
			if (filled.has((columnIndex * rowCount) + rowIndex)) {
				return false;
			}
		}
	}
	return true;
}
/**
 * Mark every cell of an area filled.
 * @param {Set<number>} filled - The filled cells.
 * @param {number} rowCount - The grid's rows.
 * @param {number} column - The area's first column.
 * @param {number} row - The area's first row.
 * @param {number} columns - Its width in cells.
 * @param {number} rows - Its height in cells.
 * @returns {void} Nothing.
 */
function fillArea(filled, rowCount, column, row, columns, rows) {
	const columnEnd = column + columns;
	const rowEnd = row + rows;
	for (let columnIndex = column; columnIndex < columnEnd; columnIndex += 1) {
		for (let rowIndex = row; rowIndex < rowEnd; rowIndex += 1) {
			filled.add((columnIndex * rowCount) + rowIndex);
		}
	}
}
/**
 * The first place, from the cursor down its column and then across, where an
 * area is empty. Every cell from the first column no item fills on is empty,
 * so the search ends there at the latest.
 * @param {Set<number>} filled - The filled cells.
 * @param {number} rowCount - The grid's rows.
 * @param {number} columns - The area's width in cells.
 * @param {number} rows - Its height in cells, no more than rowCount.
 * @param {number} cursorColumn - The column the item before it starts in.
 * @param {number} cursorRow - The row the item before it starts in.
 * @param {number} extent - The first column no item fills.
 * @returns {{column:number, row:number}} The area's first cell.
 */
function firstFreePlace(filled, rowCount, columns, rows, cursorColumn, cursorRow, extent) {
	for (let column = cursorColumn; column <= extent; column += 1) {
		const firstRow = column === cursorColumn ? cursorRow : 0;
		for (let row = firstRow; row + rows <= rowCount; row += 1) {
			if (areaIsEmpty(filled, rowCount, column, row, columns, rows)) {
				return {
					column,
					row,
				};
			}
		}
	}
	return {
		column: extent,
		row: 0,
	};
}
/**
 * Place items by column, the way grid-auto-flow: column places items that
 * name no line of their own. An item taller than the grid is placed as if it
 * were the grid's height.
 * @param {Array<{columns:number, rows:number}>} spans - Each item's span in cells, in order.
 * @param {number} rowCount - The grid's rows.
 * @returns {Array<{column:number, row:number, columns:number, rows:number}>} Each item's first cell, counted from 0, and its span.
 */
export function placeByColumn(spans, rowCount) {
	const gridRows = wholeCells(rowCount);
	const filled = new Set();
	const count = spans.length;
	const placements = new Array(count);
	let extent = 0;
	let cursorColumn = 0;
	let cursorRow = 0;
	for (let index = 0; index < count; index += 1) {
		const columns = wholeCells(spans[index]?.columns);
		const rows = Math.min(gridRows, wholeCells(spans[index]?.rows));
		const place = firstFreePlace(filled, gridRows, columns, rows, cursorColumn, cursorRow, extent);
		fillArea(filled, gridRows, place.column, place.row, columns, rows);
		placements[index] = {
			column: place.column,
			row: place.row,
			columns,
			rows,
		};
		extent = Math.max(extent, place.column + columns);
		cursorColumn = place.column;
		cursorRow = place.row;
	}
	return placements;
}
/**
 * Whether a step that covers `gain` cells by `axis` goes before the best one
 * so far: more cells first, and of two that cover as many, a column first.
 * @param {number} gain - The cells the step covers.
 * @param {number} axis - GROW_COLUMN or GROW_ROW.
 * @param {number} bestGain - The cells the best step so far covers.
 * @param {number} bestAxis - Its axis.
 * @returns {boolean} True when the step is better.
 */
function beatsBest(gain, axis, bestGain, bestAxis) {
	return gain > bestGain || (gain === bestGain && axis === GROW_COLUMN && bestAxis === GROW_ROW);
}
/**
 * The next step: the item and the axis that cover the most empty cells, a
 * column before a row, and the earlier item of two alike.
 * @param {Array<{column:number, row:number, columns:number, rows:number}>} grown - The items as they stand.
 * @param {Set<number>} filled - The filled cells.
 * @param {number} rowCount - The grid's rows.
 * @param {number} extent - The first column no item fills.
 * @returns {{index:number, axis:number}|null} The step, or null when no item can grow.
 */
function nextGrowth(grown, filled, rowCount, extent) {
	let bestIndex = -1;
	let bestAxis = GROW_ROW;
	let bestGain = 0;
	const count = grown.length;
	for (let index = 0; index < count; index += 1) {
		const item = grown[index];
		const columnEnd = item.column + item.columns;
		const columnBeats = columnEnd < extent && beatsBest(item.rows, GROW_COLUMN, bestGain, bestAxis);
		if (columnBeats && areaIsEmpty(filled, rowCount, columnEnd, item.row, 1, item.rows)) {
			bestIndex = index;
			bestAxis = GROW_COLUMN;
			bestGain = item.rows;
		}
		const rowEnd = item.row + item.rows;
		const rowBeats = rowEnd < rowCount && beatsBest(item.columns, GROW_ROW, bestGain, bestAxis);
		if (rowBeats && areaIsEmpty(filled, rowCount, item.column, rowEnd, item.columns, 1)) {
			bestIndex = index;
			bestAxis = GROW_ROW;
			bestGain = item.columns;
		}
	}
	if (bestIndex >= 0) {
		return {
			index: bestIndex,
			axis: bestAxis,
		};
	}
	return null;
}
/**
 * Grow placed items over the empty cells beside them. Each step grows one
 * item by a column toward the inline end or a row toward the block end, over
 * cells that are all empty and inside the grid: its rows, and the columns up
 * to the last one an item fills. The step that covers the most cells goes
 * first, so a wide item over a hole fills it before a small one beside the
 * hole stretches into a strip. Of two steps that cover as many, a column goes
 * first, then the earlier item.
 * @param {Array<{column:number, row:number, columns:number, rows:number}>} placements - What placeByColumn returned.
 * @param {number} rowCount - The grid's rows.
 * @returns {Array<{column:number, row:number, columns:number, rows:number}>} Each item's first cell and its grown span, in the same order.
 */
export function growIntoHoles(placements, rowCount) {
	const gridRows = wholeCells(rowCount);
	const filled = new Set();
	const count = placements.length;
	const grown = new Array(count);
	let extent = 0;
	for (let index = 0; index < count; index += 1) {
		const place = placements[index];
		grown[index] = {
			column: place.column,
			row: place.row,
			columns: place.columns,
			rows: place.rows,
		};
		fillArea(filled, gridRows, place.column, place.row, place.columns, place.rows);
		extent = Math.max(extent, place.column + place.columns);
	}
	// Every step fills at least one empty cell, so there are never more steps than empty cells.
	const emptyCells = (extent * gridRows) - filled.size;
	for (let step = 0; step < emptyCells; step += 1) {
		const growth = nextGrowth(grown, filled, gridRows, extent);
		if (growth === null) {
			break;
		}
		const item = grown[growth.index];
		if (growth.axis === GROW_COLUMN) {
			fillArea(filled, gridRows, item.column + item.columns, item.row, 1, item.rows);
			item.columns += 1;
		} else {
			fillArea(filled, gridRows, item.column, item.row + item.rows, item.columns, 1);
			item.rows += 1;
		}
	}
	return grown;
}
/**
 * Whether one cell is empty. A row outside the grid shares a cell number with
 * another column, so a cell past the rows, before the first column, or at or
 * after the last filled column counts as empty without a lookup.
 * @param {Set<number>} filled - The filled cells.
 * @param {number} rowCount - The grid's rows.
 * @param {number} column - The cell's column.
 * @param {number} row - The cell's row.
 * @param {number} extent - The first column no item fills.
 * @returns {boolean} True when the cell is empty.
 */
function cellIsEmpty(filled, rowCount, column, row, extent) {
	if (row >= 0 && row < rowCount && column >= 0 && column < extent) {
		return areaIsEmpty(filled, rowCount, column, row, 1, 1);
	}
	return true;
}
/**
 * Whether the cell across a corner's vertical edge and the cell across its
 * horizontal edge are both empty.
 * @param {Set<number>} filled - The filled cells.
 * @param {number} rowCount - The grid's rows.
 * @param {number} extent - The first column no item fills.
 * @param {number} sideColumn - The column of the cell across the vertical edge.
 * @param {number} sideRow - The row of that cell.
 * @param {number} capColumn - The column of the cell across the horizontal edge.
 * @param {number} capRow - The row of that cell.
 * @returns {boolean} True when both cells are empty.
 */
function bothEdgesEmpty(filled, rowCount, extent, sideColumn, sideRow, capColumn, capRow) {
	const sideEmpty = cellIsEmpty(filled, rowCount, sideColumn, sideRow, extent);
	const capEmpty = cellIsEmpty(filled, rowCount, capColumn, capRow, extent);
	return sideEmpty && capEmpty;
}
/**
 * One item's convex corners, named in order.
 * @param {{column:number, row:number, columns:number, rows:number}} item - The item.
 * @param {Set<number>} filled - The filled cells.
 * @param {number} rowCount - The grid's rows.
 * @param {number} extent - The first column no item fills.
 * @returns {Array<string>} start-start, start-end, end-start, end-end, skipping any that are not convex.
 */
function convexCorners(item, filled, rowCount, extent) {
	const column = item.column;
	const row = item.row;
	const columnEnd = column + item.columns;
	const rowEnd = row + item.rows;
	const corners = [];
	if (bothEdgesEmpty(filled, rowCount, extent, column - 1, row, column, row - 1)) {
		corners.push('start-start');
	}
	if (bothEdgesEmpty(filled, rowCount, extent, columnEnd, row, columnEnd - 1, row - 1)) {
		corners.push('start-end');
	}
	if (bothEdgesEmpty(filled, rowCount, extent, column - 1, rowEnd - 1, column, rowEnd)) {
		corners.push('end-start');
	}
	if (bothEdgesEmpty(filled, rowCount, extent, columnEnd, rowEnd - 1, columnEnd - 1, rowEnd)) {
		corners.push('end-end');
	}
	return corners;
}
/**
 * The corners of each item that are convex corners of every filled cell
 * together. A corner counts when the cell across its horizontal edge and the
 * cell across its vertical edge are both empty. The names stay in this order:
 * start-start, start-end, end-start, end-end.
 * @param {Array<{column:number, row:number, columns:number, rows:number}>} placements - What placeByColumn or growIntoHoles returned.
 * @param {number} rowCount - The grid's rows.
 * @returns {Array<Array<string>>} Each item's convex corners, in the same order. An item with none gives an empty array.
 */
export function outerCorners(placements, rowCount) {
	const gridRows = wholeCells(rowCount);
	const filled = new Set();
	const count = placements.length;
	const corners = new Array(count);
	let extent = 0;
	for (let index = 0; index < count; index += 1) {
		const place = placements[index];
		fillArea(filled, gridRows, place.column, place.row, place.columns, place.rows);
		extent = Math.max(extent, place.column + place.columns);
	}
	for (let index = 0; index < count; index += 1) {
		corners[index] = convexCorners(placements[index], filled, gridRows, extent);
	}
	return corners;
}
