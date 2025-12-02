"use client";
import React, { useState } from "react";

interface FormState {
  userId: string;
  scopes: string; // comma separated
  expiresInMinutes: number;
}

interface TokenItem {
  id: string;
  userId: string;
  scopes: string[];
  createdAt: string;
  expiresAt: string;
  token: string;
}

export default function HomePage() {
  const [form, setForm] = useState<FormState>({ userId: "", scopes: "read,write", expiresInMinutes: 60 });
  const [listUserId, setListUserId] = useState<string>("");
  const [tokens, setTokens] = useState<TokenItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function createToken() {
    setError("");
    setLoading(true);
    try {
      const scopes = form.scopes.split(",").map((s: string) => s.trim()).filter(Boolean);
      const res = await fetch("/api/tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: form.userId, scopes, expiresInMinutes: form.expiresInMinutes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Failed to create token");
      // Refresh list for the same user
      await listTokens(form.userId);
    } catch (e: any) {
      setError(e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  async function listTokens(userIdOverride?: string) {
    setError("");
    setLoading(true);
    try {
      const u = userIdOverride ?? listUserId;
      const res = await fetch(`/api/tokens?userId=${encodeURIComponent(u)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Failed to list tokens");
      setTokens(data as TokenItem[]);
    } catch (e: any) {
      setError(e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Token Service</h1>
        <p className="sub">Create and list access tokens with scopes and expiry.</p>
      </header>
      <section className="card">
        <h2>Create Token</h2>
        <div className="grid">
          <label className="field">
            <span>User ID</span>
            <input
              value={form.userId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, userId: e.target.value })}
              placeholder="e.g. 123"
            />
          </label>
          <label className="field">
            <span>Scopes (comma separated)</span>
            <input
              value={form.scopes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, scopes: e.target.value })}
              placeholder="read,write"
            />
          </label>
          <label className="field">
            <span>Expires In Minutes</span>
            <input
              type="number"
              min={1}
              value={form.expiresInMinutes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, expiresInMinutes: Number(e.target.value) })}
            />
          </label>
          <div className="actions">
            <button className="btn" onClick={createToken} disabled={loading}>
              {loading ? "Creating..." : "Create Token"}
            </button>
            {error && <p className="error">{error}</p>}
          </div>
        </div>
      </section>

      <section className="card">
        <h2>List Tokens</h2>
        <div className="list-controls">
          <input
            value={listUserId}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setListUserId(e.target.value)}
            placeholder="Enter userId to list"
          />
          <button className="btn" onClick={() => listTokens()} disabled={loading}>List</button>
        </div>
        <div className="table-wrap">
          {tokens.length === 0 ? (
            <p className="muted">No tokens</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Scopes</th>
                  <th>Created</th>
                  <th>Expires</th>
                  <th>Token</th>
                </tr>
              </thead>
              <tbody>
                {tokens.map((t: TokenItem) => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td>{t.scopes.join(", ")}</td>
                    <td>{t.createdAt}</td>
                    <td>{t.expiresAt}</td>
                    <td className="mono">{t.token.slice(0, 10)}...</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
