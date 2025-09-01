import {
	Application,
	Container,
	Graphics,
	Text,
	TextStyle,
	FederatedPointerEvent,
	Ticker,
	Assets,
	Texture,
} from "pixi.js";
import '@pixi/layout';
import { LayoutContainer, LayoutNineSliceSprite, LayoutText } from "@pixi/layout/components";

type PopupOptions = {
	width: number;
	height: number;
	title?: string;
	closeOnBackdrop?: boolean;
};

export class Popup extends Container {

	private app: Application;
	private backdrop: Graphics;
	private panel!: LayoutContainer;
	private titleText?: LayoutText;
	// private closeBtn: Container;
	private _isOpen = false;
	private contentContainer!: Container;
	private ready: Promise<void>;

	constructor(app: Application, opts: PopupOptions) {

		super({
			layout: {
				width: '100%',
				height: '100%',
				justifyContent: 'center',
				alignItems: "center",
				alignContent: "center",
			}
		});

		this.app = app;
		this.eventMode = "static";

		this.backdrop = new Graphics()
			.rect(0, 0, app.screen.width, app.screen.height)
			.fill({ color: 0x000000, alpha: 0.45 });

		this.backdrop.eventMode = "static";
		this.backdrop.on("pointertap", () => {
			if (opts.closeOnBackdrop ?? true) this.close();
		});
		this.addChild(this.backdrop);

		this.ready = this.initializeContentLayout(opts);

		const test=	new Graphics({ layout: true })
				.roundRect(-100 / 2, -200 / 2, 100, 200, 14)
				.fill(0x1f1f23)
				.stroke({ color: 0x3a3a40, width: 2 });
		this.addChild(test);
		
		// this.panel =
		// 	new Graphics({ layout: true })
		// 		.roundRect(-width / 2, -height / 2, width, height, 14)
		// 		.fill(0x1f1f23)
		// 		.stroke({ color: 0x3a3a40, width: 2 });

		// this.panel.eventMode = "static";
		// this.panel.on("pointertap", (e: FederatedPointerEvent) => e.stopPropagation());
		// this.addChild(this.panel);

		// if (opts.title) {

		// 	this.titleText = new Text({
		// 		text: opts.title,
		// 		style: new TextStyle({
		// 			fill: 0xffffff,
		// 			fontSize: 20,
		// 			fontWeight: "600",
		// 		}),
		// 	});
		// 	this.titleText.anchor.set(0.5, 0);
		// 	this.titleText.position.set(0, 1);
		// 	this.panel.addChild(this.titleText);
		// }

		// this.closeBtn = this.makeCloseButton();
		// this.closeBtn.position.set(w / 2 - 12, -h / 2 + 12);
		// this.panel.addChild(this.closeBtn);

		this.alpha = 0;

		this.refreshLayout();
		this.app.renderer.on("resize", () => this.refreshLayout());

		const onKey = (ev: KeyboardEvent) => {
			if (!this._isOpen) return;
			if (ev.key === "Escape") this.close();
		};
		window.addEventListener("keydown", onKey);

		this.on("removed", () => {
			window.removeEventListener("keydown", onKey);
		});

	}

	// public setContent(content: Container) {

	// 	content.eventMode = "none";
	// 	this.panel.addChild(content);
	// }

	public async open() {

		if (this._isOpen) return;

		await this.ready;

		this._isOpen = true;
		if (!this.parent) this.app.stage.addChild(this);
		this.animate(160, (t) => {
			const e = easeOutCubic(t);
			this.alpha = e;
			const s = 0.92 + (1 - 0.92) * e;
			// this.contentContainer.scale.set(s);
		});
	}

	public close() {
		if (!this._isOpen) return;
		this._isOpen = false;
		this.animate(140, (t) => {
			const e = 1 - easeInCubic(t);
			this.alpha = e;
			const s = 0.92 + (1 - 0.92) * e;
			// this.contentContainer.scale.set(s);
		}, () => this.removeFromParent());
	}

	public get isOpen() {
		return this._isOpen;
	}

	private async initializeContentLayout(opts: PopupOptions) {

		// await Assets.load('assets/ui/ui.json');

		// const bg = new LayoutNineSliceSprite({
		// 	texture: Texture.from('button_square_depth_gradient.png'),
		// 	leftWidth: 30, // Width of the left edge
		// 	rightWidth: 30, // Width of the right edge
		// 	topHeight: 30, // Height of the top edge
		// 	bottomHeight: 30, // Height of the bottom edge
		// });

		// this.panel = new LayoutContainer({
		// 	layout: {
		// 		width: 'intrinsic', height: 'intrinsic',
		// 		// padding: 16, gap: 10,
		// 		maxWidth: '80%', maxHeight: '80%',
		// 		flexDirection: 'column',
		// 		alignItems: 'center',
		// 	},
		// 	// background: bg,
		// });

		// this.contentContainer = new Container({
		// 	layout: {
		// 		flexDirection: "column"
		// 	}
		// });

		
		// this.panel.addChild(this.contentContainer);
		// this.addChild(this.panel);

		// if (opts.title) {

		// 	this.titleText = new LayoutText({
		// 		text: opts.title,
		// 		style: new TextStyle({
		// 			fill: 0xffffff,
		// 			fontSize: 20,
		// 			fontWeight: "600",
		// 		}),
		// 		layout: {
		// 			width: 'intrinsic', height: 'intrinsic'
		// 		}
		// 	});
		// 	this.contentContainer.addChild(this.titleText);
		// }
	}

	private refreshLayout() {

		this.backdrop.clear()
			.rect(0, 0, this.app.screen.width, this.app.screen.height)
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
		const ticker = this.app.ticker;
		let elapsed = 0;
		const tick = (ticker: Ticker) => {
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