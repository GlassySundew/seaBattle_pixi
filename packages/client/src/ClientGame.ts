import { ClientGameState } from "src/ClientGameState";
import { Popup } from "src/ui/Popup";
import { ViewFacade } from "src/ui/ViewFacade";
import { WSTransport } from "./net/WSTransport";
import { extractJoinCode } from "src/util/referral";
import { Closeable } from "src/ui/Closeable";
import { Rules } from "@common/model/types";
import { DEFAULT_GAME_RULES } from "@common/model/const";

export type ClientPhase =
	'Disconnected'
	| 'LobbyNotFound'
	| 'Lobby'
	| 'Placing'
	| 'WaitingForEnemyTurn'
	| 'Firing'
	| 'Finished'
	;

export interface LobbyState {

	lobbyId: string;
	code?: string;
	seat?: 0 | 1;
}

export class ClientGame {

	store: ClientGameState;
	transport: WSTransport;
	viewFacade: ViewFacade;

	currentCloseable: Closeable;

	constructor(url: string = "ws://localhost:23456") {

		this.store = new ClientGameState();
		this.transport = new WSTransport(url);
		this.viewFacade = new ViewFacade();

		this.mapTransport();
		this.mapGameState();
		this.connect();
	}

	public initNew() {

		if (this.store.getState().phase != "Disconnected")
			throw new Error("trying to create a new game when state is not disconnected");

		this.transport.send({ t: 'CreateLobby' });
	}

	public connectByCode(code: string) {

		if (this.store.getState().phase != "Disconnected")
			throw new Error("trying to create a new game when state is not disconnected");

		this.transport.send({ t: 'JoinLobbyByCode', code: code });
	}

	mapGameState() {

		this.store.subscribe((state) => {

			console.log(state);

			switch (state.phase) {
				case "Lobby":

					this.currentCloseable.close(() => {
						this.currentCloseable =
							this.viewFacade.showAwaitingOpponentPopup(state.lobby);
					});
					break;
				case "LobbyNotFound":

					this.currentCloseable.close(() => {
						this.currentCloseable =
							this.viewFacade.showMessagePopup("Lobby has not been found :(");
					});
					break;

				case "Placing":

					this.currentCloseable.close(() => {

						this.createPlacementField(state.game.rules);
					});
					break;

				default:
					break;
			}
		}, false);
	}

	createPlacementField(rules: Rules) {

		const shipPlaceWindow = this.viewFacade.showPlacingWindow(rules);
		this.currentCloseable = shipPlaceWindow;

		shipPlaceWindow.allShipsPlaced.then((list) => {

			this.currentCloseable.close(() => {

				this.currentCloseable = this.viewFacade.showMessagePopup(
					"Your ships are placed, waiting for your opponent to do too"
				);
				this.transport.send({
					t: "PlaceShips",
					list: list,
					lobbyId: this.store.getState().lobby.lobbyId
				});
			});
		});
	}

	mapTransport() {

		this.transport.onMessage((msg) => {

			this.store.handleMsg(msg);
		});
	}

	async connect() {

		this.currentCloseable = this.viewFacade.showConnectingProgressPopup();

		try {
			await this.transport.connect();
		} catch (error) {
			this.currentCloseable.close(() => this.viewFacade.showHostUnreachable());
			return;
		}

		const code = extractJoinCode();
		if (code != null) {

			this.connectByCode(code);
			return;
		}

		this.currentCloseable.close(() =>
			// this.createPlacementField(DEFAULT_GAME_RULES)
			this.currentCloseable = this.viewFacade.showMainMenu(this)
		);
	}
}