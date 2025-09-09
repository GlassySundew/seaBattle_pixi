import { DomainError } from '../model/errors';
import { Board, Coord, PlayerState, ShipPlacement, Size } from '../model/types';
import { Result, ok, err } from '../util/result';

export type ShotOutcome = { kind: 'Miss' } | { kind: 'Hit' } | { kind: 'Sunk', ship: ShipPlacement };

export function resolveShot(
	target: PlayerState,
	targetBoard: Board,
	boardSize: Size,
	at: Coord
):
	Result<
		ShotOutcome,
		DomainError.OutOfBounds | DomainError.CellAlreadyShot
	> {

	const idx = at.y * boardSize.width + at.x;

	if (at.x < 0 || at.y < 0 || at.x >= boardSize.width || at.y >= boardSize.height)
		return err(DomainError.OutOfBounds);

	if (targetBoard.shots[idx] !== 'Unknown')
		return err(DomainError.CellAlreadyShot);

	const hitShip = target.placed.find(s => s.cells.some(c => c.x === at.x && c.y === at.y));
	if (!hitShip) {
		const shots = targetBoard.shots.slice(); shots[idx] = 'Miss';
		return ok({ kind: 'Miss' });
	}

	const isHitCell = (c: Coord) => (c.x === at.x && c.y === at.y);
	const alreadyHits = (cell: Coord) => {
		const i = cell.y * boardSize.width + cell.x;
		return targetBoard.shots[i] === 'Hit';
	};
	const afterHits = hitShip.cells.filter(c => alreadyHits(c) || isHitCell(c));
	const sunk = afterHits.length === hitShip.cells.length;

	return ok(sunk ? { kind: 'Sunk', ship: hitShip } : { kind: 'Hit' });
}