import { Rules } from "@common/model/types";
import { ClientGame, LobbyState } from "src/ClientGame";
import { AwaitingOpponent } from "src/ui/AwaitingOpponent";
import { ConnectingProgress } from "src/ui/ConnectingMenu";
import { HostNotAvailable } from "src/ui/HostNotAvailable";
import { Popup } from "src/ui/Popup";
import { ShipPlacement } from "src/ui/ShipPlacement";
import { StartMenu } from "src/ui/StartMenu";

export class ViewFacade {

	constructor() { }

	public showPlacingWindow(rules: Rules) {

		const window = new ShipPlacement(rules);

		return window;
	}

	public showMessagePopup(msg: string) {

		const popup = new Popup({ title: msg });

		popup.open();

		return popup;
	}

	public showAwaitingOpponentPopup(lobby: LobbyState) {

		const popup = new AwaitingOpponent(lobby, { isCloseable: false });

		popup.open();

		return popup;
	}

	public showConnectingProgressPopup() {

		const popup = new ConnectingProgress({ isCloseable: false });

		popup.open();

		return popup;
	}

	public showHostUnreachable() {

		const popup = new HostNotAvailable({ isCloseable: false });

		popup.open();
		return popup;
	}

	public showMainMenu(game: ClientGame) {

		const popup = new StartMenu(
			game,
			{
				title: "Welcome to sea battle!",
				isCloseable: false
			});
		popup.open();
		return popup;
	}


}