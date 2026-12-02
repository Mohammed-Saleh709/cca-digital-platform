"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Course, Department } from "@/lib/firebase/models";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  
  // Form State
  const [nameAr, setNameAr] = useState("");
  const [code, setCode] = useState("");
  const [creditHours, setCreditHours] = useState(3);
  const [departmentId, setDepartmentId] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchData = async () => {
    const deptsSnapshot = await getDocs(collection(db, "departments"));
    const depts = deptsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department));
    setDepartments(depts);

    const coursesSnapshot = await getDocs(collection(db, "courses"));
    setCourses(coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      getDocs(collection(db, "departments")),
      getDocs(collection(db, "courses")),
    ]).then(([departmentsSnapshot, coursesSnapshot]) => {
      if (!active) return;
      setDepartments(departmentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department)));
      setCourses(coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
    }).catch(error => console.error("Error fetching courses:", error));

    return () => {
      active = false;
    };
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
    } catch (error) {
      alert("خطأ: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const startEdit = (course: Course) => {
    setEditingId(course.id);
    setNameAr(course.nameAr);
    setCode(course.code);
    setCreditHours(course.creditHours);
    setDepartmentId(course.departmentId);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !nameAr || !code || !departmentId) return;
    try {
      await updateDoc(doc(db, "courses", editingId), { nameAr, code, creditHours: Number(creditHours), departmentId });
      setEditingId(null);
      setNameAr("");
      setCode("");
      await fetchData();
    } catch (error) {
      alert("تعذر حفظ التعديل: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المقرر؟")) return;
    try {
      await deleteDoc(doc(db, "courses", id));
      await fetchData();
    } catch (error) {
      alert("تعذر الحذف: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">إدارة المقررات الدراسية</h1>

      <Card>
        <CardHeader><CardTitle>إضافة مقرر جديد</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={editingId ? handleSave : handleAdd} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 items-end">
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
            <div className="flex gap-2">
              <Button type="submit" className="w-full lg:w-auto">{editingId ? "حفظ التعديل" : "إضافة المقرر"}</Button>
              {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setNameAr(""); setCode(""); }}>إلغاء</Button>}
            </div>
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
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{course.creditHours} ساعات</Badge>
                    <Button type="button" variant="outline" size="sm" onClick={() => startEdit(course)}>تعديل</Button>
                    <Button type="button" variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(course.id)}>حذف</Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}




