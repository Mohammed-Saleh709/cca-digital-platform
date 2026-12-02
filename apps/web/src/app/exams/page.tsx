"use client";

import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { PublicLayout } from "@/components/layout/public-layout";
import type { Course, ExamQuestion } from "@/lib/firebase/models";

export default function ExamsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [serverScore, setServerScore] = useState<number | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      const snapshot = await getDocs(collection(db, "courses"));
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
    };
    fetchCourses();
  }, []);

  const startExam = async (courseId: string) => {
    try {
      const response = await fetch(`/api/exam?courseId=${encodeURIComponent(courseId)}`);
      const data = await response.json() as { questions?: ExamQuestion[]; error?: string };
      const questionsData = data.questions || [];
      
      if (questionsData.length === 0) {
        alert("لا توجد أسئلة لهذا المقرر حالياً.");
        return;
      }

      const shuffled = questionsData.sort(() => 0.5 - Math.random()).slice(0, 5);
      setQuestions(shuffled);
      setSelectedAnswers(new Array(shuffled.length).fill(-1));
      setCurrentQuestion(0);
      setShowResults(false);
      setSelectedCourse(courseId);
      setServerScore(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = optionIndex;
    setSelectedAnswers(newAnswers);
  };

  const nextQuestion = async () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      const answers: Record<string, number> = {};
      questions.forEach((question, index) => {
        answers[question.id] = selectedAnswers[index];
      });
      try {
        const response = await fetch("/api/exam", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId: selectedCourse, answers }),
        });
        const data = await response.json() as { score?: number };
        setServerScore(data.score ?? 0);
      } catch {
        setServerScore(0);
      }
      setShowResults(true);
    }
  };

  if (!selectedCourse) {
    return (
      <PublicLayout>
        <div className="container mx-auto p-8 max-w-4xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold mb-4">الاختبارات التدريبية</h1>
            <p className="text-muted-foreground text-lg">اختر مقرراً لبدء الاختبار</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => startExam(course.id)}>
                <CardHeader>
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-secondary/10 text-secondary mb-2">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <CardTitle>{course.nameAr}</CardTitle>
                  <CardDescription>{course.code}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (showResults) {
    const score = serverScore ?? 0;
    const percentage = Math.round((score / questions.length) * 100);
    
    return (
      <PublicLayout>
        <div className="container mx-auto p-8 max-w-3xl">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-2xl">نتيجة الاختبار</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className={cn("text-6xl font-bold", percentage >= 50 ? "text-green-500" : "text-red-500")}>
                {percentage}%
              </div>
              <p className="text-xl">لقد أجبت بشكل صحيح على {score} من أصل {questions.length} أسئلة.</p>
              <div className="flex justify-center gap-4">
                <Button onClick={() => startExam(selectedCourse)}><RotateCcw className="h-4 w-4 ml-2" /> إعادة الاختبار</Button>
                <Button variant="outline" onClick={() => { setSelectedCourse(""); setQuestions([]); }}>اختيار مقرر آخر</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  const q = questions[currentQuestion];

  if (!q) {
    setSelectedCourse("");
    return null;
  }

  return (
    <PublicLayout>
      <div className="container mx-auto p-8 max-w-3xl">
        <div className="mb-6 flex justify-between items-center">
          <Badge variant="outline">السؤال {currentQuestion + 1} من {questions.length}</Badge>
          <div className="h-2 w-32 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary" style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}></div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl leading-relaxed">{q.questionText}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {q.options.map((opt: string, idx: number) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                className={cn(
                  "w-full text-right p-4 rounded-lg border-2 transition-all",
                  selectedAnswers[currentQuestion] === idx ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn("flex h-6 w-6 items-center justify-center rounded-full border", selectedAnswers[currentQuestion] === idx ? "bg-primary text-primary-foreground border-primary" : "border-muted-foreground")}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span>{opt}</span>
                </div>
              </button>
            ))}
            <Button 
              className="w-full mt-4" 
              disabled={selectedAnswers[currentQuestion] === -1}
              onClick={nextQuestion}
            >
              {currentQuestion === questions.length - 1 ? "إظهار النتيجة" : "السؤال التالي"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
