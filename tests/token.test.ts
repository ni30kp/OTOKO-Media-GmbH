import { describe, it, expect } from "vitest";
import { isValidCreateTokenRequest, addMinutesIso, isExpired, Token } from "@/types/token";

describe("types/token", () => {
  it("validates correct CreateTokenRequest", () => {
    const body = { userId: "u1", scopes: ["read"], expiresInMinutes: 10 };
    expect(isValidCreateTokenRequest(body)).toBe(true);
  });

  it("rejects invalid requests", () => {
    expect(isValidCreateTokenRequest(null as any)).toBe(false);
    expect(isValidCreateTokenRequest({} as any)).toBe(false);
    expect(isValidCreateTokenRequest({ userId: "", scopes: ["read"], expiresInMinutes: 1 })).toBe(false);
    expect(isValidCreateTokenRequest({ userId: "u", scopes: [], expiresInMinutes: 1 })).toBe(false);
    expect(isValidCreateTokenRequest({ userId: "u", scopes: [1 as any], expiresInMinutes: 1 })).toBe(false);
    expect(isValidCreateTokenRequest({ userId: "u", scopes: ["read"], expiresInMinutes: 0 })).toBe(false);
  });

  it("adds minutes and detects expiry", () => {
    const created = new Date("2025-01-01T10:00:00.000Z");
    const expiresAt = addMinutesIso(created, 60);
    expect(expiresAt).toBe("2025-01-01T11:00:00.000Z");
    const token: Token = {
      id: "t1",
      userId: "u1",
      scopes: ["read"],
      createdAt: created.toISOString(),
      expiresAt,
      token: "abc",
    };
    expect(isExpired(token, new Date("2025-01-01T10:30:00.000Z"))).toBe(false);
    expect(isExpired(token, new Date("2025-01-01T11:00:00.000Z"))).toBe(true);
  });
});
