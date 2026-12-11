"use client";

import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { NotificationsModal } from "@/components/notifications";

export function AppHeader() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-end gap-3 border-b border-border bg-background px-6">
      <ThemeToggle />
      <NotificationsModal />
      <UserMenu />
    </header>
  );
}
