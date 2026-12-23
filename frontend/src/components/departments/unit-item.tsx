"use client";

import {
  Building2,
  ChevronDown,
  ChevronRight,
  FolderTree,
  Plus,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PositionItem } from "./position-item";
import type { DeletingTarget, DeptItem, UnitTreeNode, UserItem } from "./types";

type UnitItemProps = {
  node: UnitTreeNode;
  expanded: boolean;
  usersByDept: Map<string, UserItem[]>;
  assigning: boolean;
  onToggle: (id: string) => void;
  onCreatePosition: (unitId: string) => void;
  onOpenAssign: (dept: DeptItem) => void;
  onRemoveMember: (userId: string) => void;
  onDelete: (target: DeletingTarget) => void;
};

export function UnitItem({
  node,
  expanded,
  usersByDept,
  assigning,
  onToggle,
  onCreatePosition,
  onOpenAssign,
  onRemoveMember,
  onDelete,
}: UnitItemProps) {
  const { unit, positions } = node;
  const isTasag = unit.unitType === "TASAG";

  return (
    <div>
      <div className="flex items-center justify-between gap-2 px-4 py-2 pl-9 hover:bg-muted/40">
        <button
          type="button"
          onClick={() => onToggle(unit.id)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          {expanded ? (
            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          {isTasag ? (
            <FolderTree className="size-3.5 shrink-0 text-muted-foreground" />
          ) : (
            <Building2 className="size-3.5 shrink-0 text-primary/80" />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-xs font-semibold text-foreground">
                {unit.name}
              </span>
              <Badge
                variant={isTasag ? "secondary" : "default"}
                className="h-4 shrink-0 px-1.5 text-[10px]"
              >
                {isTasag ? "Тасаг" : "Алба"}
              </Badge>
              <Badge
                variant="outline"
                className="h-4 shrink-0 px-1.5 text-[10px] font-normal"
              >
                {positions.length} албан тушаал
              </Badge>
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-6 px-2 text-[11px]"
            onClick={() => onCreatePosition(unit.id)}
          >
            <Plus className="size-3" />
            Албан тушаал
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
            onClick={() =>
              onDelete({ dept: unit, descendantCount: positions.length })
            }
            aria-label={`${unit.name} устгах`}
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </div>

      {expanded ? (
        <ul className="divide-y divide-border/50 border-t border-border/50 bg-muted/25">
          {positions.length === 0 ? (
            <li className="px-4 py-1.5 pl-16 text-xs text-muted-foreground">
              Албан тушаал бүртгэгдээгүй байна
            </li>
          ) : (
            positions.map((pos) => (
              <PositionItem
                key={pos.id}
                position={pos}
                members={usersByDept.get(pos.id) ?? []}
                assigning={assigning}
                onOpenAssign={onOpenAssign}
                onRemoveMember={onRemoveMember}
                onDelete={(dept) => onDelete({ dept, descendantCount: 0 })}
              />
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
