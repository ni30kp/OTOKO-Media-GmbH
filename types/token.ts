export type Scope = string;

export interface CreateTokenRequest {
  userId: string;
  scopes: Scope[];
  expiresInMinutes: number;
}

export interface Token {
  id: string;
  userId: string;
  scopes: Scope[];
  createdAt: string;
  expiresAt: string;
  token: string;
}

export interface ListTokensQuery {
  userId: string;
}

export interface ErrorResponse {
  error: string;
}

export function isValidCreateTokenRequest(body: unknown): body is CreateTokenRequest {
  if (typeof body !== "object" || body === null) return false;
  const b = body as Record<string, unknown>;
  const userIdOk = typeof b.userId === "string" && b.userId.trim().length > 0;
  const scopesArr = Array.isArray(b.scopes) && b.scopes.length > 0 && b.scopes.every((s) => typeof s === "string" && s.trim().length > 0);
  const expiresOk = Number.isInteger(b.expiresInMinutes as number) && (b.expiresInMinutes as number) > 0;
  return userIdOk && scopesArr && expiresOk;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function addMinutesIso(from: Date, minutes: number): string {
  const d = new Date(from.getTime() + minutes * 60_000);
  return d.toISOString();
}

export function isExpired(token: Token, at: Date = new Date()): boolean {
  return new Date(token.expiresAt).getTime() <= at.getTime();
}
