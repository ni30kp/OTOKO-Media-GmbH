import { describe, it, expect, beforeEach } from "vitest";
import { POST, GET } from "@/app/api/tokens/route";
import { resetStore } from "@/lib/store";

describe("app/api/tokens/route", () => {
  beforeEach(() => {
    resetStore();
  });

  it("POST rejects invalid body", async () => {
    const req = new Request("http://localhost/api/tokens", { method: "POST", body: "not-json" });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBeDefined();
  });

  it("POST creates token and GET lists it", async () => {
    const body = { userId: "u1", scopes: ["read", "write"], expiresInMinutes: 5 };
    const reqPost = new Request("http://localhost/api/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const resPost = await POST(reqPost);
    expect(resPost.status).toBe(201);
    const created = await resPost.json();
    expect(created.userId).toBe("u1");
    expect(Array.isArray(created.scopes)).toBe(true);

    const reqGet = new Request("http://localhost/api/tokens?userId=u1");
    const resGet = await GET(reqGet);
    expect(resGet.status).toBe(200);
    const list = await resGet.json();
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(created.id);
  });

  it("GET requires userId", async () => {
    const req = new Request("http://localhost/api/tokens");
    const res = await GET(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBeDefined();
  });
  it("POST rejects non-string scopes items", async () => {
    const body = { userId: "u1", scopes: ["read", 123 as any], expiresInMinutes: 5 };
    const reqPost = new Request("http://localhost/api/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const resPost = await POST(reqPost);
    expect(resPost.status).toBe(400);
    const data = await resPost.json();
    expect(data.error).toBeDefined();
  });
});
