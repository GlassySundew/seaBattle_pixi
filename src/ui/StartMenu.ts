import { Texture } from "pixi.js";
import { Popup, PopupOptions } from "./Popup";
import { StatefulButton } from "./elements/StatefulButton";

export class StartMenu extends Popup {

	override async initializeContentLayout(opts: PopupOptions) {

		const promise = await super.initializeContentLayout(opts);

		const tex = Texture.from('button_rectangle_depth_gloss.png');

		// const button = new StatefulButton({
		// 	textures: {
		// 		up: 'button_rectangle_depth_gloss.png'
		// 	},
		// 	label: "start game",
		// 	width: "intrinsic",
		// 	height: "intrinsic",
		// });

		// this.contentContainer.addChild(button);

		return promise;
	}
}