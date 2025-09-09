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

	public readonly allShipsPlaced: Promise<PlacementState['placed']>;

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

		let shipsLeftToPlace = shipStorage.ships.length;
		let resolve: (_: PlacementState['placed']) => void;
		this.allShipsPlaced = new Promise((res, rej) => resolve = res);

		const controller = new PlacementController(
			field,
			app.stage,
			this.placementState,
			({ type, start, orientation }) => {
				if (--shipsLeftToPlace <= 0) {

					console.log("trigger");

					resolve(this.placementState.placed);
				}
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