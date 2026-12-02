"use client";

import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookMarked } from "lucide-react";
import { PublicLayout } from "@/components/layout/public-layout";
import type { Course, Department } from "@/lib/firebase/models";

export default function PublicCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const deptsSnap = await getDocs(collection(db, "departments"));
        setDepartments(deptsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Department)));

        const coursesSnap = await getDocs(collection(db, "courses"));
        setCourses(coursesSnap.docs.map(c => ({ id: c.id, ...c.data() } as Course)));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <PublicLayout>
      <div className="container mx-auto p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-secondary text-secondary-foreground">
            <BookMarked className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">المقررات الدراسية</h1>
            <p className="text-muted-foreground">تصفح الخطط الدراسية والمقررات</p>
          </div>
        </div>

        {loading ? (
          <p>جاري التحميل...</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => {
              const dept = departments.find(d => d.id === course.departmentId);
              return (
                <a key={course.id} href={`/courses/${course.id}`} className="block">
                <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="grid h-10 w-10 place-items-center rounded-lg bg-secondary/10 text-secondary">
                        <BookMarked className="h-5 w-5" />
                      </div>
                      <Badge variant="outline">{course.creditHours} ساعات</Badge>
                    </div>
                    <CardTitle className="mt-2">{course.nameAr}</CardTitle>
                    <CardDescription>
                      {course.code} • {dept?.nameAr || "قسم عام"}
                    </CardDescription>
                  </CardHeader>
                </Card>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
