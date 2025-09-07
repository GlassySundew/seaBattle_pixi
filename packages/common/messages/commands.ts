import { Coord } from '../model/types';
import { GameId, PlayerId } from '../model/../model/ids';

export enum PresetType {

	Classic,
}

export enum CommandType {
	JoinGame,
	PlaceShip,
	ReadyUp,
	Fire,
	Surrender
}

export type Command =
	| { type: CommandType.JoinGame; playerId: PlayerId }
	| { type: CommandType.PlaceShip; playerId: PlayerId; shipType: string; start: Coord; orientation: 'H' | 'V' }
	| { type: CommandType.ReadyUp; playerId: PlayerId }
	| { type: CommandType.Fire; playerId: PlayerId; at: Coord; expectedVersion: number }
	| { type: CommandType.Surrender; playerId: PlayerId };