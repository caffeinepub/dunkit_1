import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import ChatPage from "./pages/ChatPage";
import LoginPage from "./pages/LoginPage";
import { getSession, seedUsers } from "./storage";

export default function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await seedUsers();
      const session = getSession();
      setUserId(session?.userId ?? null);
      setReady(true);
    })();
  }, []);

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground font-body text-sm">
            Loading DunkiT…
          </p>
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <>
        <LoginPage onLogin={setUserId} />
        <Toaster position="top-right" richColors />
      </>
    );
  }

  return (
    <>
      <ChatPage userId={userId} onLogout={() => setUserId(null)} />
      <Toaster position="top-right" richColors />
    </>
  );
}
