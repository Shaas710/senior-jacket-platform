"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "بيانات الدخول غير صحيحة");
      setLoading(false);
      return;
    }
    router.push("/admin/dashboard");
  }

  return (
    <main className="min-h-screen bg-[var(--color-forest-deep)] flex items-center justify-center px-6">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-[var(--color-gold)] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-[var(--color-forest-deep)]" />
          </div>
          <h1 className="font-display font-black text-2xl text-white">لوحة إدارة الطلبات</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 space-y-4 shadow-2xl">
          <Input id="username" label="اسم المستخدم" value={username} onChange={(e) => setUsername(e.target.value)} dir="ltr" required />
          <Input
            id="password"
            label="كلمة المرور"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            dir="ltr"
            required
          />
          {error && <p className="text-sm text-[var(--color-burgundy)] font-semibold">{error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "دخول"}
          </Button>
        </form>
      </div>
    </main>
  );
}
