import { JustifyContent, LayoutOptions, NumberValue } from "@pixi/layout";
import { LayoutContainer, LayoutText } from "@pixi/layout/components";
import {
	Container,
	ContainerOptions,
	FederatedPointerEvent,
	NineSliceSprite,
	Sprite,
	TextStyle,
	Texture
} from "pixi.js";
import { AppSingleton } from "../app";

export type ButtonState = "up" | "over" | "down" | "disabled";

export type ButtonTextures =

	{
		up: Texture | string;
		over?: Texture | string;
		down?: Texture | string;
		disabled?: Texture | string
	}
	| Record<ButtonState, Texture | string | undefined>;

export type ButtonOptions = {

	textures: ButtonTextures;
	label?: string;
	labelStyle?: Partial<TextStyle>;
	icon?: Texture | string;
	gap?: number;
	margin?: number | [number, number] | [number, number, number, number];
	downOffset?: number,
	width?: NumberValue | 'auto' | 'intrinsic';
	height?: NumberValue | 'auto' | 'intrinsic';
	disabled?: boolean;
	align?: JustifyContent;
	layoutExtra?: Partial<LayoutOptions>;
};

function toTexture(tex: Texture | string | undefined): Texture | undefined {

	if (!tex)
		return undefined;

	return typeof tex === "string" ? Texture.from(tex) : tex;
}

export class StatefulButton extends Container {

	private state: ButtonState = "up";

	private bgSprites: Partial<Record<ButtonState, NineSliceSprite>> = {};

	private row: LayoutContainer;
	private iconSprite?: Sprite;
	private labelText?: LayoutText;
	private downOffset: number;

	constructor(opts: ButtonOptions) {

		super({
			layout: {
				width: opts.width ?? "auto",
				height: opts.height ?? "auto",
				alignItems: "stretch",
				justifyContent: "center",
				...opts.layoutExtra
			},
		});

		this.downOffset = opts.downOffset ?? 0;

		function createNineSlice(tex: Texture): NineSliceSprite {

			return new NineSliceSprite({
				texture: tex,
				layout: {
					position: "absolute",
					width: "100%",
					height: "100%",
				}
			});
		}

		const upTex = toTexture(opts.textures.up);
		if (!upTex)
			throw new Error("StatefulButton requires an 'up' texture");

		this.bgSprites.up = createNineSlice(upTex);

		const texOver = toTexture(opts.textures.over);
		this.bgSprites.over = texOver ? createNineSlice(texOver) : undefined;

		const texDown = toTexture(opts.textures.down);
		this.bgSprites.down = texDown ? createNineSlice(texDown) : undefined;

		const texDisabled = toTexture(opts.textures.disabled);
		this.bgSprites.disabled = texDisabled ? createNineSlice(texDisabled) : undefined;

		for (const k of ["up", "over", "down", "disabled"] as ButtonState[]) {
			const s = this.bgSprites[k];
			if (s) {
				s.visible = false;
				this.addChild(s);
			}
		}

		const row = new LayoutContainer({
			layout: {
				width: "auto",
				height: "auto",
				flexDirection: "row",
				gap: opts.gap ?? 8,
				alignItems: "center",
				justifyContent: opts.align ?? "center",
				marginLeft: normalizePadding(opts.margin ?? 10)[0],
				marginTop: normalizePadding(opts.margin ?? 10)[1],
				marginRight: normalizePadding(opts.margin ?? 10)[2],
				marginBottom: normalizePadding(opts.margin ?? 10)[3],
			},
		});
		this.addChild(row);
		this.row = row;

		if (opts.icon) {

			this.iconSprite = new Sprite(toTexture(opts.icon)!);
			this.iconSprite.layout = { width: "intrinsic", height: "intrinsic" };
			this.row.addChild(this.iconSprite);
		}

		if (opts.label) {

			this.labelText = new LayoutText({
				text: opts.label,
				style: new TextStyle({
					fill: 0xffffff,
					fontSize: 16,
					fontWeight: "600",
					...opts.labelStyle,
					letterSpacing : 0
				}),
				layout: {
					objectFit: 'none',
					width: "intrinsic",
					height: "intrinsic",
				},
			});
			this.row.addChild(this.labelText);
		}

		this.on("pointerover", this.onOver, this);
		this.on("pointerout", this.onOut, this);
		this.on("pointerdown", this.onDown, this);
		this.on("pointerup", this.onUp, this);
		this.on("pointerupoutside", this.onOut, this);
		this.on("pointercancel", this.onOut, this);
		this.on("click", (e: FederatedPointerEvent) => this.emit("pressed", e));

		this.on("added", () => {
			window.addEventListener("keydown", this.onKeyDown);
			window.addEventListener("keyup", this.onKeyUp);
		});
		this.on("removed", () => {
			window.removeEventListener("keydown", this.onKeyDown);
			window.removeEventListener("keyup", this.onKeyUp);
		});

		this.setDisabled(!!opts.disabled);
		this.updateBackgroundVisibility();
	}

