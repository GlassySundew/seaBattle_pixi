import { Coord, ObjectPlacement, Seat, ShotResult } from '../model/types';
import { GameId, PlayerId } from '../model/ids';

export type DomainEvent =
	| { type: 'GameCreated'; gameId: GameId }
	| { type: 'PlayerJoined'; gameId: GameId; playerId: PlayerId; seat: Seat }
	| { type: 'StartPlacingPhase'; gameId: GameId }
	| { type: 'ShipPlaced'; gameId: GameId; playerId: PlayerId; placement: ObjectPlacement }
	| { type: 'ShotResolved'; gameId: GameId; by: PlayerId; at: Coord; result: ShotResult }
	| { type: 'TurnAdvanced'; gameId: GameId; toSeat: Seat }
	| { type: 'GameFinished'; gameId: GameId; winner: PlayerId };