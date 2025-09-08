import { Rules } from "@common/model/types";
import { LayoutText } from "@pixi/layout/components";
import { Container, Graphics, TextStyle, Texture } from "pixi.js";
import { title } from "process";
import { DEFAULT_LAYOUT_TEXT_PROPS, Fonts, SeaBattleParams } from "src/Const";
import { AppSingleton } from "src/ui/app";
import { PlacementController, PlacementState } from "src/ui/shipPlacing/PlacementController";
import { SeaBattleField } from "src/ui/shipPlacing/SeaBattleField";
import { ShipStackStorage } from "src/ui/shipPlacing/ShipStackStorage";


export class ShipPlacement extends Container {

	private placementState: PlacementState = { placed: [] };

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

		const field = new SeaBattleField(rules.board.width, rules.board.height);
		contentLayout.addChild(field);

		const shipStorage = new ShipStackStorage(rules, field.getSize().width);
		contentLayout.addChild(shipStorage);

		const app = AppSingleton.instance.get();
		app.stage.addChild(this);

		const controller = new PlacementController(
			field,
			app.stage,
			this.placementState,
			({ type, start, orientation, cells }) => {
				// 1) Update model/state
				// this.placementState.placed.push({ type, cells });

				// // 2) Draw permanently on field (simple rects; replace with your ship sprite)
				// const paint = new Graphics()
				// 	.beginFill(0x3a86ff, 0.5)
				// for (const c of cells) {
				// 	paint.drawRect(
				// 		c.x * SeaBattleParams.TILE_SIZE,
				// 		c.y * SeaBattleParams.TILE_SIZE,
				// 		SeaBattleParams.TILE_SIZE,
				// 		SeaBattleParams.TILE_SIZE
				// 	);
				// }
				// paint.endFill();
				// field.addChild(paint);

				// 3) Optionally notify server here (command: PlaceShip)
				// send({ t: 'PlaceShip', shipType: type, start, orientation })
			}
		);

		for (const ship of shipStorage.ships) {

			controller.bindDraggable(ship.spr, ship.spec);
		}
	}

	public close(cb?: () => void) {

		this.removeFromParent();
		cb?.();
	}
}