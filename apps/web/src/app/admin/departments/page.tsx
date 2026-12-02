"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Department } from "@/lib/firebase/models";

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [nameAr, setNameAr] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState("diploma");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchDepartments = async () => {
    const snapshot = await getDocs(collection(db, "departments"));
    setDepartments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department)));
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    getDocs(collection(db, "departments"))
      .then(snapshot => {
        if (active) {
          setDepartments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department)));
          setLoading(false);
        }
      })
      .catch(error => console.error("Error fetching departments:", error));

    return () => {
      active = false;
    };
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr || !code) return alert("يرجى ملء جميع الحقول");

    try {
      await addDoc(collection(db, "departments"), {
        nameAr,
        code,
        type,
        status: "active",
        createdAt: new Date(),
      });
      setNameAr("");
      setCode("");
      fetchDepartments(); // تحديث القائمة
      alert("تم إضافة القسم بنجاح!");
    } catch (error) {
      alert("خطأ في الإضافة. تأكد من أنك (مدير) في قاعدة البيانات. " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const startEdit = (dept: Department) => {
    setEditingId(dept.id);
    setNameAr(dept.nameAr);
    setCode(dept.code);
    setType(dept.type);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !nameAr || !code) return;
    try {
      await updateDoc(doc(db, "departments", editingId), { nameAr, code, type });
      setEditingId(null);
      setNameAr("");
      setCode("");
      await fetchDepartments();
    } catch (error) {
      alert("تعذر حفظ التعديل: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا القسم؟")) return;
    try {
      await deleteDoc(doc(db, "departments", id));
      await fetchDepartments();
    } catch (error) {
      alert("تعذر الحذف: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">إدارة الأقسام والتخصصات</h1>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>إضافة قسم جديد</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={editingId ? handleSave : handleAdd} className="flex flex-col gap-4 md:flex-row md:items-end">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium">اسم القسم</label>
              <Input value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="مثال: تقنية المعلومات" />
            </div>
            <div className="w-32 space-y-2">
              <label className="text-sm font-medium">الرمز</label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="IT" dir="ltr" />
            </div>
            <div className="w-40 space-y-2">
              <label className="text-sm font-medium">النوع</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value)}
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="diploma">دبلوم</option>
                <option value="bachelor">بكالوريوس</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button type="submit">{editingId ? "حفظ التعديل" : "إضافة"}</Button>
              {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setNameAr(""); setCode(""); }}>إلغاء</Button>}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* List */}
      <Card>
        <CardHeader>
          <CardTitle>الأقسام الحالية</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>جاري التحميل...</p>
          ) : (
            <div className="space-y-2">
              {departments.map((dept) => (
                <div key={dept.id} className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <p className="font-semibold">{dept.nameAr} <span className="text-xs text-muted-foreground">({dept.code})</span></p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{dept.type === "bachelor" ? "بكالوريوس" : "دبلوم"}</Badge>
                    <Button type="button" variant="outline" size="sm" onClick={() => startEdit(dept)}>تعديل</Button>
                    <Button type="button" variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(dept.id)}>حذف</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}




