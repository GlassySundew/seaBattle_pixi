import { Orientation } from "@common/model/types";

export function gridToWorld(x: number, y: number, tile: number) {
	return { x: x * tile, y: y * tile };
}
export function worldToGrid(px: number, py: number, tile: number) {
	return { x: Math.floor(px / tile), y: Math.floor(py / tile) };
}
export function insideGrid(x: number, y: number, w: number, h: number) {
	return x >= 0 && y >= 0 && x < w && y < h;
}

export function cellsFor(startX: number, startY: number, len: number, o: Orientation) {

	const out: { x: number; y: number }[] = [];
	for (let i = 0; i < len; i++) {
		out.push(o === 'H' ? { x: startX + i, y: startY } : { x: startX, y: startY - i });
	}
	return out;
}

export function canPlaceBasic(
	boardW: number,
	boardH: number,
	placements: { cells: { x: number; y: number }[] }[],
	startX: number,
	startY: number,
	len: number,
	o: Orientation
) {

	const cells = cellsFor(startX, startY, len, o);

	if (cells.some(c => !insideGrid(c.x, c.y, boardW, boardH)))
		return { ok: false, cells };

	const taken = new Set(
		placements.flatMap(p => p.cells.map(c => `${c.x},${c.y}`))
	);

	if (cells.some(c => taken.has(`${c.x},${c.y}`)))
		return { ok: false, cells };

	return { ok: true as const, cells };
}