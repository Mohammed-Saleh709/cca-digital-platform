"use client";

import Link from "next/link";
import { Library, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/auth-provider";
import { useSettings } from "@/components/settings/settings-provider";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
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
            <Link href="/admin" className="hover:text-secondary transition-colors">لوحة الإدارة</Link>
          </nav>

          <div className="flex items-center gap-2">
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
