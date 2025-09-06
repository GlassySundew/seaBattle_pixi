import { ServerMsg } from "@common/messages/handshake";
import { Game } from "@common/model/types";
import { ClientPhase, LobbyState } from "src/net/ClientGame";

export interface ClientState {

	phase: ClientPhase;
	lobby?: LobbyState;
	game?: Game;
}


export class ClientGameState {

	private state: ClientState = { phase: 'Disconnected' };

	private subs = new Set<(s: ClientState) => void>();

	get(): ClientState {
		return this.state;
	}

	constructor() { }

	public handleMsg(msg: ServerMsg) {

		switch (msg.t) {
			case "LobbyCreated":

				console.log("lobby has been created");

				this.state = {
					phase: 'Lobby',
					lobby: { lobbyId: msg.lobbyId, code: msg.code, status: 'WaitingForOpponent' },
				};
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