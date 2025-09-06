import { LayoutContainer, LayoutText } from "@pixi/layout/components";
import { Sprite, Texture } from "pixi.js";
import { Fonts } from "src/client/Const";
import { AppSingleton } from "src/client/ui/app";
import { Popup, PopupOptions } from "src/client/ui/Popup";

export class ConnectingProgress extends Popup {

	override async initializeContentLayout(opts: PopupOptions) {

		const promise = await super.initializeContentLayout(opts);

		const container = new LayoutContainer({
			layout: {
				width: 'auto',
				gap: 10,
			}
		});
		this.contentContainer.addChild(container);

		const loadingSpr = new Sprite({
			texture: Texture.from("Loading1.png"),
			layout: true
		});
		loadingSpr.anchor = 0.5;
		loadingSpr.scale = 0.75;
		container.addChild(loadingSpr);

		const text = new LayoutText({
			text: 'connecting...',
			layout: {
				width: "intrinsic",
				objectFit: "none"
			},
			style: {
				...Fonts.FONT_DEFAULT
			}
		});
		container.addChild(text);

		const tick = (ticker) => {
			loadingSpr.rotation -= ticker.deltaTime / 20;
		};

		const app = AppSingleton.instance.get();
		app.ticker.add(tick);

		this.on("removed", () => app.ticker.remove(tick));

		return promise;
	}
}