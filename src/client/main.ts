import '@pixi/layout';
import { Application, TextureStyle } from "pixi.js";
import { Popup } from "./ui/elements/Popup";
import { StartMenu } from "./ui/elements/StartMenu";
import { AppSingleton } from './ui/app';
import { AssetManager } from './AssetManager';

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

	const popup = new StartMenu(
		{
			width: 420,
			height: 260,
			title: "Welcome to sea battle!",
			isCloseable: false
		});
	popup.open();

})();

