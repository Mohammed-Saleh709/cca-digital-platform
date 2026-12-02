"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, limit, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, BookMarked, Users, Library, TrendingUp } from "lucide-react";
import type { Book } from "@/lib/firebase/models";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ departments: 0, courses: 0, books: 0, users: 0 });
  const [recentBooks, setRecentBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [deptsSnap, coursesSnap, booksSnap, usersSnap] = await Promise.all([
          getDocs(collection(db, "departments")),
          getDocs(collection(db, "courses")),
          getDocs(collection(db, "books")),
          getDocs(collection(db, "users")),
        ]);

        setStats({
          departments: deptsSnap.size,
          courses: coursesSnap.size,
          books: booksSnap.size,
          users: usersSnap.size,
        });

        const recentQ = query(collection(db, "books"), orderBy("createdAt", "desc"), limit(5));
        const recentSnap = await getDocs(recentQ);
        setRecentBooks(recentSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book)));

      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { title: "الأقسام", value: stats.departments, icon: BookOpen, color: "text-primary", bg: "bg-primary/10" },
    { title: "المقررات", value: stats.courses, icon: BookMarked, color: "text-secondary", bg: "bg-secondary/10" },
    { title: "الكتب", value: stats.books, icon: Library, color: "text-gold-600", bg: "bg-gold-500/10" },
    { title: "المستخدمون", value: stats.users, icon: Users, color: "text-blue-600", bg: "bg-blue-500/10" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">لوحة المعلومات</h1>
        <p className="text-muted-foreground mt-1">نظرة عامة على إحصائيات المنصة</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, idx) => (
          <Card key={idx}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className={`grid h-8 w-8 place-items-center rounded-full ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{loading ? "..." : stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-secondary" /> أحدث الكتب المضافة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentBooks.map(book => (
                <div key={book.id} className="flex items-center gap-4">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <Library className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{book.title}</p>
                    <p className="text-xs text-muted-foreground">{book.author || "غير معروف"}</p>
                  </div>
                </div>
              ))}
              {recentBooks.length === 0 && !loading && <p className="text-sm text-muted-foreground">لا توجد كتب مضافة حديثاً.</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>حالة النظام</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 text-green-700 border border-green-200">
              <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse"></div>
              <p className="text-sm font-medium">قاعدة البيانات (Firebase) متصلة وتعمل</p>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 text-green-700 border border-green-200">
              <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse"></div>
              <p className="text-sm font-medium">المساعد الذكي (Gemini) جاهز</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
