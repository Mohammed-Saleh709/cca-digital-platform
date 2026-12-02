"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Megaphone } from "lucide-react";
import type { Announcement } from "@/lib/firebase/models";

function getTimestamp(value: Announcement["createdAt"]) {
  if (!value) return 0;
  return value instanceof Date ? value.getTime() : value.toMillis();
}

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState("news");
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchAnnouncements = async () => {
    const snapshot = await getDocs(collection(db, "announcements"));
    // ترتيب الإعلانات من الأحدث للأقدم
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Announcement));
    setAnnouncements(data.sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt)));
  };

  useEffect(() => {
    let active = true;
    getDocs(collection(db, "announcements"))
      .then(snapshot => {
        if (!active) return;
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Announcement));
        setAnnouncements(data.sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt)));
      })
      .catch(error => console.error("Error fetching announcements:", error));

    return () => {
      active = false;
    };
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
    } catch (error) {
      alert("خطأ: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الإعلان؟")) return;
    try {
      await deleteDoc(doc(db, "announcements", id));
      fetchAnnouncements();
    } catch (error) {
      alert("خطأ في الحذف: " + (error instanceof Error ? error.message : String(error)));
    }

  };

  const startEdit = (item: Announcement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setType(item.type);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !title || !content) return;
    try {
      await updateDoc(doc(db, "announcements", editingId), { title, content, type });
      setEditingId(null);
      setTitle("");
      setContent("");
      await fetchAnnouncements();
    } catch (error) {
      alert("تعذر حفظ التعديل: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="text-3xl font-bold">إدارة الإعلانات والأخبار</h1>

      <Card>
        <CardHeader><CardTitle>نشر إعلان جديد</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={editingId ? handleSave : handleAdd} className="space-y-4">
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
            <div className="flex gap-2">
              <Button type="submit"><Megaphone className="h-4 w-4 ml-2" /> {editingId ? "حفظ التعديل" : "نشر الإعلان"}</Button>
              {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setTitle(""); setContent(""); }}>إلغاء</Button>}
            </div>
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
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" onClick={() => startEdit(item)}>تعديل</Button>
                  <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {announcements.length === 0 && <p className="text-muted-foreground text-center">لا توجد إعلانات حالياً.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
