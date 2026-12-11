"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { AppHeader, AppSidebar } from "@/components/layout";


export default function MainLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, ready } = useAuth();

  useEffect(() => {
    if (ready && !isAuthenticated) router.replace("/login");
  }, [ready, isAuthenticated, router]);

  if (!ready) {
    return (
      <div className="flex min-h-svh bg-background">
        <main className="flex-1 overflow-auto p-6">
          <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
            Loading…
          </div>
          <div className="hidden" aria-hidden>
            {children}
          </div>
        </main>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-svh bg-background">
        <main className="flex-1 overflow-auto p-6">
          <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
            Redirecting…
          </div>
          <div className="hidden" aria-hidden>
            {children}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
