import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
const requestLimits = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: Request, uid: string) {
  const forwarded = req.headers.get("x-forwarded-for");
  return `${uid}:${forwarded?.split(",")[0]?.trim() || "unknown"}`;
}

function isRateLimited(key: string) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const current = requestLimits.get(key);
  if (!current || current.resetAt <= now) {
    requestLimits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (current.count >= 12) return true;
  current.count += 1;
  return false;
}

type ChatMessage = { role: "user" | "assistant"; content: string };

function isChatRequest(value: unknown): value is { messages: ChatMessage[] } {
  if (typeof value !== "object" || value === null || !("messages" in value) || !Array.isArray(value.messages)) {
    return false;
  }

  return value.messages.every(
    (message): message is ChatMessage =>
      typeof message === "object" &&
      message !== null &&
      "role" in message &&
      (message.role === "user" || message.role === "assistant") &&
      "content" in message &&
      typeof message.content === "string",
  );
}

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

export async function POST(req: Request) {
  try {
    const authorization = req.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "يجب تسجيل الدخول لاستخدام المساعد الذكي." }, { status: 401 });
    }

    const app = initAdmin();
    const { getAuth } = await import("firebase-admin/auth");
    const decoded = await getAuth(app).verifyIdToken(authorization.slice("Bearer ".length));
    if (isRateLimited(getClientKey(req, decoded.uid))) {
      return NextResponse.json({ error: "تم تجاوز حد الاستخدام المؤقت. حاول بعد دقيقة." }, { status: 429 });
    }

    const body: unknown = await req.json();
    if (!isChatRequest(body) || body.messages.length === 0) {
      return NextResponse.json({ error: "قائمة الرسائل غير صالحة." }, { status: 400 });
    }

    const { messages } = body;
    const lastMessage = messages[messages.length - 1].content;
    let context = "";

    try {
      const app = initAdmin();
      if (app) {
        const db = getFirestore(app);
        const embeddingResponse = await ai.models.embedContent({
          model: "gemini-embedding-001",
          contents: [{ role: "user", parts: [{ text: lastMessage }] }],
          config: { outputDimensionality: 768 } 
        });
        
        const queryEmbedding = embeddingResponse.embeddings?.[0]?.values;
        if (!queryEmbedding) throw new Error("Failed to generate embedding");

        const chunksRef = db.collection("book_chunks");
        const vectorQuery = chunksRef.findNearest({
          vectorField: "embedding",
          queryVector: queryEmbedding,
          limit: 3,
          distanceMeasure: "COSINE",
        });

        const snapshot = await vectorQuery.get();
        if (!snapshot.empty) {
          context = "\n\n[المعلومات المستخرجة من كتب الكلية]:\n";
          snapshot.forEach(doc => {
            context += `--- من كتاب (${doc.data().bookTitle}) ---\n${doc.data().content}\n\n`;
          });
        }
      }
    } catch (ragError) {
      console.error("🚨 خطأ تفصيلي في RAG:", ragError);
    }

    const rawHistory = messages.slice(0, -1);
    const firstUserIndex = rawHistory.findIndex(msg => msg.role === "user");
    const validHistory = firstUserIndex >= 0 ? rawHistory.slice(firstUserIndex) : [];
    
    const history = validHistory.map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const systemInstruction = `أنت المساعد الأكاديمي الذكي لـ CCA Digital (كلية المجتمع عدن).
${context ? 'لديك المصادر التالية من مكتبة الكلية، استخدمها للإجابة:\n' + context : 'لم يتم العثور على مصادر في المكتبة بخصوص هذا السؤال.'}
إذا لم تكن المعلومات موجودة في المصادر، قل بوضوح أنك لم تجدها في المكتبة وقدّم إجابة عامة.
تذكر سياق المحادثة السابقة.`;

    const chat = ai.chats.create({
      model: "gemini-3.5-flash-lite",
      history: history,
      config: { systemInstruction },
    });

    const result = await chat.sendMessage({ message: lastMessage });
    return NextResponse.json({ role: "assistant", content: result.text });

  } catch (error) {
    console.error("Chat Error:", error);
    return NextResponse.json({ role: "assistant", content: "عذراً، حدث خطأ. يرجى المحاولة لاحقاً." }, { status: 500 });
  }
}
