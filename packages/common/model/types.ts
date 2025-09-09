import { GameId, PlayerId } from './ids';

export type Seat = 0 | 1;

export type Coord = { x: number; y: number };

export type Orientation = 'H' | 'V';

export type CellShot = 'Unknown' | 'Miss' | 'Hit';

export type Phase = 'Lobby' | 'Placing' | 'InProgress' | 'Finished';

export type ShipType = 'Carrier' | 'Battleship' | 'Cruiser' | 'Destroyer';

export interface ShipSpec { type: ShipType; length: number; amount: number }

export interface ShipPlacement {

	type: ShipType;
	start: Coord;
	orientation: Orientation;
	cells: Coord[];
}

export interface Board {

	shots: CellShot[];
}

export interface PlayerState {

	id: PlayerId;
	placed: ShipPlacement[];
	placedByShipLength: { [key: number]: number };
}

export type Size = {

	width: number; height: number
}

export interface Rules {

	board: Size;
	fleet: ShipSpec[];
	allowAdjacent: boolean;
}

export class Game {

	constructor(
		public readonly id: GameId,
		public readonly rules: Rules,
		public readonly players: [PlayerState | null, PlayerState | null],
		public readonly boards: [Board, Board],
		public turnIndex: 0 | 1,
		public phase: Phase,
		public winner?: PlayerId | null,
	) { }
}
