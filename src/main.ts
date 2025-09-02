import '@pixi/layout';
import { Application, TextureStyle } from "pixi.js";
import { Popup } from "./ui/Popup";
import { StartMenu } from "./ui/StartMenu";
import { AppSingleton } from './app';

(async () => {

	const app = await AppSingleton.instance.init({
		background: "#1099bb",
		mount: document.getElementById("pixi-container"),
		app: { antialias: true },
		layoutAutoUpdate: true,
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
			closeOnBackdrop: false
		});
	popup.open();

})();

