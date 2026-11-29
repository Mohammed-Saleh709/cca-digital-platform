import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/20 p-4 text-center">
      <div className="mb-6 grid h-24 w-24 place-items-center rounded-full bg-primary/10 text-primary">
        <FileQuestion className="h-12 w-12" />
      </div>
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <h2 className="text-2xl font-semibold mb-4">الصفحة غير موجودة</h2>
      <p className="text-muted-foreground mb-8 max-w-md">
        عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها أو حذفها.
      </p>
      <Link href="/">
        <Button size="lg">العودة للصفحة الرئيسية</Button>
      </Link>
    </div>
  );
}
