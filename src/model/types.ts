import { GameId, PlayerId } from './ids';

export type Coord = { x: number; y: number };
export type Orientation = 'H' | 'V';
export type CellShot = 'Unknown' | 'Miss' | 'Hit';
export type Phase = 'Lobby' | 'Placing' | 'InProgress' | 'Finished';

export type ShipType = 'Carrier' | 'Battleship' | 'Cruiser' | 'Submarine' | 'Destroyer';

export interface ShipSpec { type: ShipType; length: number; }

export interface ShipPlacement {

	type: ShipType;
	start: Coord;
	orientation: Orientation;
	cells: Coord[];
}

export interface Board {

	width: number;
	height: number;
	shots: CellShot[];
}

export interface PlayerState {

	id: PlayerId;
	placed: ShipPlacement[];
	ready: boolean;
}

export interface Rules {

	board: { width: number; height: number };
	fleet: ShipSpec[];
	allowAdjacent: boolean;
	salvo: boolean;
}

export class Game {

	constructor(
		public readonly id: GameId,
		public readonly rules: Rules,
		public readonly players: [PlayerState | null, PlayerState | null],
		public readonly version: number,
		public turnIndex: 0 | 1,
		public phase: Phase,
		public winner?: PlayerId,
	) { }
}
