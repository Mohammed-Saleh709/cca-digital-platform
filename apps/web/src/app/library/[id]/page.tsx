"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { ArrowRight, Download } from "lucide-react";
import type { Book } from "@/lib/firebase/models";

export default function BookReaderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBook = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, "books", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setBook({ id: docSnap.id, ...docSnap.data() } as Book);
        }
      } catch (error) {
        console.error("Error fetching book:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id]);

  if (loading) return <div className="flex h-screen items-center justify-center">جاري التحميل...</div>;
  if (!book) return <div className="flex h-screen items-center justify-center">الكتاب غير موجود</div>;

  return (
    <div className="flex flex-col h-screen bg-muted/30">
      <header className="flex items-center justify-between bg-background border-b p-4 shadow-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowRight className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-bold">{book.title}</h1>
            <p className="text-xs text-muted-foreground">{book.author}</p>
          </div>
        </div>
        <a href={book.fileUrl} target="_blank" rel="noopener noreferrer" download>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 ml-2" /> تحميل
          </Button>
        </a>
      </header>

      <main className="flex-1 p-4">
        <iframe 
          src={`${book.fileUrl}#toolbar=0`} 
          className="w-full h-full rounded-lg border-2 border-border shadow-sm bg-white"
          title={book.title}
        />
      </main>
    </div>
  );
}
