import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

// تأكد من تنزيل ملف serviceAccountKey.json ووضعه في جذر المشروع
const serviceAccountPath = path.resolve(process.cwd(), "serviceAccountKey.json");

if (!fs.existsSync(serviceAccountPath)) {
  console.error("❌ خطأ: لم يتم العثور على ملف serviceAccountKey.json في جذر المشروع.");
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

const departments = [
  { nameAr: "تقنية المعلومات", code: "IT", type: "diploma" },
  { nameAr: "برمجة الحاسوب", code: "CS", type: "diploma" },
  { nameAr: "هندسة الكمبيوتر والإلكترونيات", code: "CE", type: "diploma" },
  { nameAr: "الهندسة الإنشائية", code: "CIVIL", type: "diploma" },
  { nameAr: "تكنولوجيا السيارات", code: "AUTO", type: "diploma" },
  { nameAr: "تكنولوجيا التكييف والتبريد", code: "HVAC", type: "diploma" },
  { nameAr: "التصميم الجرافيكي", code: "GD", type: "diploma" },
  { nameAr: "الوسائط المتعددة", code: "MM", type: "diploma" },
  { nameAr: "المحاسبة", code: "ACC", type: "diploma" },
  { nameAr: "التسويق والإعلان", code: "MKT", type: "diploma" },
  { nameAr: "إدارة السياحة والضيافة", code: "THM", type: "diploma" },
  { nameAr: "هندسة الشبكات (CNET)", code: "CNET", type: "bachelor" },
  { nameAr: "إدارة نظم المعلومات (BIM)", code: "BIM", type: "bachelor" },
];

async function seedDatabase() {
  console.log("⏳ جاري إدخال البيانات...");
  const batch = db.batch();

  departments.forEach((dept) => {
    const docRef = db.collection("departments").doc();
    batch.set(docRef, {
      ...dept,
      status: "active",
      createdAt: new Date(),
    });
  });

  await batch.commit();
  console.log("✅ تم إدخال الأقسام بنجاح!");
  process.exit(0);
}

seedDatabase().catch(console.error);
