import { Command, CommandType } from '../messages/commands';
import { DomainEvent } from '../messages/events';
import { canPlaceShip } from '../services/placementService';
import { resolveShot } from '../services/shotService';
import { advanceTurn } from '../services/turnService';
import { Err, err, ok, Result } from '../util/result';
import { DomainError } from './errors';
import { Board, Game, Phase, PlayerState } from './types';

export function applyCommand(game: Game, cmd: Command):
	Result<
		{ events: DomainEvent[] },
		DomainError
	> {

	switch (cmd.type) {

		case CommandType.JoinGame: {

			if (game.phase !== 'Lobby')
				return err(DomainError.InvalidPhase);

			const seat = game.players[0] === null ? 0 : (game.players[1] === null ? 1 : -1);

			if (seat === -1)
				return err(DomainError.GameFull);

			if (game.players.some(p => p?.id === cmd.playerId))
				return err(DomainError.PlayerAlreadyJoined);

			const player: PlayerState = { id: cmd.playerId, placed: [], ready: false };
			game.players[seat] = player;

			return ok({
				events: [{
					type: 'PlayerJoined',
					gameId: game.id,
					playerId: cmd.playerId,
					seat: seat as 0 | 1
				}]
			});
		}

		case CommandType.PlaceShip: {

			if (game.phase !== 'Placing')
				return err(DomainError.InvalidPhase);

			const seat = game.players.findIndex(p => p?.id === cmd.playerId);

			if (seat < 0)
				return err(DomainError.UnknownPlayer);

			const me = game.players[seat]!;
			const board: Board = (game as any).boards[seat];
			const spec = game.rules.fleet.find(f => f.type === cmd.shipType);

			if (!spec)
				return err(DomainError.ShipAlreadyPlaced);

			if (me.placed.some(p => p.type === spec.type))
				return err(DomainError.ShipAlreadyPlaced);

			const attempt = canPlaceShip(
				board,
				me.placed,
				game.rules,
				spec,
				cmd.start,
				cmd.orientation
			);
			if (!attempt.ok)
				return err((attempt as Err<DomainError>).error);

			const updatedMe: PlayerState = { ...me, placed: [...me.placed, attempt.value] };
			const players = game.players.slice() as typeof game.players;
			players[seat] = updatedMe;

			const readyPhase: Phase =
				players[0]?.ready && players[1]?.ready ? 'InProgress' :
					players[0] && players[1] && players[0]!.placed.length === game.rules.fleet.length && players[1]!.placed.length === game.rules.fleet.length
						? 'Placing' : 'Placing';

			const next: Game = { ...game, players, phase: readyPhase, };

			return ok({
				events: [{
					type: 'ShipPlaced',
					gameId: game.id,
					playerId: updatedMe.id,
					placement: attempt.value
				}]
			});
		}

		case CommandType.Fire: {
			if (game.phase !== 'InProgress') return err(DomainError.InvalidPhase);
			const seat = game.players.findIndex(p => p?.id === cmd.playerId);
			if (seat < 0) return err(DomainError.UnknownPlayer);
			if (seat !== game.turnIndex) return err(DomainError.NotYourTurn);

			const oppSeat = game.turnIndex === 0 ? 1 : 0;
			const target = game.players[oppSeat]!;
			const targetBoard: Board = (game as any).boards[oppSeat];

			const outcome = resolveShot(target, targetBoard, cmd.at);

			if (!outcome.ok)
				return err((outcome as Err<DomainError>).error);

			// apply mark to board
			const idx = cmd.at.y * targetBoard.width + cmd.at.x;
			const shots = targetBoard.shots.slice();
			shots[idx] = outcome.value.kind === 'Miss' ? 'Miss' : 'Hit';
			const boards = (game as any).boards.slice();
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
				{ type: 'ShotFired', gameId: game.id, by: cmd.playerId, at: cmd.at },
				{
					type: 'ShotResolved', gameId: game.id, by: cmd.playerId, at: cmd.at,
					result: outcome.value.kind, shipType: outcome.value.kind === 'Sunk' ? outcome.value.ship.type : undefined
				}
			];

			let next: Game = { ...(game as any), boards, };
			if (allHit) {
				next = { ...next, phase: 'Finished', winner: cmd.playerId };
				events.push({ type: 'GameFinished', gameId: game.id, winner: cmd.playerId });
			} else {
				next = advanceTurn(next);
				events.push({ type: 'TurnAdvanced', gameId: game.id, toSeat: next.turnIndex as 0 | 1 });
			}

			return ok({ events });
		}

		default:
			return err(DomainError.InvalidPhase);
	}
}

