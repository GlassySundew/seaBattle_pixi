import { Container, Graphics } from "pixi.js";
import { SeaBattleParams } from "src/Const";

export class SeaBattleField extends Container {

	constructor(
		private readonly sizeX: number,
		private readonly sizeY: number
	) {

		super({ layout: { width: "intrinsic", height: "intrinsic" } });

		this.drawField();
	}

	drawField() {

		const graphics = new Graphics({ layout: { objectFit: "none" } });
		const tileSize = SeaBattleParams.TILE_SIZE;
		const circleRadius = SeaBattleParams.STUB_CIRCLE_SIZE;

		for (let y = 0; y < this.sizeY; y++) {

			for (let x = 0; x < this.sizeX; x++) {

				const px = x * tileSize;
				const py = y * tileSize;

				graphics.rect(px, py, tileSize, tileSize);
				graphics.fill(SeaBattleParams.BG_COLOR);

				const cx = px + tileSize / 2;
				const cy = py + tileSize / 2;

				graphics.circle(cx, cy, circleRadius);
				graphics.fill(SeaBattleParams.PRIMARY_COLOR);
			}
		}

		for (let y = 0; y < this.sizeY + 1; y++) {

			const py = y * tileSize;
			graphics.moveTo(0, py);
			graphics.lineTo(this.sizeX * tileSize, py);
			graphics.stroke({
				width: SeaBattleParams.LINE_SIZE,
				color: SeaBattleParams.PRIMARY_COLOR,
			});
		}

		for (let x = 0; x < this.sizeX + 1; x++) {

			const px = x * tileSize;
			graphics.moveTo(px, 0);
			graphics.lineTo(px, this.sizeY * tileSize);
			graphics.stroke({
				width: SeaBattleParams.LINE_SIZE,
				color: SeaBattleParams.PRIMARY_COLOR,
			});
		}

		this.addChild(graphics);
	}
}