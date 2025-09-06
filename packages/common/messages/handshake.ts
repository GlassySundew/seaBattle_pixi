import { Game } from "../model/types";

export type ClientMsg =
	| { t: 'CreateLobby'; rulesPreset?: 'Classic' }
	| { t: 'JoinLobbyByCode'; code: string };

export type ServerMsg =
	| { t: 'LobbyCreated'; lobbyId: string; code: string; status: 'WaitingForOpponent' }
	| { t: 'LobbyJoined'; lobbyId: string; seat: 0 | 1 }
	| { t: 'LobbyNotFound'; code: string }
	| { t: 'LobbyFull'; code: string }
	| { t: 'GameStarted'; lobbyId: string; game: Game }
	| { t: 'Error'; reason: string };