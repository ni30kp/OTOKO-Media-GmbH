import { addMinutesIso, isExpired, Token } from "@/types/token";
import crypto from "crypto";

export interface TokenStore {
  createToken(userId: string, scopes: string[], expiresInMinutes: number): Token;
  listActiveTokensByUser(userId: string, at?: Date): Token[];
  cleanup(now?: Date): void;
}

class InMemoryTokenStore implements TokenStore {
  private tokens: Map<string, Token> = new Map();

  createToken(userId: string, scopes: string[], expiresInMinutes: number): Token {
    this.cleanup();
    const id = `token_${crypto.randomUUID()}`;
    const tokenValue = crypto.randomBytes(24).toString("hex");
    const created = new Date();
    const createdAt = created.toISOString();
    const expiresAt = addMinutesIso(created, expiresInMinutes);
    const token: Token = { id, userId, scopes, createdAt, expiresAt, token: tokenValue };
    this.tokens.set(id, token);
    return token;
  }

  listActiveTokensByUser(userId: string, at: Date = new Date()): Token[] {
    this.cleanup(at);
    const items = Array.from(this.tokens.values()).filter((t) => t.userId === userId && !isExpired(t, at));
    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  cleanup(now: Date = new Date()): void {
    for (const [id, t] of this.tokens.entries()) {
      if (isExpired(t, now)) {
        this.tokens.delete(id);
      }
    }
  }
}

let storeInstance: TokenStore = new InMemoryTokenStore();
export const store: TokenStore = storeInstance;
export function resetStore(): void {
  storeInstance = new InMemoryTokenStore();
  // re-export reference for modules that already imported
  (exports as any).store = storeInstance;
}
