"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { db } from "@/lib/firebase/client";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Heart } from "lucide-react";
import { PublicLayout } from "@/components/layout/public-layout";
import type { Book, UserProfile } from "@/lib/firebase/models";

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [savedBooks, setSavedBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!user) return;
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) setUserData(userDoc.data() as UserProfile);

        const q = query(collection(db, "bookmarks"), where("userId", "==", user.uid));
        const bSnapshot = await getDocs(q);
        const bookIds = bSnapshot.docs.map(doc => doc.data().bookId as string);

        if (bookIds.length > 0) {
          const booksPromises = bookIds.map(id => getDoc(doc(db, "books", id)));
          const booksSnaps = await Promise.all(booksPromises);
          const booksData = booksSnaps
            .filter(snap => snap.exists())
            .map(snap => ({ id: snap.id, ...snap.data() } as Book));
          setSavedBooks(booksData);
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, [user]);

  if (authLoading || loading) return <PublicLayout><div className="p-8 text-center">جاري التحميل...</div></PublicLayout>;
  if (!user) return null;

  return (
    <PublicLayout>
      <div className="container mx-auto p-8 max-w-5xl">
        <div className="mb-8 flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-primary">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">{userData?.fullName || "طالب"}</h1>
            <p className="text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>معلومات الحساب</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between border-b pb-2">
                <span className="text-muted-foreground">الاسم:</span>
                <span className="font-medium">{userData?.fullName || "غير محدد"}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-muted-foreground">البريد الإلكتروني:</span>
                <span className="font-medium" dir="ltr">{user.email}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-muted-foreground">الدور:</span>
                <span className="font-medium">{userData?.role === "admin" ? "مدير النظام" : "طالب"}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500" /> 
                الكتب المفضلة ({savedBooks.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {savedBooks.length === 0 ? (
                <p className="text-muted-foreground text-sm">لم تقم بحفظ أي كتب بعد.</p>
              ) : (
                <ul className="space-y-3">
                  {savedBooks.map(book => (
                    <li key={book.id} className="flex items-center justify-between border-b pb-2">
                      <Link href={`/library/${book.id}`} className="hover:text-secondary font-medium">
                        {book.title}
                      </Link>
                      <span className="text-xs text-muted-foreground">{book.author}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
