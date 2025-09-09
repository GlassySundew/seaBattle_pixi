import { Coord, Orientation } from '../model/types';
import { GameId, PlayerId } from '../model/../model/ids';

export enum PresetType {

	Classic,
}

export enum CommandType {

	JoinGame = "join game",
	PlayerLeft = "player left",
	PlaceShip = "place ship",
	StartGame = "start game",
	Fire = "fire",
}

export type Command =
	| { type: CommandType.StartGame }
	| { type: CommandType.JoinGame; playerId: PlayerId }
	| { type: CommandType.PlayerLeft, playerId: PlayerId }
	| {
		type: CommandType.PlaceShip;
		playerId: PlayerId;
		shipLength: number;
		start: Coord;
		orientation: Orientation
	}
	| { type: CommandType.Fire; playerId: PlayerId; at: Coord; expectedVersion: number }

	;
