import '@pixi/layout';

import { TextureStyle } from "pixi.js";
import { AssetManager } from 'src/AssetManager';
import { ClientGame } from 'src/ClientGame';
import { AppSingleton } from 'src/ui/app';

(async () => {

	const app = await AppSingleton.instance.init({
		background: "#1099bb",
		mount: document.getElementById("pixi-container"),
		app: { antialias: true },
		layoutAutoUpdate: true,
	});

	await AssetManager.instance.preload({
		spritesheets: [
			'assets/ui/ui.json'
		],
		fonts: [
			{
				family: 'Lookout 7',
				url: 'assets/Lookout 7.ttf',
			},
		],
	});

	TextureStyle.defaultOptions.scaleMode = 'nearest';

	app.stage.layout = {
		width: app.screen.width,
		height: app.screen.height,
		justifyContent: 'center',
		alignItems: 'center',
	};

	const syncRootLayout = () => {
		app.renderer.layout.update(app.stage);
		app.stage.layout = {
			width: app.renderer.width,
			height: app.renderer.height,
		};
	};
	syncRootLayout();
	app.renderer.on('resize', syncRootLayout);

	new ClientGame();

})();

