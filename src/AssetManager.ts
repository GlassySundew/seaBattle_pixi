import { Assets, Spritesheet, Texture } from 'pixi.js';

type FontDef = {

	family: string;
	url: string;
	descriptors?: FontFaceDescriptors;
};

type AssetManagerConfig = {

	spritesheets?: string[];
	fonts?: FontDef[];
};

export class AssetManager {

	private static _instance: AssetManager | null = null;

	static get instance(): AssetManager {
		if (!this._instance) this._instance = new AssetManager();
		return this._instance;
	}

	private _isLoaded = false;
	private loadPromise: Promise<void> | null = null;

	private spritesheets: Map<string, Spritesheet> = new Map();

	preload(config: AssetManagerConfig): Promise<void> {

		if (this.loadPromise) return this.loadPromise;

		this.loadPromise = (async () => {

			const sheetPaths = config.spritesheets ?? [];
			const fontDefs = config.fonts ?? [];

			const sheetLoads = sheetPaths.map(async (path) => {

				const sheet = await Assets.load<Spritesheet>(path);
				this.spritesheets.set(path, sheet);
			});

			const fontLoads = fontDefs.map(async (f) => {

				const fontFace = new FontFace(f.family, `url("${f.url}")`, f.descriptors);
				const loaded = await fontFace.load();
				document.fonts.add(loaded);
				await document.fonts.ready;
			});

			await Promise.all([...sheetLoads, ...fontLoads]);
			this._isLoaded = true;
		})();

		return this.loadPromise;
	}

	get isLoaded(): boolean {

		return this._isLoaded;
	}

	getTexture(name: string): Texture {

		return Texture.from(name);
	}

	getSpritesheet(jsonPath: string): Spritesheet | undefined {

		return this.spritesheets.get(jsonPath);
	}
}