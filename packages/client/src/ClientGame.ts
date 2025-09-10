import { Rules } from "@common/model/types";
import { ClientGameState } from "src/ClientGameState";
import { ModalController } from "src/ui/ModalCoordinator";
import { ViewFacade } from "src/ui/ViewFacade";
import { extractJoinCode } from "src/util/referral";
import { WSTransport } from "./net/WSTransport";
import { FiringWindow } from "src/ui/firing/FiringWindow";
import { FiringReceiveWindow } from "src/ui/fireReceive/FiringReceiveWindow";
import { ShipPlacementWindow } from "src/ui/shipPlacing/ShipPlacementWindow";

export type ClientPhase =
	'Disconnected'
	| 'LobbyNotFound'
	| 'Lobby'
	| 'Placing'
	| 'WaitingForEnemyTurn'
	| 'Firing'
	| 'Won'
	| 'Lost'
	;

export interface LobbyState {

	lobbyId: string;
	code?: string;
	seat?: 0 | 1;
}

export class ClientGame {

	private store: ClientGameState;
	private transport: WSTransport;
	private viewFacade: ViewFacade;
	private modal: ModalController;

	constructor(url: string = "ws://localhost:23456") {

		this.store = new ClientGameState();
		this.transport = new WSTransport(url);
		this.viewFacade = new ViewFacade();
		this.modal = new ModalController();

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

					this.modal.switchTo(() =>
						this.viewFacade.showAwaitingOpponentPopup(state.lobby)
					);
					break;
				case "LobbyNotFound":

					this.modal.switchTo(() => {
						return this.viewFacade.showMessagePopup("Lobby has not been found :(");
					});
					break;

				case "Placing":

					if (!(this.modal.getCurrent() instanceof ShipPlacementWindow))
						this.modal.switchTo(() => {

							return this.createPlacementField(state.game.rules);
						});
					break;

				case "Firing":

					if (!(this.modal.getCurrent() instanceof FiringWindow))
						this.modal.switchTo(() => {

							return this.createFiringWindow();
						});
					break;

				case "WaitingForEnemyTurn":

					if (!(this.modal.getCurrent() instanceof FiringReceiveWindow))
						this.modal.switchTo(() => {

							return this.createReceiveFireWindow();
						});
					break;

				case "Lost":

					this.modal.switchTo(() => {

						return this.viewFacade.showMessagePopup("You lost :(");
					})

					break;

				case "Won":

					this.modal.switchTo(() => {

						return this.viewFacade.showMessagePopup("Congratulations! You win!");
					})

					break;

				default:
					break;
			}
		}, false);
	}

	createFiringWindow() {

		const state = this.store.getState();

		const window = this.viewFacade.showFiringWindow(
			state.game.rules,
			state.game.boards[1 - state.lobby.seat].shots,
			(coord) =>
				this.transport.send({
					t: "Fire",
					coord: coord,
					lobbyId: state.lobby.lobbyId
				})
		);

		const unsub = this.store.subscribe((s) => {

			if (s.phase !== "Firing") {

				unsub();
				return;
			}

			const shots = s.game.boards[1 - s.lobby.seat].shots;
			window.updateShots(shots);
			window.updateHeader(s.lastShot.result + "!");

			if (s.lastShot.result != "Miss") {

				window.createPin();
			}
		}, false);

		return window;
	}

	createReceiveFireWindow() {

		const state = this.store.getState();

		const window = this.viewFacade.showFireReceiveWindow(
			state.game.rules,
			state.game.players[state.lobby.seat].placed,
			state.game.boards[state.lobby.seat].shots
		);

		const unsub = this.store.subscribe((s) => {

			if (s.phase !== "WaitingForEnemyTurn") {

				unsub();
				return;
			}

			const shots = s.game.boards[s.lobby.seat].shots;
			window.updateHeader(s.lastShot.result + "!");
			window.updateShots(shots);

		}, false);

		return window;
	}

	createPlacementField(rules: Rules) {

		const shipPlaceWindow = this.viewFacade.showPlacingWindow(rules);

		shipPlaceWindow.allShipsPlaced.then((list) => {

			this.store.setFleet(list);

			this.transport.send({
				t: "PlaceShips",
				list: list,
				lobbyId: this.store.getState().lobby.lobbyId
			});

			this.modal.switchTo(() => {

				return this.viewFacade.showMessagePopup(
					"Your ships are placed, waiting for your opponent to do too"
				);

			});
		});

		return shipPlaceWindow;
	}

	mapTransport() {

		this.transport.onMessage((msg) => {

			this.store.handleMsg(msg);
		});
	}

	async connect() {

		this.modal.switchTo(() => this.viewFacade.showConnectingProgressPopup());

		try {
			await this.transport.connect();
		} catch (error) {
			this.modal.switchTo(() => this.viewFacade.showHostUnreachable());
			return;
		}

		const code = extractJoinCode();
		if (code != null) {

			this.connectByCode(code);
			return;
		}

		this.modal.switchTo(() =>
		// this.createPlacementField(DEFAULT_GAME_RULES)
		{
			return this.viewFacade.showMainMenu(this);

			// const state = this.store.getState();
			// state.game = new Game(
			// 	"asdas" as GameId,
			// 	DEFAULT_GAME_RULES,
			// 	[null, null],
			// 	[{ shots: [] }, { shots: [] }],
			// 	0,
			// 	'Lobby',
			// 	null
			// );
			// state.lobby = { lobbyId: "a", seat: 0 };
			// this.createFiringWindow();
		});
	}
}
