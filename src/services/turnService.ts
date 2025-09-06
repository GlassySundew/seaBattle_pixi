import { Game } from '../model/types';

export function advanceTurn(g: Game): Game {
	return { ...g, turnIndex: g.turnIndex === 0 ? 1 : 0 };
}