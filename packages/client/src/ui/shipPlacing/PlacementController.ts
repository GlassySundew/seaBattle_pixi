import { SeaBattleField } from "./SeaBattleField";
import { Orientation, ShipSpec } from "@common/model/types";
import { Container, findMixin, Graphics, Sprite } from "pixi.js";
import { SeaBattleParams } from "src/Const";
import { AppSingleton } from "src/ui/app";
import { canPlaceBasic, cellsFor, gridToWorld } from "src/ui/placementHelpers";

export interface PlacementState {

	placed: {
		start: { x: number, y: number },
		cells: {
			x: number;
			y: number
		}[];
		length: number;
		orientation: Orientation
	}[];
}

export class PlacementController {

	private lastCursorPos = { x: 0, y: 0 };

	private dragging?: {
		sprite: Sprite;
		spec: ShipSpec;
		orientation: Orientation;
		originalParent: Container;
		originalIndex: number;
		originalLayout?: any;
		offsetToCenter: { x: number; y: number };
	};

	constructor(
		private field: SeaBattleField,
		private overlay: Container,
		private state: PlacementState,
		private onPlaced: (
			p: {
				type: string;
				start: { x: number; y: number };
				orientation: Orientation;
			}
		) => void,
	) {

		window.addEventListener('keydown', (e) => {

			if (!this.dragging) return;

			if (e.key.toLowerCase() === 'r') {
				this.toggleOrientation();
				this.onPointerMove(this.lastCursorPos.x, this.lastCursorPos.y);
			}
		});
	}

	bindDraggable(sprite: Sprite, meta: ShipSpec) {
		sprite.eventMode = "static";
		sprite.cursor = "grab";
		(sprite as any).meta = meta;

		sprite.on('rightdown', () => { if (this.dragging) this.toggleOrientation(); });

		sprite.on('pointerdown', (e: any) => {
			const originalParent = sprite.parent as Container;
			const originalIndex = originalParent.getChildIndex(sprite);
			const originalLayout = (sprite as any).layout;

			originalParent.removeChild(sprite);
			if (originalLayout) {
				sprite.layout = false;
			}

			this.overlay.addChild(sprite);

			if ('anchor' in sprite && sprite.anchor)
				sprite.anchor.set(0.5);

			sprite.cursor = "grabbing";
			sprite.zIndex = 10;
			(this.overlay as any).sortChildren?.();

			const global = e.global as { x: number; y: number };
			const local = this.overlay.toLocal(global);
			sprite.position.copyFrom(local);

			this.dragging = {
				sprite, spec: meta, orientation: 'H',
				originalParent, originalIndex, originalLayout,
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

	private toggleOrientation() {

		if (!this.dragging)
			return;

		this.dragging.orientation = this.dragging.orientation === 'H' ? 'V' : 'H';
		const spr = this.dragging.sprite;

		spr.rotation = this.dragging.orientation === 'H' ? 0 : -Math.PI / 2;
		spr.scale.y = this.dragging.orientation === 'H' ? 1 : -1;

	}

	private getShipOffsets() {

		const { sprite, spec, orientation } = this.dragging;

		const half = ('anchor' in sprite && sprite.anchor) ? 0.5 : 0;
		const isHori = orientation == "H";

		const baseOffsetBySprite = (sprite.getSize().height - SeaBattleParams.SHIP_BASE_WIDTH) / 2;
		const baseOffsetByGrid = (SeaBattleParams.TILE_SIZE - SeaBattleParams.SHIP_BASE_WIDTH) / 2;

		return {
			x: SeaBattleParams.TILE_SIZE * (isHori ? (spec.length / 2) : half)
				+ (isHori ? baseOffsetByGrid : baseOffsetBySprite),
			y: SeaBattleParams.TILE_SIZE * (isHori ? half : -((spec.length - 1) / 2))
				+ (isHori ? -baseOffsetBySprite : baseOffsetByGrid),
		}
	}

	private onPointerMove(globalX: number, globalY: number) {

		if (!this.dragging) return;

		this.lastCursorPos.x = globalX;
		this.lastCursorPos.y = globalY;

		const { sprite, spec, orientation } = this.dragging;

		const local = this.overlay.toLocal({ x: globalX, y: globalY });
		sprite.position.copyFrom(local);

		const g = this.field.gridUnderPointer(globalX, globalY);
		if (!g) {
			this.tintSprite(sprite, 0xffffff);
			return;
		}

		const probe = canPlaceBasic(
			(this.field as any).sizeX,
			(this.field as any).sizeY,
			this.state.placed,
			g.x, g.y, spec.length, orientation
		);

		const firstCellPx = this.field.toGlobal(gridToWorld(g.x, g.y, SeaBattleParams.TILE_SIZE));
		const offset = this.getShipOffsets();

		sprite.position.set(firstCellPx.x + offset.x, firstCellPx.y + offset.y);

		this.tintSprite(sprite, probe.ok ? 0x9cf6a6 : 0xff5d5d, 2);
	}

	private onPointerUp(globalX: number, globalY: number, opts?: { removeListeners?: boolean }) {

		if (!this.dragging) return;

		const {
			sprite,
			spec,
			orientation,
			originalParent,
			originalIndex,
			originalLayout
		} = this.dragging;

		const g = this.field.gridUnderPointer(globalX, globalY);

		const commit = () => {

			let cells = cellsFor(g.x, g.y, spec.length, orientation);

			const isHori = orientation == "H";
			const deltas = [
				{ x: isHori ? 0 : 1, y: isHori ? 1 : 0 },
				{ x: isHori ? 0 : -1, y: isHori ? -1 : 0 },
			];

			for (
				let i = (isHori ? g.x - 1 : g.y + 1);
				(isHori ? i < g.x + spec.length + 1 : i > g.y - spec.length - 1);
				(isHori ? i++ : i--)
			) {

				for (let delta of deltas) {

					cells.push({ x: (isHori ? i : g.x) + delta.x, y: (isHori ? g.y : i) + delta.y });
				}
				if (isHori) {

					if (i < g.x || i > g.x + length)
						cells.push({ x: i, y: g.y });
				} else {

					if (i > g.y || i < g.y - length)
						cells.push({ x: g.x, y: i });
				}
			}

			this.state.placed.push({
				start: { x: g.x, y: g.y },
				cells,
				length: spec.length,
				orientation
			});

			this.overlay.removeChild(sprite);
			this.field.shipsLayer.addChild(sprite);

			const p = gridToWorld(g.x, g.y, SeaBattleParams.TILE_SIZE);

			const offset = this.getShipOffsets();

			sprite.position.set(p.x + offset.x, p.y + offset.y);

			sprite.eventMode = "none";
			this.tintSprite(sprite, 0xffffff, 1);

			this.onPlaced({ type: spec.type, start: { x: g.x, y: g.y }, orientation });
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

			sprite.anchor.set(0);
			this.tintSprite(sprite, 0xffffff, 1);
			sprite.rotation = 0;
		};

		if (!g) {
			rollback();
		} else {
			const probe = canPlaceBasic(
				(this.field as any).sizeX,
				(this.field as any).sizeY,
				this.state.placed,
				g.x, g.y, spec.length, orientation
			);
			probe.ok ? commit() : rollback();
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
		if ('tint' in sprite) (sprite as Sprite).tint = color;
		(sprite as any).alpha = alpha;
	}
}