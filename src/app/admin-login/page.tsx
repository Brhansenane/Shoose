"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { settings } from "@/config/settings";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      router.replace("/admin");
      return;
    }
    setError(data.error || "تعذّر تسجيل الدخول.");
    setSubmitting(false);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form
        onSubmit={submit}
        className="rounded-2xl border border-sand-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-black text-ink-900">لوحة إدارة {settings.storeName}</h1>
        <p className="mt-2 text-ink-500">أدخل كلمة مرور الإدارة للمتابعة.</p>
        <label htmlFor="admin-password" className="mb-1.5 mt-6 block font-extrabold text-ink-700">
          كلمة المرور
        </label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          className="w-full rounded-xl border border-sand-200 bg-white px-4 py-3 font-semibold text-ink-900"
          required
        />
        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 font-bold text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-2xl bg-brand-600 px-6 py-3.5 text-lg font-black text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting ? "جارٍ الدخول..." : "دخول لوحة الإدارة"}
        </button>
      </form>
    </div>
  );
}
