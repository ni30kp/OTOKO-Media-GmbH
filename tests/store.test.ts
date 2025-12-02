import { describe, it, expect } from "vitest";
import { store, resetStore } from "@/lib/store";

describe("lib/store", () => {
  it("creates and lists active tokens", () => {
    resetStore();
    const t = store.createToken("u1", ["read", "write"], 1);
    expect(t.userId).toBe("u1");
    expect(Array.isArray(t.scopes)).toBe(true);
    expect(typeof t.createdAt).toBe("string");
    expect(typeof t.expiresAt).toBe("string");
    expect(typeof t.token).toBe("string");

    const list = store.listActiveTokensByUser("u1");
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(t.id);
  });

  it("filters out expired tokens when querying at future time", () => {
    resetStore();
    store.createToken("u2", ["read"], 1);
    const listFuture = (store as any).listActiveTokensByUser("u2", new Date(Date.now() + 2 * 60_000));
    expect(listFuture.length).toBe(0);
  });

  it("cleanup removes expired tokens from memory", () => {
    resetStore();
    const now = new Date();
    store.createToken("u3", ["read"], 1);
    (store as any).cleanup(new Date(now.getTime() + 2 * 60_000));
    const list = (store as any).listActiveTokensByUser("u3", new Date(now.getTime() + 2 * 60_000));
    expect(list.length).toBe(0);
  });
});
