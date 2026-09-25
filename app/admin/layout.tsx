"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, ListOrdered, Shirt, LogOut } from "lucide-react";
import clsx from "clsx";

const NAV = [
  { href: "/admin/dashboard", label: "الإحصائيات", icon: LayoutDashboard },
  { href: "/admin/orders", label: "الطلبات", icon: ListOrdered },
  { href: "/admin/designs", label: "التصاميم", icon: Shirt },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") return <>{children}</>;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <div className="min-h-screen flex bg-[var(--color-paper)]">
      <aside className="w-64 bg-[var(--color-forest-deep)] text-white flex flex-col no-print">
        <div className="p-6 border-b border-white/10">
          <span className="font-display font-black text-xl text-[var(--color-gold)]">لوحة الإدارة</span>
          <p className="text-xs text-white/40 mt-1">جاكيت التوجيهي</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors",
                pathname.startsWith(item.href) ? "bg-[var(--color-gold)] text-[var(--color-forest-deep)]" : "text-white/70 hover:bg-white/5"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white/60 hover:bg-white/5 w-full">
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
