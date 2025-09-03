import { Application } from "pixi.js";

type InitOptions = {

	background?: string,
	mount?: HTMLElement | null;
	app?: Parameters<Application['init']>[0];
	layoutAutoUpdate?: boolean;
};

export class AppSingleton {

	private static _instance: AppSingleton;

	static get instance() {

		if (!this._instance) this._instance = new AppSingleton();

		return this._instance;
	}

	public app?: Application;

	private _ready?: Promise<Application>;
	private mountedTo?: HTMLElement | null;
	private onResize?: () => void;

	private constructor() { }

	init(opts: InitOptions = {}): Promise<Application> {

		if (this._ready)
			return this._ready;

		const { mount = document.body, layoutAutoUpdate = true, app: appInitOpts } = opts;

		this._ready = (async () => {

			const app = new Application();
			await app.init({
				resizeTo: window,
				background: opts.background ?? '#1a1a1a',
				layout: {
					layout: {
						debugModificationCount: 0,
						enableDebug: false,
						throttle: 0,
						autoUpdate: layoutAutoUpdate
					}
				},
				...appInitOpts,
			});
			this.app = app;

			this.mountedTo = mount;
			mount?.appendChild(app.canvas);

			const syncRoot = () => {
				app.stage.layout = { width: app.renderer.width, height: app.renderer.height };
			};
			syncRoot();
			app.renderer.on('resize', syncRoot);
			this.onResize = syncRoot;

			return app;
		})();

		return this._ready;
	}

	get(): Application {
		if (!this.app) throw new Error('AppSingleton not initialized. Call AppSingleton.instance.init() first.');
		return this.app;
	}

	async ready(): Promise<Application> {
		if (this.app) return this.app;
		if (!this._ready) throw new Error('AppSingleton not initialized. Call init() first.');
		return this._ready;
	}

}