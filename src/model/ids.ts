
type Brand<T, B extends string> = T & { __brand: B };

export type GameId = Brand<string, 'GameId'>;
export type PlayerId = Brand<string, 'PlayerId'>;
export const asGameId = (s: string) => s as GameId;
export const asPlayerId = (s: string) => s as PlayerId;