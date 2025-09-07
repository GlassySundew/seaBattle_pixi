import { LayoutContainer, LayoutText } from "@pixi/layout/components";
import { LobbyState } from "src/ClientGame";
import { Fonts } from "src/Const";
import { StatefulButton } from "src/ui/elements/StatefulButton";
import { Popup, PopupOptions } from "src/ui/Popup";
import { buildInviteURL } from "src/util/referral";

export class AwaitingOpponent extends Popup {

	readonly lobby: LobbyState;

	constructor(lobby: LobbyState, opts: PopupOptions) {

		super(opts);

		this.lobby = lobby;
	}

	override async initializeContentLayout(opts: PopupOptions) {

		const promise = await super.initializeContentLayout(opts);

		const text = new LayoutText({
			text: "waiting for an opponent to join...",
			layout: {
				height: "intrinsic",
				width: "intrinsic",
				objectFit: "none"
			},
			style: {
				...Fonts.FONT_DEFAULT
			}
		});
		this.contentContainer.addChild(text);

		const lobbyCodeLayout = new LayoutContainer({
			layout: {
				gap: 10,
				justifyContent: "center"
			}
		});
		this.contentContainer.addChild(lobbyCodeLayout);
		const codeHint = new LayoutText({
			text: "lobby code: ",
			layout: {
				height: "intrinsic",
				width: "intrinsic",
				objectFit: "none"
			},
			style: {
				...Fonts.FONT_DEFAULT
			}
		});
		lobbyCodeLayout.addChild(codeHint);

		const codeText = new LayoutText({
			text: this.lobby.code,
			layout: {
				height: "intrinsic",
				width: "intrinsic",
				objectFit: "none"
			},
			style: {
				...Fonts.FONT_DEFAULT,

			}
		});
		lobbyCodeLayout.addChild(codeText);

		const button = new StatefulButton({
			margin: [10, 15, 10, 20],
			textures: {
				up: 'button_rectangle_depth_gloss.png',
				down: 'button_rectangle_depth_gloss_down.png',
			},
			label: "copy link",
			labelStyle: {
				...Fonts.FONT_DEFAULT,
				stroke: {
					color: 0x000000,
					width: 3,
				},
			},
			downOffset: 3,
		});
		this.contentContainer.addChild(button);

		button.on("pressed", () => {
			
			navigator.clipboard.writeText(buildInviteURL(this.lobby.code));
			button.setLabel("copied!");
		});

		return promise;
	}
}