/*
	DESCRIPTION: Squarified treemap layout (Bruls, Huizing, van Wijk 2000).
	Children are laid in rows along the shorter side of the free rectangle; a
	child joins the current row only while that keeps the row's worst aspect
	ratio from getting worse. Groups reserve a header strip for their label and
	an inset so their children read as one block.
*/
function worstRatio(largestArea, smallestArea, rowArea, side) {
	const sideSquared = side * side;
	const areaSquared = rowArea * rowArea;
	if (sideSquared === 0 || areaSquared === 0 || smallestArea === 0) {
		return Infinity;
	}
	return Math.max((sideSquared * largestArea) / areaSquared, areaSquared / (sideSquared * smallestArea));
}
function placeRow(row, rowArea, free, out) {
	const rowCount = row.length;
	if (free.w >= free.h) {
		const columnWidth = free.h > 0 ? rowArea / free.h : 0;
		let cursorY = free.y;
		for (let index = 0; index < rowCount; index += 1) {
			const height = columnWidth > 0 ? row[index].area / columnWidth : 0;
			out.push({
				node: row[index].node,
				x: free.x,
				y: cursorY,
				w: columnWidth,
				h: height,
			});
			cursorY += height;
		}
		return {
			x: free.x + columnWidth,
			y: free.y,
			w: Math.max(0, free.w - columnWidth),
			h: free.h,
		};
	}
	const rowHeight = free.w > 0 ? rowArea / free.w : 0;
	let left = free.x;
	for (let index = 0; index < rowCount; index += 1) {
		const width = rowHeight > 0 ? row[index].area / rowHeight : 0;
		out.push({
			node: row[index].node,
			x: left,
			y: free.y,
			w: width,
			h: rowHeight,
		});
		left += width;
	}
	return {
		x: free.x,
		y: free.y + rowHeight,
		w: free.w,
		h: Math.max(0, free.h - rowHeight),
	};
}
function byAreaDescending(first, second) {
	return second.area - first.area;
}
/**
 * Lay one level of nodes into a rectangle.
 * @param {{value:number}[]} nodes - Siblings; zero or negative values are skipped.
 * @param {{x:number,y:number,w:number,h:number}} rect - Space to fill.
 * @returns {{node:object,x:number,y:number,w:number,h:number}[]} Placed rects, largest first.
 */
export function squarify(nodes, rect) {
	const out = [];
	if (rect.w <= 0 || rect.h <= 0) {
		return out;
	}
	let total = 0;
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		if (nodes[index].value > 0) {
			total += nodes[index].value;
		}
	}
	if (total <= 0) {
		return out;
	}
	const scale = (rect.w * rect.h) / total;
	const items = [];
	for (let index = 0; index < nodeCount; index += 1) {
		if (nodes[index].value > 0) {
			items.push({
				node: nodes[index],
				area: nodes[index].value * scale,
			});
		}
	}
	items.sort(byAreaDescending);
	let free = {
		x: rect.x,
		y: rect.y,
		w: rect.w,
		h: rect.h,
	};
	let row = [];
	let rowArea = 0;
	const itemCount = items.length;
	for (let index = 0; index < itemCount; index += 1) {
		const item = items[index];
		if (row.length === 0) {
			row.push(item);
			rowArea = item.area;
			continue;
		}
		const side = Math.min(free.w, free.h);
		const current = worstRatio(row[0].area, row[row.length - 1].area, rowArea, side);
		const grown = worstRatio(row[0].area, item.area, rowArea + item.area, side);
		if (grown <= current) {
			row.push(item);
			rowArea += item.area;
		} else {
			free = placeRow(row, rowArea, free, out);
			row = [item];
			rowArea = item.area;
		}
	}
	if (row.length > 0) {
		placeRow(row, rowArea, free, out);
	}
	return out;
}
function insetRect(rect, amount) {
	return {
		x: rect.x + amount,
		y: rect.y + amount,
		w: Math.max(0, rect.w - (amount * 2)),
		h: Math.max(0, rect.h - (amount * 2)),
	};
}
function layoutChildren(node, rect, options, out) {
	const placed = squarify(node.children, rect);
	const placedCount = placed.length;
	for (let index = 0; index < placedCount; index += 1) {
		layoutNode(placed[index].node, placed[index], options, out);
	}
}
function layoutNode(node, rect, options, out) {
	if (node.children.length === 0) {
		const tile = insetRect(rect, options.gap / 2);
		out.push({
			id: node.id,
			node,
			depth: node.depth,
			isGroup: false,
			header: 0,
			x: tile.x,
			y: tile.y,
			w: tile.w,
			h: tile.h,
		});
		return;
	}
	const block = insetRect(rect, options.gap / 2);
	const fitsHeader = block.h > options.headerSize * 2.5 && block.w > options.minHeaderWidth;
	const header = fitsHeader ? options.headerSize : 0;
	out.push({
		id: node.id,
		node,
		depth: node.depth,
		isGroup: true,
		header,
		x: block.x,
		y: block.y,
		w: block.w,
		h: block.h,
	});
	const inner = insetRect(block, options.padding);
	inner.y += header;
	inner.h = Math.max(0, inner.h - header);
	layoutChildren(node, inner, options, out);
}
/**
 * Full treemap: every group and leaf, parents before children, so painting in
 * array order draws each group's header block under its own tiles.
 * @param {object} root - normalizeHierarchy() root.
 * @param {{width:number,height:number,gap?:number,padding?:number,headerSize?:number,minHeaderWidth?:number}} options - Geometry.
 * @returns {object[]} Cells: { id, node, depth, isGroup, header, x, y, w, h }.
 */
export function treemapLayout(root, options) {
	const resolved = {
		gap: options.gap ?? 2,
		padding: options.padding ?? 1,
		headerSize: options.headerSize ?? 18,
		minHeaderWidth: options.minHeaderWidth ?? 48,
	};
	const out = [];
	layoutChildren(root, {
		x: 0,
		y: 0,
		w: options.width,
		h: options.height,
	}, resolved, out);
	return out;
}
