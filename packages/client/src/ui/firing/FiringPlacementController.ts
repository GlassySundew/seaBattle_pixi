import { CellShot, Coord, ObjectPlacement, Rules } from "@common/model/types";
import { Container, Sprite } from "pixi.js";
import { SeaBattleParams } from "src/Const";
import { canPlaceBasic, cellsFor, gridToWorld } from "src/ui/placementHelpers";
import { SeaBattleField } from "src/ui/shipPlacing/SeaBattleField";

export class FiringPlacementController {

	private dragging?: {
		sprite: Sprite;
		originalParent: Container;
		originalIndex: number;
		originalLayout?: any;
		offsetToCenter: { x: number; y: number };
	};

	constructor(
		private field: SeaBattleField,
		private overlay: Container,
		private placements: CellShot[],
		private rules: Rules,
		private onPlaced: (
			spr: Sprite,
			coord: Coord
		) => void
	) {

	}

	bindDraggable(sprite: Sprite) {

		sprite.eventMode = "static";
		sprite.cursor = "grab";

		sprite.on('pointerdown', (e: any) => {
			const originalParent = sprite.parent;
			const originalIndex = originalParent.getChildIndex(sprite);
			const originalLayout = sprite.layout;

			originalParent.removeChild(sprite);
			if (originalLayout) {
				sprite.layout = false;
			}

			this.overlay.addChild(sprite);

			if (sprite.anchor)
				sprite.anchor.set(0.5);

			sprite.cursor = "grabbing";
			sprite.zIndex = 10;
			this.overlay.sortChildren?.();

			const global = e.global as { x: number; y: number };
			const local = this.overlay.toLocal(global);
			sprite.position.copyFrom(local);

			this.dragging = {
				sprite,
				originalParent,
				originalIndex,
				originalLayout,
				offsetToCenter: { x: 0, y: 0 },
			};

			const move = (ev: any) => this.onPointerMove(ev.global.x, ev.global.y);
			const up = (ev: any) => this.onPointerUp(ev.global.x, ev.global.y, { removeListeners: true });

			this.overlay.on('pointermove', move);
			this.overlay.on('pointerup', up);
			this.overlay.on('pointerupoutside', up);
			this.overlay.eventMode = "static";
		});
	}

	private onPointerMove(globalX: number, globalY: number) {

		if (!this.dragging) return;

		const { sprite } = this.dragging;

		const local = this.overlay.toLocal({ x: globalX, y: globalY });
		sprite.position.copyFrom(local);

		const g = this.field.gridUnderPointer(globalX, globalY);
		if (!g) {
			this.tintSprite(sprite, 0xffffff);
			return;
		}

		const wasShotAt = !!this.placements[g.y * this.rules.board.width + g.x];

		const firstCellPx = this.field.toGlobal(gridToWorld(g.x, g.y, SeaBattleParams.TILE_SIZE));
		const offset = this.field.getPinOffsets();

		sprite.position.set(firstCellPx.x + offset.x, firstCellPx.y + offset.y);

		this.tintSprite(sprite, (wasShotAt ? 0xed074f : 0x0cf104), 2);
	}

	private onPointerUp(globalX: number, globalY: number, opts?: { removeListeners?: boolean }) {

		if (!this.dragging) return;

		const {
			sprite,
			originalParent,
			originalIndex,
			originalLayout
		} = this.dragging;

		const g = this.field.gridUnderPointer(globalX, globalY);

		const commit = () => {

			this.overlay.removeChild(sprite);
			this.field.shipsLayer.addChild(sprite);

			const p = gridToWorld(g.x, g.y, SeaBattleParams.TILE_SIZE);

			const offset = this.field.getPinOffsets();

			sprite.position.set(p.x + offset.x, p.y + offset.y);
			sprite.eventMode = "none";
			this.tintSprite(sprite, 0xffffff, 1);

			this.onPlaced(sprite, { x: g.x, y: g.y });
			this.overlay.layout.invalidateRoot();
			this.overlay.layout.forceUpdate();
		};

		const rollback = () => {

			this.overlay.removeChild(sprite);

			originalParent.addChildAt(sprite, originalIndex);

			if (originalLayout) {

				sprite.layout = originalLayout;
				sprite.position.set(0);
				sprite.scale.set(1);
			}

			// sprite.anchor.set(0);
			this.tintSprite(sprite, 0xffffff, 1);
			sprite.rotation = 0;
		};

		if (!g) {
			rollback();
		} else {
			const wasShotAt = !!this.placements[g.y * this.rules.board.width + g.x];
			wasShotAt ? rollback() : commit();
		}

		sprite.cursor = "grab";
		this.dragging = undefined;

		if (opts?.removeListeners) {
			this.overlay.removeAllListeners('pointermove');
			this.overlay.removeAllListeners('pointerup');
			this.overlay.removeAllListeners('pointerupoutside');
		}
		this.field.clearPreview();
	}

	private tintSprite(sprite: Sprite, color: number, alpha = 1) {
		sprite.tint = color;
		sprite.alpha = alpha;
	}
}