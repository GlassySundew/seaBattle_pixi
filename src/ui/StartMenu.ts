import { Texture } from "pixi.js";
import { Popup, PopupOptions } from "./Popup";
import { StatefulButton } from "./elements/StatefulButton";
import { AppSingleton } from "../app";

export class StartMenu extends Popup {

	override async initializeContentLayout(opts: PopupOptions) {

		const promise = await super.initializeContentLayout(opts);

		const button1 = new StatefulButton({
			margin: [10, 15, 10, 20],
			textures: {
				up: 'button_rectangle_depth_gloss.png',
				down: 'button_rectangle_depth_gloss_down.png',
			},
			label: "start game",
			labelStyle: {
				stroke: {
					color: 0x000000,
					width: 3,
				},
				fontFamily: "Kenney Future Narrow"
			},
			downOffset: 3
		});
		this.contentContainer.addChild(button1);

		return promise;
	}
}