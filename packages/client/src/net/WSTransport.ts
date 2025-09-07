import { ServerMsg, ClientMsg } from "@common/messages/handshake";

export class WSTransport {

	private ws?: WebSocket;
	private listeners = new Set<(m: ServerMsg) => void>();

	constructor(private url: string) { }

	connect(): Promise<void> {

		return new Promise((resolve, reject) => {

			const ws = new WebSocket(this.url);

			this.ws = ws;

			ws.addEventListener('open', () => resolve());
			ws.addEventListener('error', (e) => reject(e));
			ws.addEventListener('message', (ev) => {

				console.log("got message from server: " + JSON.stringify(ev.data));

				try {
					const m = JSON.parse(ev.data as string) as ServerMsg;
					for (const l of this.listeners)
						l(m);
				} catch {
				}
			});

			ws.addEventListener('close', () => {
			});
		});
	}

	onMessage(fn: (m: ServerMsg) => void) {

		this.listeners.add(fn);

		return () => this.listeners.delete(fn);
	}

	send(msg: ClientMsg) {

		if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
			throw new Error('WebSocket not connected');
		}

		this.ws.send(JSON.stringify(msg));
	}
}