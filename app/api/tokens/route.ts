import { isValidCreateTokenRequest, Token } from "@/types/token";
import { store } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!isValidCreateTokenRequest(body)) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
  const { userId, scopes, expiresInMinutes } = body;
  if (!Array.isArray(scopes) || scopes.length === 0 || !scopes.every((s) => typeof s === "string" && s.trim().length > 0)) {
    return Response.json({ error: "Invalid scopes" }, { status: 400 });
  }
  store.cleanup();
  const token: Token = store.createToken(userId, scopes, expiresInMinutes);
  return Response.json(token, { status: 201 });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId") ?? "";
  if (!userId.trim()) {
    return Response.json({ error: "Missing userId" }, { status: 400 });
  }
  store.cleanup();
  const tokens = store.listActiveTokensByUser(userId);
  return Response.json(tokens, { status: 200 });
}
