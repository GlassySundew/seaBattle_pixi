import { Coord, ShipPlacement } from '../model/types';
import { GameId, PlayerId } from '../model/ids';

export type DomainEvent =
	| { type: 'GameCreated'; gameId: GameId }
	| { type: 'PlayerJoined'; gameId: GameId; playerId: PlayerId; seat: 0 | 1 }
	| { type: 'StartPlacingPhase'; gameId: GameId }
	| { type: 'ShipPlaced'; gameId: GameId; playerId: PlayerId; placement: ShipPlacement }
	| { type: 'ShotFired'; gameId: GameId; by: PlayerId; at: Coord }
	| { type: 'ShotResolved'; gameId: GameId; by: PlayerId; at: Coord; result: 'Miss' | 'Hit' | 'Sunk'; shipType?: string }
	| { type: 'TurnAdvanced'; gameId: GameId; toSeat: 0 | 1 }
	| { type: 'GameFinished'; gameId: GameId; winner: PlayerId };