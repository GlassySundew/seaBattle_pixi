import { LayoutContainer, LayoutText } from "@pixi/layout/components";
import {
	Application,
	Assets,
	Container,
	DEPRECATED_SCALE_MODES,
	Graphics,
	NineSliceSprite,
	Text,
	TextStyle,
	Texture
} from "pixi.js";
import { AppSingleton } from "../app";

export type PopupOptions = {

	width: number;
	height: number;
	title?: string;
	backdrop?: boolean,
	isCloseable?: boolean;
};

export class Popup extends Container {

	private backdrop?: Graphics;
	private panel!: LayoutContainer;
	private _isOpen = false;
	private ready: Promise<void>;
	private isClosable: boolean;

	protected contentContainer!: Container;

	constructor(opts: PopupOptions) {

		super({
			layout: {
				width: '100%',
				height: '100%',
				justifyContent: 'center',
				alignItems: "center",
				alignContent: "center",
			}
		});

		this.isClosable = !!opts.isCloseable;
		this.eventMode = "static";

		const app = AppSingleton.instance.get();

		if (opts.backdrop) {

			this.backdrop = new Graphics()
				.rect(0, 0, app.screen.width, app.screen.height)
				.fill({ color: 0x000000, alpha: 0.45 });

			this.backdrop.eventMode = "static";
			this.backdrop.on("pointertap", () => {
				if (opts.isCloseable ?? true) this.close();
			});
			this.addChild(this.backdrop);
		}

		this.ready = this.initializeContentLayout(opts);

		this.alpha = 0;

		this.refreshLayout();
		app.renderer.on("resize", () => this.refreshLayout());

		const onKey = (ev: KeyboardEvent) => {
			if (!this._isOpen) return;
			if (ev.key === "Escape")
				this.close();
		};
		window.addEventListener("keydown", onKey);

		this.on("removed", () => {
			window.removeEventListener("keydown", onKey);
		});
	}

	public async open() {

		if (this._isOpen) return;

		await this.ready;

		this._isOpen = true;
		const app = AppSingleton.instance.get();

		if (!this.parent)
			app.stage.addChild(this);

		this.animate(160, (t) => {
			const e = easeOutCubic(t);
			this.alpha = e;
			const s = 0.92 + (1 - 0.92) * e;
			this.contentContainer.scale.set(s);
		});
	}

	public close() {

		if (
			!this._isOpen
			|| !this.isClosable
		)
			return;

		this._isOpen = false;
		this.animate(140, (t) => {
			const e = 1 - easeInCubic(t);
			this.alpha = e;
			const s = 0.92 + (1 - 0.92) * e;
			this.contentContainer.scale.set(s);
		}, () => this.removeFromParent());
	}

	public get isOpen() {
		return this._isOpen;
	}

	protected async initializeContentLayout(opts: PopupOptions) {

		await Assets.load('assets/ui/ui.json');
		await Assets.load('assets/Kenney Future Narrow.ttf');

		const tex = Texture.from('button_square_depth_gradient.png');
		tex._source.scaleMode = "nearest";

		const bg = new NineSliceSprite({
			texture: tex,
		});

		this.panel = new LayoutContainer({
			layout: {
				width: 'auto',
				height: 'auto',
				flexDirection: 'column',
			},
			background: bg,
		});

		this.contentContainer = new Container({
			layout: {
				width: 'auto',
				height: 'auto',
				margin: 20,
				gap: 10,
				flexDirection: "column",
			}
		});

		this.panel.addChild(this.contentContainer);
		this.addChild(this.panel);

		if (opts.title) {

			const titleText = new LayoutText({
				visible: true,
				text: opts.title,
				style: new TextStyle({
					padding: 1,
					fontFamily: "Kenney Future Narrow",
					fill: 0x000000,
					fontSize: 20,
					// fontWeight: "600",
				}),
				layout: {
					paddingBottom: 10,
					objectFit: 'none',
					width: 'intrinsic',
					height: 'intrinsic',
				}
			});
			this.contentContainer.addChild(titleText);
		}

		AppSingleton.instance.get().renderer.layout.update(this);
	}

	private refreshLayout() {

		const app = AppSingleton.instance.get();
		this.backdrop?.clear()
			.rect(0, 0, app.screen.width, app.screen.height)
			.fill({ color: 0x000000, alpha: 0.45 });
	}

	private makeCloseButton() {
		const box = new Container();
		const g = new Graphics()
			.circle(0, 0, 10)
			.fill(0x34343a);
		const cross = new Graphics()
			.moveTo(-5, -5).lineTo(5, 5)
			.moveTo(5, -5).lineTo(-5, 5)
			.stroke({ color: 0xffffff, width: 2, alignment: 0.5 });

		box.addChild(g, cross);
		box.eventMode = "static";
		box.cursor = "pointer";
		box.on("pointertap", () => this.close());
		box.on("pointerover", () => (g.tint = 0x4a4a52));
		box.on(
			"pointerout",
			() => (
				g.tint = 0xffffff
			)
		);
		return box;
	}

	private animate(durationMs: number, onUpdate: (t01: number) => void, onDone?: () => void) {

		const ticker = AppSingleton.instance.get().ticker;
		let elapsed = 0;
		const tick = () => {
			elapsed += ticker.deltaMS;
			const t = Math.min(1, elapsed / durationMs);
			onUpdate(t);
			if (t >= 1) {
				ticker.remove(tick);
				onDone?.();
			}
		};
		ticker.add(tick);
	}
}

function easeOutCubic(t: number) {
	return 1 - Math.pow(1 - t, 3);
}
function easeInCubic(t: number) {
	return t * t * t;
}