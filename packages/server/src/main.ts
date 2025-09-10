'use strict';

import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';
import { ServerMsg, ClientMsg } from '@common/messages/handshake';
import { Game, Seat } from '@common/model/types';
import { GameId, PlayerId } from '@common/model/ids';
import { DEFAULT_GAME_RULES } from '@common/model/const';
import { applyCommand, areAllShipsPlaced } from '@common/model/game';
import { CommandType } from '@common/messages/commands';
import { DomainEvent } from '@common/messages/events';
import { Err, Ok, Result } from '@common/util/result';
import { DomainError } from '@common/model/errors';

type Player = { ws: WebSocket; id: string };

type Lobby = {
	id: string;
	code: string;
	game?: Game;
	players: (Player | null)[];
};

const lobbiesById = new Map<string, Lobby>();
const lobbiesByCode = new Map<string, Lobby>();

function generateCode(): string {

	const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	let out = '';
	for (let i = 0; i < 5; i++)
		out += alphabet[Math.floor(Math.random() * alphabet.length)];
	return out;
}

function send(ws: WebSocket, msg: ServerMsg) {

	ws.send(JSON.stringify(msg));
}

function createLobby(clientWs: WebSocket): Lobby {

	const lobby: Lobby = {
		id: randomUUID(),
		code: (() => {
			let code;
			do
				code = generateCode();
			while (lobbiesByCode.has(code));

			return code;
		})(),
		game: new Game(
			randomUUID() as GameId,
			DEFAULT_GAME_RULES,
			[null, null],
			[{ shots: [] }, { shots: [] }],
			0,
			'Lobby',
			null
		),
		players: [null, null],
	};
	lobbiesById.set(lobby.id, lobby);
	lobbiesByCode.set(lobby.code, lobby);

	return lobby;
}

function checkDomainResult(
	ws: WebSocket,
	result: Result<{ events: DomainEvent[] }, DomainError>
): DomainEvent[] {

	if (result.ok) {

		return result.value.events;
	}
	if (!result.ok) {

		send(ws, { t: 'Error', reason: (result as any).error });
		return null;
	}
}

function occupySeat(lobby: Lobby, seat: Seat, ws: WebSocket): DomainEvent[] {

	const player: Player = { ws, id: randomUUID() };
	lobby.players[seat] = player;
	(ws as any).__lobbyId = lobby.id;
	(ws as any).__playerId = player.id;

	const result = applyCommand(
		lobby.game,
		{
			type: CommandType.JoinGame,
			playerId: player.id as PlayerId,
		}
	);

	return checkDomainResult(ws, result);
}

function startGame(lobby: Lobby) {

	const msg: ServerMsg = { t: 'PlacementStarted', game: lobby.game };

	send(lobby.players[0].ws, msg);
	send(lobby.players[1].ws, msg);
}

function firstFreeSeat(lobby: Lobby): Seat | null {

	if (!lobby.players[0])
		return 0;
	if (!lobby.players[1])
		return 1;

	return null;
}

const wss = new WebSocketServer({ port: 23456 }, () => {

	console.log(`WS server listening on ws://localhost:23456`);
});

function destroyLobby(lobby: Lobby) {

	lobbiesById.delete(lobby.id);
	lobbiesByCode.delete(lobby.code);
}


wss.on('connection', (ws: any) => {

	ws.on('message', (raw: any) => {

		function respondWithError() {

			return send(ws, { t: 'Error', reason: 'Invalid JSON' });
		}

		let msg: ClientMsg;

		try {
			msg = JSON.parse(String(raw));
		} catch {
			return respondWithError();
		}

		if (msg.t == 'CreateLobby') {

			const lobby = createLobby(ws);
			occupySeat(lobby, 0, ws);
			send(
				ws,
				{
					t: 'JoinedToLobby',
					lobbyId: lobby.id,
					code: lobby.code,
					seat: 0
				}
			);

			return;
		}

		if (msg.t == 'JoinLobbyByCode') {

			if (!msg.code)
				return respondWithError();

			const code = msg.code.trim().toUpperCase();
			const lobby = lobbiesByCode.get(code);

			if (!lobby)
				return send(ws, { t: 'LobbyNotFound', code });

			const seat = firstFreeSeat(lobby);
			if (seat === null)
				return send(ws, { t: 'LobbyFull', code });

			send(
				ws,
				{
					t: 'JoinedToLobby',
					lobbyId: lobby.id,
					code: lobby.code,
					seat: seat
				}
			);

			const events = occupySeat(lobby, seat, ws);

			if (events && events.some(ele => ele.type == 'StartPlacingPhase'))
				startGame(lobby);

			return;
		}

		if (msg.t == "PlaceShips") {

			const lobby = lobbiesById.get(msg.lobbyId);

			if (!lobby)
				return send(ws, { t: 'LobbyNotFound', code: '' });

			for (let ship of msg.list) {

				const cmdResult = applyCommand(
					lobby.game,
					{
						type: CommandType.PlaceShip,
						shipLength: ship.length,
						orientation: ship.orientation,
						playerId: ws.__playerId,
						start: ship.start
					});

				if (!checkDomainResult(ws, cmdResult))
					return;
			}


			if (areAllShipsPlaced(lobby.game)) {

				const cmdResult = applyCommand(lobby.game, { type: CommandType.StartGame });
				if (cmdResult.ok) {

					for (let [i, player] of lobby.players.entries()) {

						send(player.ws, { t: 'SetTurn', yourTurn: i == lobby.game.turnIndex });
					}
				} else {

					console.log("failed to start game after placements,: " + JSON.stringify(cmdResult));
				}
			}

			return;
		}

		if (msg.t == "Fire") {

			const lobby = lobbiesById.get(msg.lobbyId);

			if (!lobby)
				return send(ws, { t: 'LobbyNotFound', code: '' });

			const cmdResult = checkDomainResult(ws, applyCommand(
				lobby.game,
				{
					type: CommandType.Fire,
					at: msg.coord,
					playerId: ws.__playerId
				}
			));
			if (!cmdResult)
				return;

			const shotResolve = cmdResult.filter(event => event.type == 'ShotResolved')[0];
			for (let player of lobby.players)
				send(player.ws, { t: 'ShotResult', value: shotResolve.result, coord: msg.coord });

			const turnAdvance = cmdResult.filter(event => event.type == 'TurnAdvanced')[0];
			if (turnAdvance)
				for (let [seat, player] of lobby.players.entries())
					send(player.ws, { t: "SetTurn", yourTurn: turnAdvance.toSeat == seat });

			const gameEnd = cmdResult.filter(event => event.type == 'GameFinished')[0];
			if (gameEnd) {
				for (let player of lobby.players) {
					send(player.ws, { t: "GameEnd", youWon: player.id == gameEnd.winner });
					player.ws.close();
				}
				destroyLobby(lobby);
			}
			return;
		}

		send(
			ws,
			{
				t: 'Error',
				reason: `Unsupported message: ` + (msg as any).t
			});
	});

	ws.on('close', () => {

		const lobbyId: string | undefined = (ws as any).__lobbyId;
		if (!lobbyId) return;

		const lobby = lobbiesById.get(lobbyId);
		if (!lobby) return;

		for (let i: Seat = 0 as Seat; i < 2; i = ((i + 1) as Seat)) {
			if (lobby.players[i]?.ws === ws) {
				lobby.players[i] = null;
			}
		}

		applyCommand(
			lobby.game,
			{ type: CommandType.PlayerLeft, playerId: ws.__playerId }
		);

		if (!lobby.players[0] && !lobby.players[1]) {
			destroyLobby(lobby);
		}
	});
});