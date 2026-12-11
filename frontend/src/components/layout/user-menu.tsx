"use client";

import { useRouter } from "next/navigation";
import { useApolloClient } from "@apollo/client";
import { LogOut, UserRound } from "lucide-react";
import { useMeQuery } from "@/generated";
import { useAuth } from "@/providers/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserMenu() {
  const router = useRouter();
  const client = useApolloClient();
  const { logout } = useAuth();
  const { data } = useMeQuery();
  const me = data?.me;

  const initials = me?.name
    ? me.name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  async function onLogout() {
    logout();
    await client.clearStore();
    router.push("/login");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-accent"
        aria-label="Хэрэглэгчийн цэс"
      >
        <Avatar className="size-8">
          <AvatarFallback className="bg-primary text-xs text-primary-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-[140px] truncate text-sm font-medium sm:inline">
          {me?.name ?? "…"}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-medium">{me?.name ?? "…"}</p>
          <p className="truncate text-xs text-muted-foreground">{me?.email ?? ""}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/profile")}>
          <UserRound className="size-4" />
          Профайл
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} variant="destructive">
          <LogOut className="size-4" />
          Гарах
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
