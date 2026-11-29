"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminExamsPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  
  const [courseId, setCourseId] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);

  const fetchData = async () => {
    const coursesSnap = await getDocs(collection(db, "courses"));
    setCourses(coursesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    const questionsSnap = await getDocs(collection(db, "questions"));
    setQuestions(questionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchData();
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
    } catch (error: any) {
      alert("خطأ: " + error.message);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">إدارة بنك الأسئلة</h1>

      <Card>
        <CardHeader><CardTitle>إضافة سؤال جديد</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-4">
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

            <Button type="submit">إضافة السؤال</Button>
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
                <div key={q.id} className="p-3 border rounded-md">
                  <p className="font-semibold">{q.questionText}</p>
                  <p className="text-xs text-muted-foreground">المقرر: {course?.nameAr || "غير محدد"}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
