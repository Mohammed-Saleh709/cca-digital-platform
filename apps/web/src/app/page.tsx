"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { collection, getDocs, query, limit, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { GraduationCap, Search, Sparkles, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSettings } from "@/components/settings/settings-provider";
import { PublicLayout } from "@/components/layout/public-layout";

const fallbackDepartments = [
  { id: "1", nameAr: "تقنية المعلومات", code: "IT", type: "diploma" },
  { id: "2", nameAr: "برمجة الحاسوب", code: "CS", type: "diploma" },
  { id: "3", nameAr: "هندسة الكمبيوتر والإلكترونيات", code: "CE", type: "diploma" },
  { id: "4", nameAr: "الهندسة الإنشائية", code: "CIVIL", type: "diploma" },
  { id: "5", nameAr: "تكنولوجيا السيارات", code: "AUTO", type: "diploma" },
  { id: "6", nameAr: "تكنولوجيا التكييف والتبريد", code: "HVAC", type: "diploma" },
  { id: "7", nameAr: "التصميم الجرافيكي", code: "GD", type: "diploma" },
  { id: "8", nameAr: "الوسائط المتعددة", code: "MM", type: "diploma" },
  { id: "9", nameAr: "المحاسبة", code: "ACC", type: "diploma" },
  { id: "10", nameAr: "التسويق والإعلان", code: "MKT", type: "diploma" },
  { id: "11", nameAr: "إدارة السياحة والضيافة", code: "THM", type: "diploma" },
  { id: "12", nameAr: "هندسة الشبكات (CNET)", code: "CNET", type: "bachelor" },
  { id: "13", nameAr: "إدارة نظم المعلومات (BIM)", code: "BIM", type: "bachelor" },
];

export default function HomePage() {
  const { settings } = useSettings();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const departments = fallbackDepartments;

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const q = query(collection(db, "announcements"), orderBy("createdAt", "desc"), limit(3));
        const snapshot = await getDocs(q);
        setAnnouncements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error(error);
      }
    };
    fetchAnnouncements();
  }, []);

  return (
    <PublicLayout>
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-bl from-primary/5 via-transparent to-accent/5"/>
        <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="mb-4 border-secondary/20 bg-secondary/10 text-secondary">منصة أكاديمية متكاملة</Badge>
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
              {settings.heroTitle}
            </h1>
            <p className="mt-6 text-lg text-muted-foreground md:text-xl">
              {settings.heroDesc}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/library">
                <Button size="lg" className="w-full sm:w-auto">
                  <Search className="h-4 w-4 ml-2" /> ابحث في المكتبة
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <Sparkles className="h-4 w-4 ml-2" /> جرب المساعد الذكي
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* قسم الإعلانات الجديد */}
      {announcements.length > 0 && (
        <section className="border-b border-border bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <div className="mb-6 flex items-center gap-2">
              <Megaphone className="h-6 w-6 text-secondary" />
              <h2 className="text-2xl font-bold">آخر الأخبار والإعلانات</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {announcements.map((item) => (
                <Card key={item.id} className="bg-background">
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between">
                      <Badge variant={item.type === "exam" ? "secondary" : item.type === "event" ? "accent" : "outline"}>
                        {item.type === "exam" ? "امتحان" : item.type === "event" ? "فعالية" : "خبر"}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{item.content}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold">الأقسام والتخصصات</h2>
          <Badge variant="outline">{departments.length} تخصص متاح</Badge>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept.id} className="hover:border-secondary/50 transition-colors">
              <CardHeader>
                <div className="mb-2 flex items-center justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <Badge>{dept.type === "bachelor" ? "بكالوريوس" : "دبلوم"}</Badge>
                </div>
                <CardTitle>{dept.nameAr}</CardTitle>
                <CardDescription>رمز القسم: {dept.code}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
