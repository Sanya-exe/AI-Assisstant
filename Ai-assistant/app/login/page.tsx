"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

const DEMO_USERS = [
  { name: "Admin User", email: "admin@demo.com", role: "admin", badge: "Admin" },
  { name: "Member User", email: "member@demo.com", role: "member", badge: "Member" },
];

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loginAs(email: string) {
    setLoading(email);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Login failed");
      }

      await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });

      // Redirect to first project
      const meRes = await fetch("/api/auth/me");
      const me = await meRes.json();
      const firstProject = me.projects?.[0];
      if (firstProject) {
        router.push(`/${firstProject.slug}`);
      } else {
        setError("No projects found for this user.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg" data-testid="login-page">
        {/* Logo / Title */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-md">
            🤖
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Debales AI</h1>
          <p className="mt-1 text-sm text-gray-500">Multi-tenant AI Sales Assistant</p>
        </div>

        <p className="mb-4 text-center text-xs font-medium uppercase tracking-wider text-gray-400">
          Demo — Select a user to log in
        </p>

        <div className="space-y-3">
          {DEMO_USERS.map((user) => (
            <button
              key={user.email}
              onClick={() => loginAs(user.email)}
              disabled={loading !== null}
              className="flex w-full items-center gap-4 rounded-xl border border-gray-200 p-4 text-left transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-600">
                {user.name[0]}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                <p className="text-xs text-gray-400">{user.email}</p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  user.role === "admin"
                    ? "bg-purple-100 text-purple-700"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {user.badge}
              </span>
              {loading === user.email && (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
              )}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-xs text-red-600">
            {error}
          </p>
        )}

      </div>
    </div>
  );
}
