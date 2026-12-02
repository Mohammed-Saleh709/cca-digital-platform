"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import type { Course, Department, Book } from "@/lib/firebase/models";

export default function CourseDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [department, setDepartment] = useState<Department | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const courseSnap = await getDoc(doc(db, "courses", id));
        if (!courseSnap.exists()) return;
        const courseData = { id: courseSnap.id, ...courseSnap.data() } as Course;
        setCourse(courseData);
        const departmentSnap = await getDoc(doc(db, "departments", courseData.departmentId));
        if (departmentSnap.exists()) setDepartment({ id: departmentSnap.id, ...departmentSnap.data() } as Department);
        const booksSnap = await getDocs(query(collection(db, "books"), where("departmentId", "==", courseData.departmentId)));
        setBooks(booksSnap.docs.map((item) => ({ id: item.id, ...item.data() } as Book)).slice(0, 6));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <PublicLayout><div className="p-12 text-center">جاري تحميل المقرر...</div></PublicLayout>;
  if (!course) return <PublicLayout><div className="p-12 text-center">المقرر غير موجود.</div></PublicLayout>;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6"><ArrowRight className="ml-2 h-4 w-4" /> العودة</Button>
        <Card>
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-xl bg-secondary/10 text-secondary"><BookOpen className="h-7 w-7" /></div>
              <div>
                <CardTitle className="text-3xl">{course.nameAr}</CardTitle>
                <p className="mt-2 text-muted-foreground">{course.code} · {department?.nameAr || "قسم غير محدد"}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-8 flex items-center gap-2 text-sm"><Clock className="h-4 w-4" /> {course.creditHours} ساعات معتمدة</div>
            <h2 className="mb-4 text-xl font-bold">المراجع والكتب المرتبطة</h2>
            {books.length === 0 ? <p className="text-muted-foreground">لا توجد كتب مرتبطة بهذا القسم حالياً.</p> : (
              <div className="grid gap-3 md:grid-cols-2">
                {books.map((book) => (
                  <a key={book.id} href={`/library/${book.id}`} className="rounded-lg border p-4 transition hover:border-secondary/50 hover:bg-muted/40">
                    <p className="font-semibold">{book.title}</p>
                    <p className="text-sm text-muted-foreground">{book.author || "مؤلف غير معروف"}</p>
                  </a>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
