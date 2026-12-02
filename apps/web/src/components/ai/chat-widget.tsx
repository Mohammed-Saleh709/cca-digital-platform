"use client";

import { useState, useRef, useEffect } from "react";
import { X, Send, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/auth-provider";

type Message = { role: "user" | "assistant"; content: string };

export function ChatWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "مرحباً! أنا المساعد الأكاديمي الذكي لـ CCA Digital. كيف يمكنني مساعدتك في دراستك اليوم؟" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    if (!user) {
      setMessages((prev) => [...prev, { role: "assistant", content: "يرجى تسجيل الدخول أولاً حتى تتمكن من استخدام المساعد الأكاديمي." }]);
      return;
    }

    const userMessage = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ messages: [...messages, { role: "user", content: userMessage }] }),
      });
      const data = await res.json();
      
      setMessages((prev) => [...prev, { role: "assistant", content: data.content }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "عذراً، حدث خطأ. يرجى المحاولة لاحقاً." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* الزر العائم */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition-all duration-300 hover:scale-110",
          isOpen ? "scale-0 opacity-0" : "scale-100 opacity-100"
        )}
        aria-label="فتح المساعد الذكي"
      >
        <Sparkles className="h-6 w-6" />
      </button>

      {/* نافذة الدردشة */}
      <div
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden bg-background shadow-2xl transition-all duration-300 ease-in-out",
          // الجوال: شاشة كاملة
          "inset-0 w-full h-[100dvh] rounded-none",
          // الكمبيوتر: نافذة عائمة ديناميكية لا تخرج عن الشاشة
          "sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[420px] sm:h-[80vh] sm:max-h-[650px] sm:rounded-2xl sm:border sm:border-border",
          // حركة الفتح
          isOpen ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0 pointer-events-none"
        )}
      >
        {/* رأس النافذة - تمت إضافة مساحة آمنة أعلى الرأس */}
        <div className="flex items-center justify-between bg-primary px-4 py-4 pt-[calc(env(safe-area-inset-top)+1rem)] sm:pt-4 text-primary-foreground shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-white/10">
              <Sparkles className="h-5 w-5 text-gold-400" />
            </div>
            <div>
              <h3 className="font-bold text-base">المساعد الأكاديمي</h3>
              <div className="flex items-center gap-1.5 text-xs text-primary-foreground/80">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                متصل الآن
              </div>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)} 
            className="rounded-full p-2 hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* منطقة الرسائل */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
          {messages.map((msg, idx) => (
            <div key={idx} className={cn("flex gap-3 text-sm", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
              <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm", msg.role === "user" ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground")}>
                {msg.role === "user" ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </div>
              <div className={cn("rounded-2xl px-4 py-2.5 max-w-[85%] leading-relaxed shadow-sm", msg.role === "user" ? "bg-secondary text-secondary-foreground rounded-tr-sm" : "bg-background border border-border rounded-tl-sm")}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3 text-sm">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                <Sparkles className="h-4 w-4 animate-pulse" />
              </div>
              <div className="rounded-2xl px-4 py-3 bg-background border border-border rounded-tl-sm flex items-center gap-1 shadow-sm">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-2" />
        </div>

        {/* حقل الإدخال - مساحة آمنة أسفل الشاشة للجوال */}
        <div className="border-t border-border bg-background p-3 sm:p-4 shrink-0 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-4">
          <form onSubmit={handleSend} className="flex gap-2 relative">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك هنا..."
              className="flex-1 rounded-full bg-muted/50 border-transparent focus-visible:ring-2 focus-visible:ring-primary/50 px-4 h-11"
              disabled={isLoading}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="rounded-full h-11 w-11 shrink-0 shadow-md transition-transform hover:scale-105"
              disabled={isLoading || !input.trim()}
            >
              <Send className="h-4 w-4 ml-0.5" />
            </Button>
          </form>
        </div>
      </div>
    </>
  );
}
