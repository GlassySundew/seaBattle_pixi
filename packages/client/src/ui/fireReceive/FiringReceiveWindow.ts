import { CellShot, ObjectPlacement, Rules } from "@common/model/types";
import { LayoutText } from "@pixi/layout/components";
import { Container, Sprite, Text, TextStyle, Texture } from "pixi.js";
import { DEFAULT_LAYOUT_TEXT_PROPS, Fonts, SeaBattleParams } from "src/Const";
import { AppSingleton } from "src/ui/app";
import { Closeable } from "src/ui/Closeable";
import { gridToWorld } from "src/ui/placementHelpers";
import { SeaBattleField } from "src/ui/shipPlacing/SeaBattleField";
import { ShipSpriteFactory } from "src/ui/shipPlacing/ShipSpriteFactory";

export class FiringReceiveWindow extends Container implements Closeable {

	private readonly titleText: LayoutText;
	private readonly field: SeaBattleField;
	private readonly pins: Sprite[] = [];
	private readonly contentLayout: Container;

	constructor(
		private readonly rules: Rules,
		private readonly shisPlacements: ObjectPlacement[],
		private readonly placements: CellShot[]
	) {

		super({
			layout: {
				width: "100%",
				height: "100%",
				alignContent: "center",
				justifyContent: "center",
			}
		});

		this.contentLayout = new Container({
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
		this.addChild(this.contentLayout);

		const app = AppSingleton.instance.get();
		app.stage.addChild(this);

		this.titleText = new LayoutText({
			text: "Wait for your enemy to fire!",
			style: new TextStyle({
				...Fonts.FONT_DEFAULT,
				fontWeight: 'normal',
			}),
			layout: {
				...DEFAULT_LAYOUT_TEXT_PROPS,
			}
		});
		app.stage.addChild(this.titleText);
		this.contentLayout.addChild(this.titleText);

		this.field = new SeaBattleField(rules.board.width, rules.board.height);
		this.contentLayout.addChild(this.field);

		for (let shipPlacement of this.shisPlacements) {

			const sprite = ShipSpriteFactory.create(shipPlacement.length);
			this.field.shipsLayer.addChild(sprite);
			const pos = this.field.getShipPositionFromGrid(
				shipPlacement.start.x,
				shipPlacement.start.y,
				sprite,
				shipPlacement.orientation,
				shipPlacement.length,
				false
			);
			sprite.anchor.set(0.5);
			if (shipPlacement.orientation == "V") {

				sprite.scale.y = -1;
				sprite.rotation = -Math.PI / 2;
			}
			sprite.position.set(pos.x, pos.y);
		}

		this.updateShots(placements);
	}

	close(cb?: () => void): null | (() => void) {

		this.removeFromParent();

		cb?.();

		return null;
	}

	public updateHeader(msg: string) {

		this.titleText.slot.text = msg;
	}

	public updateShots(shots: CellShot[]) {

		for (let [i, shot] of shots.entries()) {

			if (!shot)
				continue;

			const g = { x: i % this.rules.board.width, y: Math.floor(i / this.rules.board.width) };

			if (!this.pins[i]) {

				const pinSprite = new Sprite({ texture: Texture.from("enemy_pin.png") });
				this.pins[i] = pinSprite;
				this.field.shipsLayer.addChild(pinSprite);
				const coord = gridToWorld(g.x, g.y, SeaBattleParams.TILE_SIZE);
				const offset = this.field.getPinOffsets();
				if (shot.state == "Hit") {
					offset.x += SeaBattleParams.SHIP_BASE_WIDTH >> 1;
					offset.y -= SeaBattleParams.SHIP_BASE_WIDTH >> 1;
				}

				pinSprite.position.set(coord.x + offset.x, coord.y + offset.y);
				pinSprite.anchor.set(0.5);
			}
		}
	}
}