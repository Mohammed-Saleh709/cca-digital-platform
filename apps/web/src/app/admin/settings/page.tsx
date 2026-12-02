"use client";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { SiteSettings } from "@/lib/firebase/models";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    siteName: "",
    siteDesc: "",
    heroTitle: "",
    heroDesc: "",
    primaryColor: "#102a43",
    secondaryColor: "#047857",
    accentColor: "#d4a017",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, "settings", "general");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSettings(prev => ({ ...prev, ...docSnap.data() }));
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "general"), settings);
      alert("تم حفظ الإعدادات بنجاح! سيتم تحديث الموقع.");
      window.location.reload(); // إعادة تحميل لتطبيق الألوان الجديدة
    } catch (error) {
      alert("خطأ في الحفظ: " + (error instanceof Error ? error.message : String(error)));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>جاري التحميل...</p>;

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-3xl font-bold">استوديو التصميم (No-Code)</h1>
      <p className="text-muted-foreground">قم بتخصيص هوية الموقع، النصوص، والألوان دون كتابة كود.</p>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>الهوية والنصوص</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">اسم المنصة</label>
                <Input value={settings.siteName} onChange={e => setSettings({...settings, siteName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">وصف مختصر (تحت الاسم)</label>
                <Input value={settings.siteDesc} onChange={e => setSettings({...settings, siteDesc: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">العنوان الرئيسي (Hero Title)</label>
              <Input value={settings.heroTitle} onChange={e => setSettings({...settings, heroTitle: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">النص الترحيبي (Hero Description)</label>
              <textarea 
                className="flex min-h-[80px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={settings.heroDesc} 
                onChange={e => setSettings({...settings, heroDesc: e.target.value})} 
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ألوان الموقع</CardTitle>
            <CardDescription>اختر الألوان التي تناسب هوية الكلية.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">اللون الأساسي (Primary)</label>
              <div className="flex gap-2">
                <Input type="color" className="w-12 h-10 p-1 cursor-pointer" value={settings.primaryColor} onChange={e => setSettings({...settings, primaryColor: e.target.value})} />
                <Input value={settings.primaryColor} onChange={e => setSettings({...settings, primaryColor: e.target.value})} dir="ltr" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">اللون الثانوي (Secondary)</label>
              <div className="flex gap-2">
                <Input type="color" className="w-12 h-10 p-1 cursor-pointer" value={settings.secondaryColor} onChange={e => setSettings({...settings, secondaryColor: e.target.value})} />
                <Input value={settings.secondaryColor} onChange={e => setSettings({...settings, secondaryColor: e.target.value})} dir="ltr" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">لون التمييز (Accent)</label>
              <div className="flex gap-2">
                <Input type="color" className="w-12 h-10 p-1 cursor-pointer" value={settings.accentColor} onChange={e => setSettings({...settings, accentColor: e.target.value})} />
                <Input value={settings.accentColor} onChange={e => setSettings({...settings, accentColor: e.target.value})} dir="ltr" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
        </Button>
      </form>
    </div>
  );
}




