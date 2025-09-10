import { Container, Sprite, Texture } from "pixi.js";

export class FiringPinContainer extends Container {

	constructor() {

		super({
			layout: {
				width: "auto",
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
	}

	public createPin(): Sprite {

		const pinSprite = new Sprite(Texture.from("self_pin.png"));

		pinSprite.layout = {
			width: "intrinsic",
			height: "intrinsic",
			objectFit: "none",
			flexGrow: 0,
			flexShrink: 0,
			alignSelf: "center",
		};

		this.addChild(pinSprite);

		return pinSprite;
	}
}