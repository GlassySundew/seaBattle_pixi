import type { Closeable } from "src/ui/Closeable";

export function closeAsync(p: Closeable): Promise<void> {
	return new Promise<void>((resolve) => {
		try {
			p.close(() => resolve());
		} catch {
			resolve();
		}
	});
}