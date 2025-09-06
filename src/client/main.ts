import '@pixi/layout';
import { TextureStyle } from "pixi.js";
import { AssetManager } from 'src/client/AssetManager';
import { ClientGame } from 'src/client/net/ClientGame';
import { AppSingleton } from 'src/client/ui/app';
import { StartMenu } from 'src/client/ui/StartMenu';

(async () => {

	const app = await AppSingleton.instance.init({
		background: "#1099bb",
		mount: document.getElementById("pixi-container"),
		app: { antialias: true },
		layoutAutoUpdate: true,
	});

	await AssetManager.instance.preload({
		spritesheets: [
			'assets/ui/ui.json',
			'assets/Kenney Future Narrow.ttf',
		],
		fonts: [
			{
				family: 'Kenney Future Narrow',
				url: 'assets/Kenney Future Narrow.ttf',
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

