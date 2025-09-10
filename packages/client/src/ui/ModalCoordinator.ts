import type { Closeable } from "src/ui/Closeable";
import { closeAsync } from "src/ui/popupUtils";

export class ModalController {
	private current?: Closeable;

	private desired?: () => Closeable;
	private running = false;

	switchTo(factory: () => Closeable) {
		this.desired = factory;
		if (!this.running) void this.run();
	}

	getCurrent() { return this.current; }

	private async run() {
		this.running = true;
		try {
			while (this.desired) {
				const targetFactory = this.desired;
				this.desired = undefined;

				if (this.current) {
					await closeAsync(this.current);
					this.current = undefined;
				}

				if (this.desired) continue;

				const next = targetFactory();
				this.current = next;
			}
		} finally {
			this.running = false;
		}
	}
}