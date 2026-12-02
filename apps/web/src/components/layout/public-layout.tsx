"use client";

import Link from "next/link";
import { Library, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/auth-provider";
import { useSettings } from "@/components/settings/settings-provider";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, role } = useAuth();
  const { settings } = useSettings();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Library className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold">{settings.siteName}</p>
              <p className="text-[10px] text-muted-foreground">{settings.siteDesc}</p>
            </div>
          </Link>
          
          <nav className="hidden items-center gap-6 text-sm md:flex">
            <Link href="/courses" className="hover:text-secondary transition-colors">المقررات</Link>
            <Link href="/library" className="hover:text-secondary transition-colors">المكتبة</Link>
            <Link href="/exams" className="hover:text-secondary transition-colors">الاختبارات</Link>
            {role === "admin" && (
              <Link href="/admin" className="hover:text-secondary transition-colors">لوحة الإدارة</Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="grid h-9 w-9 place-items-center rounded-md border md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            {user ? (
              <Link href="/profile"><Button variant="ghost" size="sm">ملفي الشخصي</Button></Link>
            ) : (
              <>
                <Link href="/login"><Button variant="ghost" size="sm">دخول</Button></Link>
                <Link href="/login"><Button variant="accent" size="sm">تسجيل جديد</Button></Link>
              </>
            )}
          </div>
        </div>
      </header>
      {menuOpen && (
        <nav className="border-b border-border bg-background px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <Link onClick={() => setMenuOpen(false)} href="/courses" className="rounded-md px-3 py-2 hover:bg-muted">المقررات</Link>
            <Link onClick={() => setMenuOpen(false)} href="/library" className="rounded-md px-3 py-2 hover:bg-muted">المكتبة</Link>
            <Link onClick={() => setMenuOpen(false)} href="/exams" className="rounded-md px-3 py-2 hover:bg-muted">الاختبارات</Link>
            {role === "admin" && <Link onClick={() => setMenuOpen(false)} href="/admin" className="rounded-md px-3 py-2 hover:bg-muted">لوحة الإدارة</Link>}
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/40 mt-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted-foreground">
          © 2026 {settings.siteName} · كلية المجتمع — عدن
        </div>
      </footer>
    </div>
  );
}
