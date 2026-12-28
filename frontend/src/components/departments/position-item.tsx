"use client";

import Link from "next/link";
import { Briefcase, Trash2, UserPlus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DeptItem, UserItem } from "./types";

type PositionItemProps = {
  position: DeptItem;
  members: UserItem[];
  assigning: boolean;
  onOpenAssign: (dept: DeptItem) => void;
  onRemoveMember: (userId: string) => void;
  onDelete: (dept: DeptItem) => void;
};

export function PositionItem({
  position,
  members,
  assigning,
  onOpenAssign,
  onRemoveMember,
  onDelete,
}: PositionItemProps) {
  return (
    <li className="px-4 py-2 pl-16">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Briefcase className="size-3 shrink-0 text-muted-foreground" />
          <div className="min-w-0">
            <span className="truncate text-xs font-medium text-foreground">
              {position.name}
            </span>
            <Badge
              variant="outline"
              className="ml-2 h-4 px-1.5 text-[10px] font-normal"
            >
              {members.length} ажилтан
            </Badge>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-6 px-2 text-[11px]"
            onClick={() => onOpenAssign(position)}
          >
            <UserPlus className="size-3" />
            Ажилтан
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 w-6 shrink-0 p-0 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(position)}
            aria-label={`${position.name} устгах`}
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </div>

      {members.length > 0 ? (
        <ul className="mt-1.5 ml-1.5 divide-y divide-border/40 border-l border-border/60 pl-4">
          {members.map((m) => (
            <li
              key={m.id}
              className="flex items-center justify-between gap-2 py-1 text-xs text-foreground"
            >
              <Link
                href={`/users/${m.id}`}
                className="group flex min-w-0 items-center gap-2"
              >
                <span className="truncate font-normal group-hover:text-primary group-hover:underline">
                  {m.name}
                </span>
                <span className="hidden truncate text-[11px] text-muted-foreground sm:inline">
                  {m.email}
                </span>
              </Link>
              <button
                type="button"
                disabled={assigning}
                onClick={() => onRemoveMember(m.id)}
                className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-destructive"
                aria-label={`${m.name}-ийг хасах`}
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
