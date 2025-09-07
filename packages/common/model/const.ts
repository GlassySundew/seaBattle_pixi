import { Rules } from "@common/model/types";

export const DEFAULT_GAME_RULES: Rules = {
	allowAdjacent: false,
	board: { height: 10, width: 10 },
	fleet: [
		{ type: 'Battleship', amount: 4, length: 1 },
		{ type: 'Destroyer', amount: 3, length: 2 },
		{ type: 'Cruiser', amount: 2, length: 3 },
		{ type: 'Carrier', amount: 1, length: 4 },
	],
}