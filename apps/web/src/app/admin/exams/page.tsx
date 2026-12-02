"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Course, ExamQuestion } from "@/lib/firebase/models";

export default function AdminExamsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  
  const [courseId, setCourseId] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchData = async () => {
    const coursesSnap = await getDocs(collection(db, "courses"));
    setCourses(coursesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));

    const questionsSnap = await getDocs(collection(db, "questions"));
    setQuestions(questionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ExamQuestion)));
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      getDocs(collection(db, "courses")),
      getDocs(collection(db, "questions")),
    ]).then(([coursesSnapshot, questionsSnapshot]) => {
      if (!active) return;
      setCourses(coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
      setQuestions(questionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ExamQuestion)));
    }).catch(error => console.error("Error fetching exam data:", error));

    return () => {
      active = false;
    };
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText || !courseId || options.some(o => !o)) return alert("يرجى ملء جميع الحقول والخيارات");

    try {
      await addDoc(collection(db, "questions"), {
        courseId,
        questionText,
        options,
        correctAnswer: Number(correctAnswer),
        createdAt: new Date(),
      });
      setQuestionText("");
      setOptions(["", "", "", ""]);
      setCorrectAnswer(0);
      fetchData();
      alert("تم إضافة السؤال بنجاح!");
    } catch (error) {
      alert("خطأ: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const startEdit = (question: ExamQuestion) => {
    setEditingId(question.id);
    setCourseId(question.courseId);
    setQuestionText(question.questionText);
    setOptions(question.options);
    setCorrectAnswer(question.correctAnswer);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !questionText || !courseId || options.some(o => !o)) return;
    try {
      await updateDoc(doc(db, "questions", editingId), { courseId, questionText, options, correctAnswer });
      setEditingId(null);
      setQuestionText("");
      setOptions(["", "", "", ""]);
      await fetchData();
    } catch (error) {
      alert("تعذر حفظ التعديل: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا السؤال؟")) return;
    try {
      await deleteDoc(doc(db, "questions", id));
      await fetchData();
    } catch (error) {
      alert("تعذر الحذف: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">إدارة بنك الأسئلة</h1>

      <Card>
        <CardHeader><CardTitle>إضافة سؤال جديد</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={editingId ? handleSave : handleAdd} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">المقرر</label>
                <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" required>
                  <option value="">اختر المقرر...</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.nameAr} ({c.code})</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">نص السؤال</label>
                <Input value={questionText} onChange={(e) => setQuestionText(e.target.value)} placeholder="ما هي وظيفة الرام؟" required />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {options.map((opt, i) => (
                <div key={i} className="space-y-2">
                  <label className="text-sm font-medium">الخيار {i + 1} {i === correctAnswer && "(الصحيح)"}</label>
                  <div className="flex gap-2">
                    <Input value={opt} onChange={(e) => {
                      const newOpts = [...options];
                      newOpts[i] = e.target.value;
                      setOptions(newOpts);
                    }} placeholder={`الخيار ${i + 1}`} required />
                    <Button type="button" variant={correctAnswer === i ? "default" : "outline"} onClick={() => setCorrectAnswer(i)}>تحديد كصحيح</Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button type="submit">{editingId ? "حفظ التعديل" : "إضافة السؤال"}</Button>
              {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setQuestionText(""); setOptions(["", "", "", ""]); }}>إلغاء</Button>}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>الأسئلة الحالية ({questions.length})</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {questions.map(q => {
              const course = courses.find(c => c.id === q.courseId);
              return (
                <div key={q.id} className="flex items-start justify-between gap-3 rounded-md border p-3">
                  <div>
                    <p className="font-semibold">{q.questionText}</p>
                    <p className="text-xs text-muted-foreground">المقرر: {course?.nameAr || "غير محدد"}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => startEdit(q)}>تعديل</Button>
                    <Button type="button" variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(q.id)}>حذف</Button>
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
