"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { LayoutDashboard, BookOpen, Settings, LogOut, Library, BookMarked, CheckCircle, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/firebase/client";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    } else if (!loading && role !== "admin") {
      router.replace("/");
    }
  }, [user, role, loading, router]);

  if (loading) return <div className="flex h-screen items-center justify-center">جاري التحميل...</div>;
  if (!user || role !== "admin") return null;

  return (
    <div className="flex min-h-screen bg-muted/20">
      <aside className="w-64 border-l border-border bg-background p-4 flex flex-col">
        <div className="mb-8 flex items-center gap-2 px-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Library className="h-4 w-4" />
          </div>
          <span className="font-bold">لوحة الإدارة</span>
        </div>
        <nav className="flex-1 space-y-1">
          <Link href="/admin" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
            <LayoutDashboard className="h-4 w-4" /> الرئيسية
          </Link>
          <Link href="/admin/departments" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
            <BookOpen className="h-4 w-4" /> الأقسام والتخصصات
          </Link>
          <Link href="/admin/courses" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
            <BookMarked className="h-4 w-4" /> إدارة المقررات
          </Link>
          <Link href="/admin/books" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
            <Library className="h-4 w-4" /> إدارة المكتبة
          </Link>
          <Link href="/admin/exams" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
            <CheckCircle className="h-4 w-4" /> بنك الأسئلة
          </Link>
          <Link href="/admin/announcements" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
            <Megaphone className="h-4 w-4" /> الإعلانات والأخبار
          </Link>
          <Link href="/admin/settings" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
            <Settings className="h-4 w-4" /> الإعدادات
          </Link>
        </nav>
        <div className="border-t border-border pt-4 mt-auto">
          <p className="text-xs text-muted-foreground mb-2 px-2 truncate">{user.email}</p>
          <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => { auth.signOut(); router.push("/"); }}>
            <LogOut className="h-4 w-4 ml-2" /> تسجيل الخروج
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  );
}
