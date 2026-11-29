"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Megaphone } from "lucide-react";

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState("news");

  const fetchAnnouncements = async () => {
    const snapshot = await getDocs(collection(db, "announcements"));
    // ترتيب الإعلانات من الأحدث للأقدم
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setAnnouncements(data.sort((a: any, b: any) => b.createdAt?.toMillis() - a.createdAt?.toMillis()));
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return alert("يرجى ملء جميع الحقول");

    try {
      await addDoc(collection(db, "announcements"), {
        title,
        content,
        type, // news, exam, event
        createdAt: new Date(),
      });
      setTitle("");
      setContent("");
      fetchAnnouncements();
      alert("تم نشر الإعلان بنجاح!");
    } catch (error: any) {
      alert("خطأ: " + error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الإعلان؟")) return;
    try {
      await deleteDoc(doc(db, "announcements", id));
      fetchAnnouncements();
    } catch (error: any) {
      alert("خطأ في الحذف: " + error.message);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="text-3xl font-bold">إدارة الإعلانات والأخبار</h1>

      <Card>
        <CardHeader><CardTitle>نشر إعلان جديد</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">عنوان الإعلان</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: بدء التسجيل للفصل القادم" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">نوع الإعلان</label>
                <select value={type} onChange={(e) => setType(e.target.value)} className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                  <option value="news">خبر عام</option>
                  <option value="exam">تنبيه امتحانات</option>
                  <option value="event">فعالية / نشاط</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">نص الإعلان</label>
              <textarea 
                className="flex min-h-[100px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                placeholder="اكتب تفاصيل الإعلان هنا..."
                required
              />
            </div>
            <Button type="submit"><Megaphone className="h-4 w-4 ml-2" /> نشر الإعلان</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>الإعلانات المنشورة ({announcements.length})</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {announcements.map((item) => (
              <div key={item.id} className="p-4 border rounded-lg flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={item.type === "exam" ? "secondary" : item.type === "event" ? "accent" : "outline"}>
                      {item.type === "exam" ? "امتحان" : item.type === "event" ? "فعالية" : "خبر"}
                    </Badge>
                    <h3 className="font-bold">{item.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.content}</p>
                </div>
                <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {announcements.length === 0 && <p className="text-muted-foreground text-center">لا توجد إعلانات حالياً.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
