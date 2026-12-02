import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";
import { extractText, getDocumentProxy } from "unpdf";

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
    let serviceAccountPath = path.resolve(process.cwd(), "serviceAccountKey.json");
    if (!fs.existsSync(serviceAccountPath)) {
      serviceAccountPath = path.resolve(process.cwd(), "../../serviceAccountKey.json");
    }
    if (fs.existsSync(serviceAccountPath)) {
      serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    }
  }

  if (!serviceAccount) throw new Error("مفتاح الخدمة (Service Account) غير موجود.");
  return initializeApp({ credential: cert(serviceAccount) });
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function POST(req: Request) {
  try {
    const authorization = req.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "يجب تسجيل الدخول." }, { status: 401 });
    }

    const app = initAdmin();
    const { getAuth } = await import("firebase-admin/auth");
    const decoded = await getAuth(app).verifyIdToken(authorization.slice("Bearer ".length));
    const db = getFirestore(app);
    const userDoc = await db.collection("users").doc(decoded.uid).get();
    if (!userDoc.exists || userDoc.data()?.role !== "admin") {
      return NextResponse.json({ error: "هذه العملية متاحة للمديرين فقط." }, { status: 403 });
    }

    const { bookId, fileUrl, title } = await req.json();
    if (
      typeof bookId !== "string" ||
      typeof fileUrl !== "string" ||
      typeof title !== "string" ||
      !/^https:\/\/firebasestorage\.googleapis\.com\//.test(fileUrl)
    ) {
      return NextResponse.json({ error: "بيانات الكتاب غير صالحة." }, { status: 400 });
    }

    const response = await fetch(fileUrl);
    if (!response.ok) {
      return NextResponse.json({ error: "تعذر الوصول إلى ملف الكتاب." }, { status: 422 });
    }
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const pdf = await getDocumentProxy(uint8Array);
    const { text } = await extractText(pdf, { mergePages: true });
    const textString = Array.isArray(text) ? text.join("\n") : text;

    const chunkSize = 1000;
    const overlap = 200;
    const chunks = [];
    for (let i = 0; i < textString.length; i += chunkSize - overlap) {
      chunks.push(textString.substring(i, i + chunkSize));
    }

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const embeddingResponse = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: [{ role: "user", parts: [{ text: chunk }] }],
        config: { outputDimensionality: 768 } 
      });
      
      const embedding = embeddingResponse.embeddings?.[0]?.values;
      if (!embedding) throw new Error("Failed to generate embedding for chunk");

      await db.collection("book_chunks").add({
        bookId,
        bookTitle: title,
        content: chunk,
        chunkIndex: i,
        embedding: embedding,
        createdAt: new Date(),
      });
    }
    return NextResponse.json({ success: true, chunks: chunks.length });
  } catch (error) {
    console.error("RAG Processing Error:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "تعذرت معالجة ملف الكتاب.",
    }, { status: 500 });
  }
}
