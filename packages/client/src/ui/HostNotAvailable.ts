import { LayoutContainer, LayoutText } from "@pixi/layout/components";
import { Sprite, Texture } from "pixi.js";
import { Fonts } from "src/Const";
import { Popup, PopupOptions } from "src/ui/Popup";

export class HostNotAvailable extends Popup {

	override async initializeContentLayout(opts: PopupOptions) {

		const promise = await super.initializeContentLayout(opts);

		const text = new LayoutText({
			text: "host unreachable.",
			layout: {
				margin: 10,
				width: "intrinsic",
				objectFit: "none"
			},
			style: {
				...Fonts.FONT_DEFAULT
			}
		});
		this.contentContainer.addChild(text);

		return promise;
	}
}