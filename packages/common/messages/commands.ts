import { Coord } from '../model/types';
import { GameId, PlayerId } from '../model/../model/ids';

export enum PresetType {

	Classic,
}

export enum CommandType {
	CreateGame,
	JoinGame,
	PlaceShip,
	ReadyUp,
	Fire,
	Surrender
}

export type Command =
	| { type: CommandType.CreateGame; rulesPreset?: PresetType.Classic; gameId?: GameId }
	| { type: CommandType.JoinGame; gameId: GameId; playerId: PlayerId }
	| { type: CommandType.PlaceShip; gameId: GameId; playerId: PlayerId; shipType: string; start: Coord; orientation: 'H' | 'V' }
	| { type: CommandType.ReadyUp; gameId: GameId; playerId: PlayerId }
	| { type: CommandType.Fire; gameId: GameId; playerId: PlayerId; at: Coord; expectedVersion: number }
	| { type: CommandType.Surrender; gameId: GameId; playerId: PlayerId };