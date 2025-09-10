import { ServerMsg } from "@common/messages/handshake";
import { PlayerId } from "@common/model/ids";
import { Game, ObjectPlacement, ShotResult } from "@common/model/types";
import { ClientPhase, LobbyState } from "src/ClientGame";
import { ShipPlacementWindow } from "src/ui/shipPlacing/ShipPlacementWindow";

export interface ClientState {

	phase: ClientPhase;
	lobby?: LobbyState;
	game?: Game;
	lastShot?: {
		result: ShotResult
	};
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

	public setFleet(fleet: ObjectPlacement[]) {

		this.state.game.players[this.state.lobby.seat].placed = fleet;
	}

	public handleMsg(msg: ServerMsg) {

		console.log(msg);

		switch (msg.t) {

			case "JoinedToLobby":

				console.log("lobby has been created");

				this.state = {
					phase: 'Lobby',
					lobby: { lobbyId: msg.lobbyId, code: msg.code, seat: msg.seat },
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

				break;

			case "SetTurn":

				this.state.phase = msg.yourTurn ? "Firing" : "WaitingForEnemyTurn";

				break;

			case "ShotResult":

				const currentBoardId =
					this.state.phase == "Firing"
						? 1 - this.state.lobby.seat
						: this.state.lobby.seat;
				const currentBoardShots = this.state.game.boards[currentBoardId].shots;
				const shotIdx = msg.coord.y * this.state.game.rules.board.width + msg.coord.x;
				currentBoardShots[shotIdx] = { state: (msg.value == "Miss" ? "Miss" : "Hit") };

				this.state.lastShot = {
					result: msg.value
				};

				break;

			case "GameEnd":

				this.state = {
					phase: msg.youWon ? "Won" : "Lost"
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