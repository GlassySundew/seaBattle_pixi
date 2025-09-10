import { Rules, ShipSpec } from "@common/model/types";
import { Container, Sprite } from "pixi.js";
import { ShipSpriteFactory } from "src/ui/shipPlacing/ShipSpriteFactory";

export class ShipStackStorage extends Container {

	public readonly ships: { spr: Sprite, spec: ShipSpec }[] = [];

	constructor(rules: Rules, maxWidth?: number) {

		super({
			layout: {
				width: maxWidth ?? "auto",
				height: "auto",
				alignContent: 'center',
				flexDirection: 'row',
				flexWrap: 'wrap',
				alignSelf: "center",
				flexGrow: 0,
				flexShrink: 0,
				justifyContent: "center",
				alignItems: "center",
				gap: 10
			}
		});

		for (let shipConfig of rules.fleet) {

			for (let i = 0; i < shipConfig.amount; i++) {

				const sprite = ShipSpriteFactory.create(shipConfig.length);

				sprite.layout = {
					width: "intrinsic",
					height: "intrinsic",
					objectFit: "none",
					flexGrow: 0,
					flexShrink: 0,
					alignSelf: "center",
				};

				this.addChild(sprite);
				this.ships.push({ spr: sprite, spec: shipConfig });
			}
		}
	}
}