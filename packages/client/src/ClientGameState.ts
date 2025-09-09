import { ServerMsg } from "@common/messages/handshake";
import { Game } from "@common/model/types";
import { ClientPhase, LobbyState } from "src/ClientGame";

export interface ClientState {

	phase: ClientPhase;
	lobby?: LobbyState;
	game?: Game;
}


export class ClientGameState {

	private state: ClientState = { phase: 'Disconnected' };
	private subs = new Set<(s: ClientState) => void>();

	constructor() { }

	getState(): ClientState {
		return this.state;
	}

	subscribe(fn: (s: ClientState) => void, immediately = true) {

		this.subs.add(fn);
		if (immediately)
			fn(this.state);
		return () => this.subs.delete(fn);
	}

	public handleMsg(msg: ServerMsg) {

		console.log(msg);

		switch (msg.t) {
			case "LobbyCreated":

				console.log("lobby has been created");

				this.state = {
					phase: 'Lobby',
					lobby: { lobbyId: msg.lobbyId, code: msg.code },
				};
				break;

			case "LobbyNotFound":

				this.state = {
					phase: 'LobbyNotFound',
				};

				break;

			case "PlacementStarted":

				this.state.phase = "Placing";
				this.state.game = msg.game;
				this.state.lobby = {
					lobbyId: msg.lobbyId
				};

				break;

			case "GameStarted":

				this.state.phase = msg.yourTurn ? "Firing" : "WaitingForEnemyTurn";

				break;

			default:
				break;
		}

		this.emit();
	}

	private emit() {

		for (const fn of this.subs)
			fn(this.state);
	}

}