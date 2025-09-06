import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';
import { ServerMsg, ClientMsg } from '@common/messages/handshake';

type Seat = 0 | 1;
type Player = { ws: WebSocket; id: string };
type Lobby = {
	id: string;
	code: string;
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

function createLobby(hostWs: WebSocket): Lobby {

	const lobby: Lobby = {
		id: randomUUID(),
		code: (() => {
			let code;
			do
				code = generateCode();
			while (lobbiesByCode.has(code));

			return code;
		})(),
		players: [null, null],
	};
	lobbiesById.set(lobby.id, lobby);
	lobbiesByCode.set(lobby.code, lobby);
	return lobby;
}

function occupySeat(lobby: Lobby, seat: Seat, ws: WebSocket): Player {

	const p: Player = { ws, id: randomUUID() };
	lobby.players[seat] = p;
	(ws as any).__lobbyId = lobby.id;
	(ws as any).__playerId = p.id;
	return p;
}

function firstFreeSeat(lobby: Lobby): Seat | null {

	if (!lobby.players[0]) return 0;
	if (!lobby.players[1]) return 1;
	return null;
}

const wss = new WebSocketServer({ port: 23456 }, () => {

	console.log(`WS server listening on ws://localhost:23456`);
});

wss.on('connection', (ws: any) => {

	ws.on('message', (raw: any) => {

		let msg: ClientMsg;

		try {
			msg = JSON.parse(String(raw));
		} catch {
			return send(ws, { t: 'Error', reason: 'Invalid JSON' });
		}

		if (msg.t === 'CreateLobby') {

			const lobby = createLobby(ws);
			occupySeat(lobby, 0, ws);
			send(
				ws,
				{
					t: 'LobbyCreated',
					lobbyId: lobby.id,
					code: lobby.code,
					status: 'WaitingForOpponent'
				}
			);
			return;
		}

		if (msg.t === 'JoinLobbyByCode') {

			const code = msg.code.trim().toUpperCase();
			const lobby = lobbiesByCode.get(code);

			if (!lobby) return send(ws, { t: 'LobbyNotFound', code });

			const seat = firstFreeSeat(lobby);
			if (seat === null) return send(ws, { t: 'LobbyFull', code });

			occupySeat(lobby, seat, ws);
			send(ws, { t: 'LobbyJoined', lobbyId: lobby.id, seat });

			const host = lobby.players[0];
			if (host && host.ws !== ws) {
				send(host.ws, { t: 'LobbyJoined', lobbyId: lobby.id, seat: 0 });
			}
			return;
		}

		send(ws, { t: 'Error', reason: 'Unsupported message for handshake phase' });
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

		if (!lobby.players[0] && !lobby.players[1]) {
			lobbiesById.delete(lobby.id);
			lobbiesByCode.delete(lobby.code);
		}
	});
});