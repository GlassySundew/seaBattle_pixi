import { LayoutOptions } from "@pixi/layout";
import { ContainerOptions } from "pixi.js";

export class SeaBattleParams {

	/**
	 * ширина палубы на спрайте
	 */
	public static readonly SHIP_BASE_WIDTH = 27;

	public static readonly BG_COLOR = 0xf7f5d8;
	public static readonly PRIMARY_COLOR = 0xf2d5aa;

	public static readonly TILE_SIZE = 48;
	public static readonly STUB_CIRCLE_SIZE = 8;
	public static readonly LINE_SIZE = 4;
}

export const DEFAULT_LAYOUT_TEXT_PROPS: Partial<LayoutOptions> = {
	objectFit: 'none',
	width: 'intrinsic',
	height: 'intrinsic',
}

export class Fonts {

	public static readonly FONT_DEFAULT = {

		fontFamily: 'Lookout 7',
		fontSize: 48,
		padding: 10,
		fill: 0xffffff,
		stroke: {
			color: 0x000000,
			width: 4,
		},
	};
}
