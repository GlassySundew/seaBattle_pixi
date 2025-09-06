import { ClientGame } from "src/net/ClientGame";
import { ConnectingProgress } from "src/ui/ConnectingMenu";
import { HostNotAvailable } from "src/ui/HostNotAvailable";
import { StartMenu } from "src/ui/StartMenu";

export class ViewFacade {

	constructor() { }

	public showConnectingProgressPopup() {

		const popup = new ConnectingProgress({ isCloseable: false });

		popup.open();

		return popup;
	}

	public showHostUnreachable() {

		const popup = new HostNotAvailable({ isCloseable: false });

		popup.open();
	}

	public showMainMenu(game: ClientGame) {

		const popup = new StartMenu(
			game,
			{
				title: "Welcome to sea battle!",
				isCloseable: false
			});
		popup.open();
	}


}