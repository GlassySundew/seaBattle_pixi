import { Rules } from "@common/model/types";
import { LayoutText } from "@pixi/layout/components";
import { Container, TextStyle } from "pixi.js";
import { title } from "process";
import { DEFAULT_LAYOUT_TEXT_PROPS, Fonts } from "src/Const";
import { AppSingleton } from "src/ui/app";
import { SeaBattleField } from "src/ui/SeaBattleField";


export class ShipPlacement extends Container {

	constructor(private readonly rules: Rules) {

		super({
			layout: {
				width: "100%",
				height: "100%",
				alignContent: "center",
				justifyContent: "center",
			}
		});

		const contentLayout = new Container({
			layout: {
				width: "auto",
				height: "auto",
				flexDirection: "column",
				alignContent: "center",
				alignItems: "center",
				justifyContent: "center",
				margin: 20,
				gap: 10,
			}
		});
		this.addChild(contentLayout);

		const titleText = new LayoutText({
			text: "Place your ships!",
			style: new TextStyle({
				...Fonts.FONT_DEFAULT,
				fontWeight: 'normal',
			}),
			layout: {
				...DEFAULT_LAYOUT_TEXT_PROPS,
			}
		});
		contentLayout.addChild(titleText);

		contentLayout.addChild(
			new SeaBattleField(rules.board.width, rules.board.height)
		);

		const app = AppSingleton.instance.get();
		app.stage.addChild(this);
	}

	public close(cb?: () => void) {

		this.removeFromParent();
		cb?.();
	}
}