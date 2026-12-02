"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { auth } from "@/lib/firebase/client";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Department } from "@/lib/firebase/models";

export default function AdminBooksPage() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const fetchDepts = async () => {
      const snapshot = await getDocs(collection(db, "departments"));
      setDepartments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department)));
    };
    fetchDepts();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title || !departmentId) return alert("يرجى ملء جميع الحقول المطلوبة");

    setUploading(true);
    try {
      // 1. رفع الملف إلى Firebase Storage
      const storageRef = ref(storage, `books/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on("state_changed", (snapshot) => {
        const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(p);
      });

      await uploadTask;
      const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

      // 2. حفظ بيانات الكتاب في Firestore
      const docRef = await addDoc(collection(db, "books"), {
        title,
        author,
        departmentId,
        fileUrl: downloadURL,
        fileName: file.name,
        createdAt: new Date(),
      });

      // 3. إرسال الكتاب إلى خادم المعالجة (RAG) لاستخراج النصوص وفهرستها
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("تعذر التحقق من جلسة المدير.");
      fetch("/api/process-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ 
          bookId: docRef.id, 
          fileUrl: downloadURL,
          title: title 
        }),
      }).catch(err => console.error("RAG Processing error:", err));

      alert("تم رفع الكتاب بنجاح! جاري معالجة النص للبحث الذكي في الخلفية...");
      setTitle("");
      setAuthor("");
      setFile(null);
      setProgress(0);
    } catch (error) {
      alert("حدث خطأ: " + (error instanceof Error ? error.message : String(error)));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">إدارة المكتبة</h1>
      
      <Card>
        <CardHeader><CardTitle>إضافة كتاب جديد (PDF)</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">عنوان الكتاب</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: مقدمة في الشبكات" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">المؤلف</label>
                <Input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="اسم المؤلف" />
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
              <div className="space-y-2">
                <label className="text-sm font-medium">ملف الكتاب (PDF)</label>
                <Input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
              </div>
            </div>
            
            {uploading && (
              <div className="w-full bg-muted rounded-full h-2.5">
                <div className="bg-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
              </div>
            )}

            <Button type="submit" disabled={uploading}>
              {uploading ? `جاري الرفع... ${Math.round(progress)}%` : "رفع الكتاب"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}




