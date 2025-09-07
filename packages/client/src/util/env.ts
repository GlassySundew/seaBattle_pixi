export type EnvName = 'dev' | 'staging' | 'prod';

export interface EndpointConfig {
	httpBase: string; // for REST
	wsBase: string;   // for WebSocket
}

export interface AppConfig {
	env: EnvName;
	endpoints: EndpointConfig;
}

const TABLE: Record<EnvName, EndpointConfig> = {
	dev: { httpBase: 'http://localhost:3000', wsBase: 'ws://localhost:8080' },
	staging: { httpBase: 'https://api-staging.example.com', wsBase: 'wss://ws-staging.example.com' },
	prod: { httpBase: 'https://api.example.com', wsBase: 'wss://ws.example.com' },
};

function detectByHostname(host: string): EnvName {
	if (/localhost|127\.0\.0\.1|\.local$/.test(host)) return 'dev';
	if (/staging\./.test(host)) return 'staging';
	return 'prod';
}

function readOverride(): Partial<AppConfig> | undefined {
	// Priority: ?env= → localStorage → none
	const url = new URL(window.location.href);
	const envFromQuery = url.searchParams.get('env') as EnvName | null;
	const envFromStorage = (localStorage.getItem('app.env') as EnvName | null);

	const chosen = envFromQuery ?? envFromStorage ?? undefined;
	if (!chosen) return;

	// Also allow direct endpoint overrides (useful for QA)
	const httpOverride = url.searchParams.get('httpBase') ?? localStorage.getItem('app.httpBase') ?? undefined;
	const wsOverride = url.searchParams.get('wsBase') ?? localStorage.getItem('app.wsBase') ?? undefined;

	return {
		env: chosen,
		endpoints: {
			httpBase: httpOverride ?? TABLE[chosen].httpBase,
			wsBase: wsOverride ?? TABLE[chosen].wsBase,
		}
	};
}

/** Single source of truth for endpoints (runtime, no rebuild) */
export function getConfig(): AppConfig {
	const override = readOverride();
	if (override) return {
		env: override.env!,
		endpoints: override.endpoints!,
	};

	const env = detectByHostname(window.location.hostname);
	return { env, endpoints: TABLE[env] };
}