import { ShipSpec } from "@common/model/types";
import { Sprite, Texture } from "pixi.js";

export class ShipSpriteFactory {

	static readonly SHIPS_TEXTURE_NAMES = ["ship_1.png", "ship_2.png", "ship_3.png", "ship_4.png"];

	public static create(shipLength: number) {

		let spriteName = ShipSpriteFactory.SHIPS_TEXTURE_NAMES[shipLength - 1];

		if (!spriteName)
			throw new Error(`unable to resolve ship with ${shipLength} decks!`);

		return new Sprite({ texture: Texture.from(spriteName) });
	}
}