"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  
  // Form State
  const [nameAr, setNameAr] = useState("");
  const [code, setCode] = useState("");
  const [creditHours, setCreditHours] = useState(3);
  const [departmentId, setDepartmentId] = useState("");

  const fetchData = async () => {
    const deptsSnapshot = await getDocs(collection(db, "departments"));
    const depts = deptsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setDepartments(depts);

    const coursesSnapshot = await getDocs(collection(db, "courses"));
    setCourses(coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr || !code || !departmentId) return alert("يرجى ملء الحقول المطلوبة");

    try {
      await addDoc(collection(db, "courses"), {
        nameAr,
        code,
        creditHours: Number(creditHours),
        departmentId,
        createdAt: new Date(),
      });
      setNameAr("");
      setCode("");
      fetchData();
      alert("تم إضافة المقرر بنجاح!");
    } catch (error: any) {
      alert("خطأ: " + error.message);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">إدارة المقررات الدراسية</h1>

      <Card>
        <CardHeader><CardTitle>إضافة مقرر جديد</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">اسم المقرر</label>
              <Input value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="شبكات الحاسوب" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">رمز المقرر</label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="IT301" dir="ltr" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">الساعات المعتمدة</label>
              <Input type="number" value={creditHours} onChange={(e) => setCreditHours(Number(e.target.value))} min={1} max={6} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">القسم</label>
              <select 
                value={departmentId} 
                onChange={(e) => setDepartmentId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                required
              >
                <option value="">اختر القسم...</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.nameAr}</option>
                ))}
              </select>
            </div>
            <Button type="submit" className="w-full lg:w-auto">إضافة المقرر</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>المقررات الحالية</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {courses.map((course) => {
              const dept = departments.find(d => d.id === course.departmentId);
              return (
                <div key={course.id} className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <p className="font-semibold">{course.nameAr} <span className="text-xs text-muted-foreground">({course.code})</span></p>
                    <p className="text-sm text-muted-foreground">القسم: {dept?.nameAr || "غير محدد"}</p>
                  </div>
                  <Badge variant="outline">{course.creditHours} ساعات</Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}




