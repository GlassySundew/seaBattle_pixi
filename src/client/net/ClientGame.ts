import { ViewFacade } from "src/client/ui/ViewFacade";
import { Game } from "../../model/types";
import { WSTransport } from "./WSTransport";
import { AppSingleton } from "src/client/ui/app";
import { Popup } from "src/client/ui/Popup";
import { ClientGameState } from "src/client/ClientGameState";

export type ClientPhase = 'Disconnected' | 'Lobby' | 'Placing' | 'InProgress' | 'Finished';

export interface LobbyState {

	lobbyId: string;
	code?: string;
	seat?: 0 | 1;
	status?: 'WaitingForOpponent' | 'ReadyToStart';
}

export class ClientGame {

	store: ClientGameState;
	transport: WSTransport;
	viewFacade: ViewFacade;

	currentPopup: Popup;

	constructor(url: string = "ws://localhost:23456") {

		this.store = new ClientGameState();
		this.transport = new WSTransport(url);
		this.mapTransport();

		this.viewFacade = new ViewFacade();
		this.connect();
	}

	public initNew() {

		if (this.store.get().phase != "Disconnected")
			throw new Error("trying to create a new game when state is not disconnected");

		this.transport.send({ t: 'CreateLobby' });
	}

	public connectByCode(code: string) {


	}

	mapTransport() {

		this.transport.onMessage((msg) => {

			this.store.handleMsg(msg);
		});
	}

	async connect() {

		this.currentPopup = this.viewFacade.showConnectingProgressPopup();

		try {
			await this.transport.connect();
		} catch (error) {
			this.currentPopup.close(() => this.viewFacade.showHostUnreachable());
			return;
		}

		this.currentPopup.close(() => this.viewFacade.showMainMenu(this));
	}
}