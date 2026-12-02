import { NextRequest, NextResponse } from "next/server";
import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

function initAdmin() {
  if (getApps().length > 0) return getApp();
  let serviceAccount;
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const configured = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    try {
      serviceAccount = JSON.parse(configured);
    } catch {
      serviceAccount = JSON.parse(Buffer.from(configured, "base64").toString("utf8"));
    }
  } else {
    let accountPath = path.resolve(process.cwd(), "serviceAccountKey.json");
    if (!fs.existsSync(accountPath)) accountPath = path.resolve(process.cwd(), "../../serviceAccountKey.json");
    if (fs.existsSync(accountPath)) serviceAccount = JSON.parse(fs.readFileSync(accountPath, "utf8"));
  }
  if (!serviceAccount) throw new Error("مفتاح الخدمة غير موجود.");
  return initializeApp({ credential: cert(serviceAccount) });
}

export async function GET(req: NextRequest) {
  const courseId = req.nextUrl.searchParams.get("courseId");
  if (!courseId) return NextResponse.json({ error: "المقرر مطلوب." }, { status: 400 });

  try {
    const db = getFirestore(initAdmin());
    const snapshot = await db.collection("questions").where("courseId", "==", courseId).limit(20).get();
    const questions = snapshot.docs.map((document) => {
      const data = document.data();
      return {
        id: document.id,
        courseId: data.courseId,
        questionText: data.questionText,
        options: Array.isArray(data.options) ? data.options : [],
      };
    });
    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Exam API Error:", error);
    return NextResponse.json({ error: "تعذر تحميل أسئلة الاختبار." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
      const body = await req.json() as { courseId?: string; answers?: Record<string, number> };
      if (!body.courseId || typeof body.answers !== "object" || body.answers === null) {
        return NextResponse.json({ error: "بيانات الاختبار غير صالحة." }, { status: 400 });
      }

      const db = getFirestore(initAdmin());
      const snapshot = await db.collection("questions").where("courseId", "==", body.courseId).get();
      let score = 0;
      let total = 0;
      snapshot.forEach((document) => {
        if (Object.prototype.hasOwnProperty.call(body.answers, document.id)) {
          total += 1;
          const data = document.data();
          if (body.answers![document.id] === data.correctAnswer) score += 1;
        }
      });

      return NextResponse.json({ score, total });
  } catch (error) {
    console.error("Exam Evaluation Error:", error);
    return NextResponse.json({ error: "تعذر تقييم الاختبار." }, { status: 500 });
  }
}
