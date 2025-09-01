import { Application } from "pixi.js";
import { Popup } from "./ui/Popup";

import '@pixi/layout';
import '@pixi/layout/react';

(async () => {
	const app = new Application();

	await app.init({
		background: "#1099bb",
		resizeTo: window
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
		app.stage.layout = {
			width: app.renderer.width,
			height: app.renderer.height,
		};
	};
	syncRootLayout();
	app.renderer.on('resize', syncRootLayout);

	const popup = new Popup(app, { width: 420, height: 260, title: "Hello!" });
	popup.open();

})();

