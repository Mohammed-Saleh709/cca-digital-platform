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
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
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
    const { bookId, fileUrl, title } = await req.json();
    const app = initAdmin();
    const db = getFirestore(app);

    const response = await fetch(fileUrl);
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
  } catch (error: any) {
    console.error("RAG Processing Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
