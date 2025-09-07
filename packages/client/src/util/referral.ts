
export function buildInviteURL(code: string, base?: string): string {

	const url = new URL(base ?? window.location.href);
	url.searchParams.set('join', code.toUpperCase());
	return url.toString();
}

export function extractJoinCode(loc: Location = window.location): string | null {

	const url = new URL(loc.href);
	const code = url.searchParams.get('join') ?? null;
	return code ? code.trim().toUpperCase() : null;
}