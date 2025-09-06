import { Command, CommandType } from '../messages/commands';
import { DomainEvent } from '../messages/events';
import { canPlaceShip } from '../services/placementService';
import { resolveShot } from '../services/shotService';
import { advanceTurn } from '../services/turnService';
import { Err, err, ok, Result } from '../util/result';
import { DomainError } from './errors';
import { Board, Game, Phase, PlayerState } from './types';

export function applyCommand(g: Game, cmd: Command):
	Result<
		{ next: Game; events: DomainEvent[] },
		DomainError
	> {

	switch (cmd.type) {

		case CommandType.JoinGame: {

			if (g.phase !== 'Lobby')
				return err(DomainError.InvalidPhase);

			const seat = g.players[0] === null ? 0 : (g.players[1] === null ? 1 : -1);

			if (seat === -1)
				return err(DomainError.GameFull);

			if (g.players.some(p => p?.id === cmd.playerId))
				return err(DomainError.PlayerAlreadyJoined);

			const player: PlayerState = { id: cmd.playerId, placed: [], ready: false };
			const next: Game = {
				...g,
				players: seat === 0 ? [player, g.players[1]] : [g.players[0], player],
				version: g.version + 1
			};

			return ok({
				next,
				events: [{
					type: 'PlayerJoined',
					gameId: g.id,
					playerId: cmd.playerId,
					seat: seat as 0 | 1
				}]
			});
		}

		case CommandType.PlaceShip: {

			if (g.phase !== 'Placing')
				return err(DomainError.InvalidPhase);

			const seat = g.players.findIndex(p => p?.id === cmd.playerId);

			if (seat < 0)
				return err(DomainError.UnknownPlayer);

			const me = g.players[seat]!;
			const board: Board = (g as any).boards[seat];
			const spec = g.rules.fleet.find(f => f.type === cmd.shipType);

			if (!spec)
				return err(DomainError.ShipAlreadyPlaced);

			if (me.placed.some(p => p.type === spec.type))
				return err(DomainError.ShipAlreadyPlaced);

			const attempt = canPlaceShip(
				board,
				me.placed,
				g.rules,
				spec,
				cmd.start,
				cmd.orientation
			);
			if (!attempt.ok)
				return err((attempt as Err<DomainError>).error);

			const updatedMe: PlayerState = { ...me, placed: [...me.placed, attempt.value] };
			const players = g.players.slice() as typeof g.players;
			players[seat] = updatedMe;

			const readyPhase: Phase =
				players[0]?.ready && players[1]?.ready ? 'InProgress' :
					players[0] && players[1] && players[0]!.placed.length === g.rules.fleet.length && players[1]!.placed.length === g.rules.fleet.length
						? 'Placing' : 'Placing';

			const next: Game = { ...g, players, phase: readyPhase, version: g.version + 1 };

			return ok({
				next,
				events: [{
					type: 'ShipPlaced',
					gameId: g.id,
					playerId: updatedMe.id,
					placement: attempt.value
				}]
			});
		}

		case CommandType.Fire: {
			if (g.phase !== 'InProgress') return err(DomainError.InvalidPhase);
			if (cmd.expectedVersion !== g.version) return err(DomainError.InvalidPhase); // (or your own 'Conflict' error)
			const seat = g.players.findIndex(p => p?.id === cmd.playerId);
			if (seat < 0) return err(DomainError.UnknownPlayer);
			if (seat !== g.turnIndex) return err(DomainError.NotYourTurn);

			const oppSeat = g.turnIndex === 0 ? 1 : 0;
			const target = g.players[oppSeat]!;
			const targetBoard: Board = (g as any).boards[oppSeat];

			const outcome = resolveShot(target, targetBoard, cmd.at);

			if (!outcome.ok)
				return err((outcome as Err<DomainError>).error);

			// apply mark to board
			const idx = cmd.at.y * targetBoard.width + cmd.at.x;
			const shots = targetBoard.shots.slice();
			shots[idx] = outcome.value.kind === 'Miss' ? 'Miss' : 'Hit';
			const boards = (g as any).boards.slice();
			boards[oppSeat] = { ...targetBoard, shots };

			// check finish
			const allCells = new Set(target.placed.flatMap(s => s.cells.map(c => `${c.x},${c.y}`)));
			let allHit = true;
			for (const key of allCells) {
				const [x, y] = key.split(',').map(Number);
				const i = y * targetBoard.width + x;
				if (shots[i] !== 'Hit') { allHit = false; break; }
			}

			const events: DomainEvent[] = [
				{ type: 'ShotFired', gameId: g.id, by: cmd.playerId, at: cmd.at },
				{
					type: 'ShotResolved', gameId: g.id, by: cmd.playerId, at: cmd.at,
					result: outcome.value.kind, shipType: outcome.value.kind === 'Sunk' ? outcome.value.ship.type : undefined
				}
			];

			let next: Game = { ...(g as any), boards, version: g.version + 1 };
			if (allHit) {
				next = { ...next, phase: 'Finished', winner: cmd.playerId };
				events.push({ type: 'GameFinished', gameId: g.id, winner: cmd.playerId });
			} else {
				next = advanceTurn(next);
				events.push({ type: 'TurnAdvanced', gameId: g.id, toSeat: next.turnIndex as 0 | 1 });
			}

			return ok({ next, events });
		}

		default:
			return err(DomainError.InvalidPhase); // tighten with specific errors per command if you like
	}
}

