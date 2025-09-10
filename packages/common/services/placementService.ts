import { DomainError } from '../model/errors';
import { Board, Coord, Orientation, Rules, ObjectPlacement, ShipSpec } from '../model/types';
import { err, ok, Result } from '../util/result';

const dirs = { H: { x: 1, y: 0 }, V: { x: 0, y: -1 } } as const;

export function projectCells(start: Coord, len: number, o: Orientation): Coord[] {

	const d = dirs[o];
	const cells: Coord[] = [];

	for (let i = 0; i < len; i++)
		cells.push({ x: start.x + i * d.x, y: start.y + i * d.y });

	return cells;
}

export function canPlaceShip(
	existing: ObjectPlacement[],
	rules: Rules,
	spec: ShipSpec,
	start: Coord,
	orientation: Orientation,
): Result<
	ObjectPlacement,
	DomainError.OutOfBounds
	| DomainError.Overlap
	| DomainError.AdjacentShip
> {

	const cells = projectCells(start, spec.length, orientation);

	if (
		cells.some(c =>
			c.x < 0
			|| c.y < 0
			|| c.x >= rules.board.width
			|| c.y >= rules.board.height
		)
	) {
		return err(DomainError.OutOfBounds);
	}

	const occupied = new Set(existing.flatMap(s => s.cells.map(c => `${c.x},${c.y}`)));
	if (cells.some(c => occupied.has(`${c.x},${c.y}`)))
		return err(DomainError.Overlap);

	if (!rules.allowAdjacent) {
		const adj = new Set<string>();
		for (const s of existing) {
			for (const c of s.cells) {
				for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
					adj.add(`${c.x + dx},${c.y + dy}`);
				}
			}
		}
		if (cells.some(c => adj.has(`${c.x},${c.y}`)))
			return err(DomainError.AdjacentShip);
	}

	return ok({ length: spec.length, start, orientation, cells });
}