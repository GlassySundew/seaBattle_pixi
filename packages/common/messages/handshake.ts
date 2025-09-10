import { Coord, Game, ObjectPlacement, Seat, ShotResult } from "../model/types";

export type ClientMsg =
	| { t: 'CreateLobby'; rulesPreset?: 'Classic' }
	| { t: 'JoinLobbyByCode'; code: string }
	| { t: 'PlaceShips'; list: ObjectPlacement[]; lobbyId: string }
	| { t: 'Fire'; coord: Coord, lobbyId: string }
	;

export type ServerMsg =
	| { t: 'JoinedToLobby'; lobbyId: string; code: string; seat: Seat }
	| { t: 'LobbyNotFound'; code: string }
	| { t: 'LobbyFull'; code: string }
	| { t: 'PlacementStarted'; game: Game }
	| { t: 'SetTurn'; yourTurn: boolean }
	| { t: 'ShotResult'; value: ShotResult, coord: Coord }
	| { t: 'GameEnd'; youWon: boolean }
	| { t: 'Error'; reason: string };