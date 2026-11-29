"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

const defaultSettings = {
  siteName: "CCA Digital",
  siteDesc: "كلية المجتمع — عدن",
  heroTitle: "المكتبة الرقمية الذكية لكلية المجتمع عدن",
  heroDesc: "محتوى علمي منظم لكل تخصص ومستوى دراسي، مع مساعد أكاديمي ذكي يجيب من مصادر الكلية المعتمدة.",
  primaryColor: "#102a43", // كحلي
  secondaryColor: "#047857", // أخضر
  accentColor: "#d4a017", // ذهبي
};

const SettingsContext = createContext({ settings: defaultSettings, loading: true });

export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "settings", "general");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(prev => ({ ...prev, ...docSnap.data() }));
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {/* تطبيق الألوان ديناميكياً على كامل الموقع */}
      <style dangerouslySetInnerHTML={{
        __html: `
          :root {
            --primary: ${settings.primaryColor};
            --secondary: ${settings.secondaryColor};
            --accent: ${settings.accentColor};
          }
        `
      }} />
      {children}
    </SettingsContext.Provider>
  );
}
