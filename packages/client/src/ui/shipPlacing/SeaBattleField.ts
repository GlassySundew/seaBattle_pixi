import { Coord, Orientation } from "@common/model/types";
import { Container, Graphics, Sprite } from "pixi.js";
import { SeaBattleParams } from "src/Const";
import { worldToGrid, insideGrid, gridToWorld } from "src/ui/placementHelpers";

export class SeaBattleField extends Container {

	private previewLayer: Graphics = new Graphics();
	public readonly shipsLayer = new Container();

	constructor(
		private readonly sizeX: number,
		private readonly sizeY: number
	) {

		super({ layout: { width: "intrinsic", height: "intrinsic" } });

		this.drawField();

		this.addChild(this.previewLayer);
		this.addChild(this.shipsLayer);
	}

	getPinOffsets() {

		return {
			x: SeaBattleParams.TILE_SIZE * 0.5 + (SeaBattleParams.SHIP_BASE_WIDTH / 4),
			y: SeaBattleParams.TILE_SIZE * 0.5 - (SeaBattleParams.SHIP_BASE_WIDTH / 4),
		}
	}

	getShipPositionFromGrid(
		x: number,
		y: number,
		sprite: Sprite,
		orientation: Orientation,
		length: number,
		global = true
	): Coord {

		let pos = gridToWorld(x, y, SeaBattleParams.TILE_SIZE);
		if (global)
			pos = this.toGlobal(pos);
		const offsets = this.getShipOffsets(sprite, orientation, length);

		return { x: pos.x + offsets.x, y: pos.y + offsets.y };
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

	gridUnderPointer(globalX: number, globalY: number) {

		const local = this.toLocal({ x: globalX, y: globalY });
		const g = worldToGrid(local.x, local.y, SeaBattleParams.TILE_SIZE);
		if (!insideGrid(g.x, g.y, this.sizeX, this.sizeY)) return null;
		return g;
	}

	clearPreview() {
		this.previewLayer.clear();
	}

	get pixelWidth() {
		return this.sizeX * SeaBattleParams.TILE_SIZE;
	}

	get pixelHeight() {
		return this.sizeY * SeaBattleParams.TILE_SIZE;
	}

	private getShipOffsets(sprite: Sprite, orientation: Orientation, length: number) {

		const half = sprite.anchor ? 0.5 : 0;
		const isHori = orientation == "H";

		const baseOffsetBySprite = (sprite.getSize().height - SeaBattleParams.SHIP_BASE_WIDTH) / 2;
		const baseOffsetByGrid = (SeaBattleParams.TILE_SIZE - SeaBattleParams.SHIP_BASE_WIDTH) / 2;

		return {
			x: SeaBattleParams.TILE_SIZE * (isHori ? (length / 2) : half)
				+ (isHori ? baseOffsetByGrid : baseOffsetBySprite),
			y: SeaBattleParams.TILE_SIZE * (isHori ? half : -((length - 1) / 2))
				+ (isHori ? -baseOffsetBySprite : baseOffsetByGrid),
		}
	}
}