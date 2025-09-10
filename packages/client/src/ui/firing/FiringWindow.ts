import { CellShot, Coord, Game, ObjectPlacement, Rules } from "@common/model/types";
import { LayoutText } from "@pixi/layout/components";
import { create } from "domain";
import { Container, Sprite, TextStyle, Texture } from "pixi.js";
import { Fonts, DEFAULT_LAYOUT_TEXT_PROPS, SeaBattleParams } from "src/Const";
import { AppSingleton } from "src/ui/app";
import { Closeable } from "src/ui/Closeable";
import { FiringPinContainer } from "src/ui/firing/FiringPinContainer";
import { FiringPlacementController } from "src/ui/firing/FiringPlacementController";
import { gridToWorld } from "src/ui/placementHelpers";
import { SeaBattleField } from "src/ui/shipPlacing/SeaBattleField";

export class FiringWindow extends Container implements Closeable {

	private readonly controller: FiringPlacementController;
	private readonly pinContainer: FiringPinContainer;
	private readonly shotSprites: { pin: Sprite, husk?: Sprite }[] = [];
	private readonly titleText: LayoutText;
	private readonly field: SeaBattleField;

	constructor(
		private readonly rules: Rules,
		private readonly placements: CellShot[],
		private readonly onFired: (coord: Coord) => void
	) {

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

		this.titleText = new LayoutText({
			text: "Pick your target!",
			style: new TextStyle({
				...Fonts.FONT_DEFAULT,
				fontWeight: 'normal',
			}),
			layout: DEFAULT_LAYOUT_TEXT_PROPS
		});
		contentLayout.addChild(this.titleText);

		this.field = new SeaBattleField(rules.board.width, rules.board.height);
		contentLayout.addChild(this.field);

		this.pinContainer = new FiringPinContainer();
		contentLayout.addChild(this.pinContainer);

		const app = AppSingleton.instance.get();
		app.stage.addChild(this);

		this.controller = new FiringPlacementController(
			this.field,
			app.stage,
			placements,
			rules,
			(spr, coord) => {

				this.shotSprites[coord.y * rules.board.width + coord.x] = { pin: spr };
				onFired(coord);
			}
		);

		this.updateShots(placements);

		this.createPin();
	}

	public createPin() {

		const pin = this.pinContainer.createPin();

		this.controller.bindDraggable(pin);
	}

	public close(cb?: () => void) {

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

			let pin = this.shotSprites[i];

			const g = { x: i % this.rules.board.width, y: Math.floor(i / this.rules.board.width) };

			if (!pin) {

				const pinSprite = new Sprite(Texture.from("self_pin.png"));
				this.shotSprites[i] = pin = { pin: pinSprite };
				this.field.shipsLayer.addChild(pinSprite);
				const coord = gridToWorld(g.x, g.y, SeaBattleParams.TILE_SIZE);
				const offset = this.field.getPinOffsets();
				pinSprite.anchor.set(0.5);
				pinSprite.position.set(coord.x + offset.x, coord.y + offset.y);
			}

			if (shot.state == "Hit") {

				if (!!pin && !!pin.husk)
					continue;

				if (!!pin && !pin.husk) {

					pin.pin.position.x += SeaBattleParams.SHIP_BASE_WIDTH >> 1;
					pin.pin.position.y -= SeaBattleParams.SHIP_BASE_WIDTH >> 1;
				}

				const huskSprite = new Sprite(Texture.from("enemy_ship_fragment.png"));
				this.shotSprites[i].husk = huskSprite;
				this.field.shipsLayer.addChildAt(huskSprite, 0);
				const coord =
					gridToWorld(g.x, g.y, SeaBattleParams.TILE_SIZE)
					;
				const offset = this.field.getPinOffsets();
				huskSprite.position.set(coord.x + offset.x, coord.y + offset.y);
				huskSprite.anchor.set(0.5);
			}
		}
	}
}