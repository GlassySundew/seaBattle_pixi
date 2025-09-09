import { Game, Orientation } from "../model/types";

export type ClientMsg =
	| { t: 'CreateLobby'; rulesPreset?: 'Classic' }
	| { t: 'JoinLobbyByCode'; code: string }
	| {
		t: 'PlaceShips';
		list: {
			start: { x: number, y: number },
			orientation: Orientation,
			length: number
		}[],
		lobbyId: string
	}
	;

export type ServerMsg =
	| { t: 'LobbyCreated'; lobbyId: string; code: string; status: 'WaitingForOpponent' }
	| { t: 'LobbyNotFound'; code: string }
	| { t: 'LobbyFull'; code: string }
	| { t: 'PlacementStarted'; lobbyId: string; game: Game }
	| { t: 'GameStarted'; yourTurn: boolean }
	| { t: 'Error'; reason: string };