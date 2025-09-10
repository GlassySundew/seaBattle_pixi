import { canPlaceShip } from "@common/services/placementService";
import { SeaBattleField } from "./SeaBattleField";
import { Orientation, ObjectPlacement, ShipSpec, Rules } from "@common/model/types";
import { Container, findMixin, Graphics, Sprite } from "pixi.js";
import { SeaBattleParams } from "src/Const";
import { AppSingleton } from "src/ui/app";
import { canPlaceBasic, cellsFor, gridToWorld } from "src/ui/placementHelpers";

export interface PlacementState {

	placed: ObjectPlacement[];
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
		private rules: Rules,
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

	bindDraggable(sprite: Sprite, spec: ShipSpec) {

		sprite.eventMode = "static";
		sprite.cursor = "grab";

		sprite.on('rightdown', () => { if (this.dragging) this.toggleOrientation(); });

		sprite.on('pointerdown', (e: any) => {
			const originalParent = sprite.parent as Container;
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
				sprite, spec: spec, orientation: 'H',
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

		const probe = canPlaceShip(
			this.state.placed,
			this.rules,
			spec,
			g,
			orientation
		);

		const pos = this.field.getShipPositionFromGrid(
			g.x, g.y, sprite, orientation, spec.length, true
		);
		sprite.position.set(pos.x, pos.y);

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

			this.state.placed.push({
				start: { x: g.x, y: g.y },
				cells,
				length: spec.length,
				orientation
			});

			this.overlay.removeChild(sprite);
			this.field.shipsLayer.addChild(sprite);

			const pos = this.field.getShipPositionFromGrid(
				g.x, g.y, sprite, orientation, spec.length, false
			);
			sprite.position.set(pos.x, pos.y);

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
			const probe = canPlaceShip(
				this.state.placed,
				this.rules,
				spec,
				g,
				orientation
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
		sprite.tint = color;
		sprite.alpha = alpha;
	}
}