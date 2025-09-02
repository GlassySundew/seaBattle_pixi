import '@pixi/layout';
import { Application, TextureStyle } from "pixi.js";
import { Popup } from "./ui/Popup";
import { StartMenu } from "./ui/StartMenu";

(async () => {
	const app = new Application();

	TextureStyle.defaultOptions.scaleMode = 'nearest';

	await app.init({
		background: "#1099bb",
		resizeTo: window,
		layout: {
			layout: {
				autoUpdate: true,
				enableDebug: true,
				debugModificationCount: 0,
				throttle: 0
			}
		}
	});
	await app.renderer.layout.init();
	document.getElementById("pixi-container")!.appendChild(app.canvas);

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
		app,
		{
			width: 420,
			height: 260,
			title: "Welcome to sea battle!",
			closeOnBackdrop: false
		});
	popup.open();

})();

