import { Input } from "@pixi/ui";
import {
	Texture
} from "pixi.js";
import { Popup, PopupOptions } from "./Popup";
import { StatefulButton } from "./elements/StatefulButton";

import "@pixi/layout";
import { LayoutContainer } from "@pixi/layout/components";
import { Fonts } from "../Const";

export class StartMenu extends Popup {

	override async initializeContentLayout(opts: PopupOptions) {

		const promise = await super.initializeContentLayout(opts);

		this.contentContainer.addChild(this.createNewGameContainer());
		this.contentContainer.addChild(this.createConnectContainer());

		return promise;
	}

	createNewGameContainer() {

		const button = new StatefulButton({
			margin: [10, 15, 10, 20],
			textures: {
				up: 'button_rectangle_depth_gloss.png',
				down: 'button_rectangle_depth_gloss_down.png',
			},
			label: "start new game",
			labelStyle: {
				stroke: {
					color: 0x000000,
					width: 3,
				},
				fontFamily: Fonts.FONT_DEFAULT_FAMILY
			},
			downOffset: 3,
		});

		return button;
	}

	createInputContainer() {

		const inputContainer = new LayoutContainer({
			layout: {
				width: "intrinsic",
				height: "intrinsic",
			}
		});
		const bg = Texture.from('check_square_grey_square.png');
		const input = new Input({
			bg: "check_square_grey_square.png",
			nineSliceSprite: [
				bg.defaultBorders?.left ?? 0,
				bg.defaultBorders?.top ?? 0,
				bg.defaultBorders?.right ?? 0,
				bg.defaultBorders?.bottom ?? 0
			],
			padding: 3, // value needed by font
			textStyle: {
				fontFamily: Fonts.FONT_DEFAULT_FAMILY,
				letterSpacing: -6, // value needed by font
				fontWeight: 'lighter',
				fill: 0x000000,
				stroke: {
					color: "#000000",
					width: 0.01
				}
			},
			align: "center",
			placeholder: "code",
			maxLength: 5
		});
		input.width = 120;
		input.height = 60;
		inputContainer.addChild(input);

		return inputContainer;
	}

	createConnectContainer() {

		const connectContainer = new LayoutContainer({
			layout: {
				width: "auto",
				height: "auto",
				flexDirection: 'row',
				alignItems: 'stretch',
				gap: 10,
			}
		});
		const inputContainer = this.createInputContainer();
		connectContainer.addChild(inputContainer);

		const buttonContainer = new LayoutContainer({
			layout: {
				width: "auto",
				height: "auto",
				flexGrow: 1,
				flexBasis: 0,
			}
		});
		const button = new StatefulButton({
			margin: [10, 15, 10, 20],
			textures: {
				up: 'button_rectangle_depth_gloss.png',
				down: 'button_rectangle_depth_gloss_down.png',
			},
			label: "join game",
			labelStyle: {
				stroke: {
					color: 0x000000,
					width: 3,
				},
				fontFamily: Fonts.FONT_DEFAULT_FAMILY
			},
			downOffset: 3,
			layoutExtra: {
				width: '100%',
				height: '100%',
			}
		});
		buttonContainer.addChild(button);
		connectContainer.addChild(buttonContainer);

		return connectContainer;
	}
}