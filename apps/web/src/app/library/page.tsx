"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { collection, getDocs, doc, setDoc, deleteDoc, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/components/auth/auth-provider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookOpen, Search, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { PublicLayout } from "@/components/layout/public-layout";
import type { Book } from "@/lib/firebase/models";

export default function LibraryPage() {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchBooksAndBookmarks = async () => {
      try {
        const snapshot = await getDocs(collection(db, "books"));
        setBooks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book)));

        if (user) {
          const q = query(collection(db, "bookmarks"), where("userId", "==", user.uid));
          const bSnapshot = await getDocs(q);
          setBookmarkedIds(bSnapshot.docs.map(doc => doc.data().bookId as string));
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBooksAndBookmarks();
  }, [user]);

  const toggleBookmark = async (bookId: string) => {
    if (!user) return alert("يرجى تسجيل الدخول أولاً لحفظ الكتب.");
    
    const bookmarkId = `${user.uid}_${bookId}`;
    
    try {
      if (bookmarkedIds.includes(bookId)) {
        await deleteDoc(doc(db, "bookmarks", bookmarkId));
        setBookmarkedIds(prev => prev.filter(id => id !== bookId));
      } else {
        await setDoc(doc(db, "bookmarks", bookmarkId), {
          userId: user.uid,
          bookId: bookId,
          createdAt: new Date()
        });
        setBookmarkedIds(prev => [...prev, bookId]);
      }
    } catch (error) {
      console.error("Bookmark error:", error);
    }
  };

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (book.author && book.author.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <PublicLayout>
      <div className="container mx-auto p-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">المكتبة الرقمية</h1>
              <p className="text-muted-foreground">تصفح واقرأ الكتب المتاحة</p>
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="ابحث عن كتاب أو مؤلف..." 
              className="pl-3 pr-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p>جاري تحميل الكتب...</p>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center p-12 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">لا توجد كتب مطابقة لبحثك.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book) => (
              <Card key={book.id} className="hover:shadow-lg transition-shadow flex flex-col">
                <CardHeader className="flex-1">
                  <div className="flex justify-between items-start">
                    <BookOpen className="h-8 w-8 text-primary/50" />
                    <button 
                      onClick={() => toggleBookmark(book.id)}
                      className={cn("p-2 rounded-full transition-colors", bookmarkedIds.includes(book.id) ? "text-red-500 bg-red-50" : "text-muted-foreground hover:bg-muted")}
                    >
                      <Heart className={cn("h-5 w-5", bookmarkedIds.includes(book.id) && "fill-current")} />
                    </button>
                  </div>
                  <CardTitle className="mt-2">{book.title}</CardTitle>
                  <CardDescription>{book.author || "مؤلف غير معروف"}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={`/library/${book.id}`}>
                    <Button className="w-full">قراءة الكتاب</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
