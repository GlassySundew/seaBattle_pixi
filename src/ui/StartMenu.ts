import { Texture } from "pixi.js";
import { Popup, PopupOptions } from "./Popup";
import { StatefulButton } from "./elements/StatefulButton";

export class StartMenu extends Popup {

	override async initializeContentLayout(opts: PopupOptions) {

		const promise = await super.initializeContentLayout(opts);

		const tex = Texture.from('button_rectangle_depth_gloss.png');

		const button = new StatefulButton({
			margin: [10, 20, 10, 25],
			textures: {
				up: 'button_rectangle_depth_gloss.png'
			},
			label: "start",
			labelStyle: {
				stroke: {
					color: 0x000000,
					width: 3,
				},
				fontFamily: "Kenney Future Narrow"
			}
		});
		this.contentContainer.addChild(button);

		const button1 = new StatefulButton({
			margin: [10, 20, 10, 25],
			textures: {
				up: 'button_rectangle_depth_gloss.png'
			},
			label: "start game",
			labelStyle: {
				stroke: {
					color: 0x000000,
					width: 3,
				},
				fontFamily: "Kenney Future Narrow"
			}
		});
		this.contentContainer.addChild(button1);
		button1.on("pressed", () => {
			console.log("E");
		});

		return promise;
	}
}