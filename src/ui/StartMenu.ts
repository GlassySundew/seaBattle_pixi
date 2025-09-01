import { Popup, PopupOptions } from "./Popup";

export class StartMenu extends Popup {

	override async initializeContentLayout(opts: PopupOptions) {

		const promise = await super.initializeContentLayout(opts);

		

		return promise;
	}
}