	private get disabled() {

		return this.state == "disabled";
	}

	public setLabel(text: string) {

		if (!this.labelText) {

			this.labelText = new LayoutText({
				text: text,
				style: new TextStyle({ fill: 0xffffff, fontSize: 16, fontWeight: "600" }),
				layout: { width: "intrinsic", height: "intrinsic" },
			});
			this.row.addChild(this.labelText);
		} else {

			this.labelText.label = text;
		}
	}

	public setIcon(tex: Texture | string | undefined) {

		if (!tex) {
			if (this.iconSprite) this.iconSprite.removeFromParent();
			this.iconSprite = undefined;
			return;
		}

		const t = toTexture(tex)!;

		if (!this.iconSprite) {

			this.iconSprite = new Sprite(t);
			(this.iconSprite as any).layout = { width: "intrinsic", height: "intrinsic" };
			this.row.addChildAt(this.iconSprite, 0);
		} else {

			this.iconSprite.texture = t;
		}
	}

	public setDisabled(v: boolean) {

		this.eventMode = v ? "none" : "static";
		this.cursor = v ? "default" : "pointer";
		this.labelText != null ? this.labelText.cursor = this.cursor : 0;
		this.state = v ? "disabled" : "up";
		this.updateBackgroundVisibility();
		this.alpha = v ? 0.6 : 1;
	}

	private onOver() {
		if (!this.disabled) {
			this.state = "over";
			this.updateBackgroundVisibility();
		}
	}

	private onOut() {
		if (!this.disabled) {
			this.state = "up";
			this.updateBackgroundVisibility();
		}
	}

	private onDown() {
		if (!this.disabled) {
			this.state = "down";
			this.updateBackgroundVisibility();
		}
	}

	private onUp() {
		if (!this.disabled) {
			this.state = "over";
			this.updateBackgroundVisibility();
		}
	}

	private onKeyDown = (e: KeyboardEvent) => {
		if (this.disabled) return;
		if (e.key === " " || e.key === "Enter") {
			this.state = "down";
			this.updateBackgroundVisibility();
		}
	};

	private onKeyUp = (e: KeyboardEvent) => {
		if (this.disabled) return;
		if (e.key === " " || e.key === "Enter") {
			this.state = "up";
			this.updateBackgroundVisibility();
			this.emit("pressed");
		}
	};

	private updateBackgroundVisibility() {

		this.row.y = this.state == "down" ? this.downOffset : 0;

		const order: ButtonState[] =
			this.state === "disabled"
				? ["disabled", "up"]
				: this.state === "down"
					? ["down", "over", "up"]
					: this.state === "over"
						? ["over", "up"]
						: ["up"]
			;

		for (const k of ["up", "over", "down", "disabled"] as ButtonState[]) {
			const s = this.bgSprites[k];
			if (s)
				s.visible = false;
		}

		for (const k of order) {
			const s = this.bgSprites[k];
			if (s) {
				s.visible = true;
				break;
			}
		}
	}
}

function normalizePadding(margin: ButtonOptions["margin"]) {
	if (typeof margin === "number") return [margin, margin, margin, margin];
	if (Array.isArray(margin)) {
		if (margin.length === 2) return [margin[0], margin[1], margin[0], margin[1]];
		if (margin.length === 4) return margin;
	}
	return [10, 10, 10, 10];
}
