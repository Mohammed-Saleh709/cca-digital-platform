"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, GraduationCap } from "lucide-react";
import type { Department, Course } from "@/lib/firebase/models";

export default function DepartmentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [department, setDepartment] = useState<Department | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const departmentSnap = await getDoc(doc(db, "departments", id));
        if (!departmentSnap.exists()) return;
        setDepartment({ id: departmentSnap.id, ...departmentSnap.data() } as Department);
        const coursesSnap = await getDocs(query(collection(db, "courses"), where("departmentId", "==", id)));
        setCourses(coursesSnap.docs.map((item) => ({ id: item.id, ...item.data() } as Course)));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <PublicLayout><div className="p-12 text-center">جاري تحميل القسم...</div></PublicLayout>;
  if (!department) return <PublicLayout><div className="p-12 text-center">القسم غير موجود.</div></PublicLayout>;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6"><ArrowRight className="ml-2 h-4 w-4" /> العودة</Button>
        <Card>
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-xl bg-primary/10 text-primary"><GraduationCap className="h-7 w-7" /></div>
              <div>
                <CardTitle className="text-3xl">{department.nameAr}</CardTitle>
                <p className="mt-2 text-muted-foreground">{department.code} · {department.type === "bachelor" ? "بكالوريوس" : "دبلوم"}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <h2 className="mb-4 text-xl font-bold">المقررات الدراسية</h2>
            {courses.length === 0 ? <p className="text-muted-foreground">لا توجد مقررات مضافة لهذا القسم حالياً.</p> : (
              <div className="grid gap-3 md:grid-cols-2">
                {courses.map((course) => (
                  <a key={course.id} href={`/courses/${course.id}`} className="rounded-lg border p-4 transition hover:border-secondary/50 hover:bg-muted/40">
                    <p className="font-semibold">{course.nameAr}</p>
                    <p className="text-sm text-muted-foreground">{course.code} · {course.creditHours} ساعات</p>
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
