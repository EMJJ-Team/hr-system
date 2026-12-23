"use client";

import { ChevronDown, ChevronRight, Compass, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UnitItem } from "./unit-item";
import type { DeletingTarget, DeptItem, DirectionTreeNode, UserItem } from "./types";

type DirectionItemProps = {
  node: DirectionTreeNode;
  isSearching: boolean;
  openKeys: Record<string, boolean>;
  usersByDept: Map<string, UserItem[]>;
  assigning: boolean;
  onToggle: (id: string) => void;
  onCreateUnit: (directionId: string) => void;
  onCreatePosition: (unitId: string) => void;
  onOpenAssign: (dept: DeptItem) => void;
  onRemoveMember: (userId: string) => void;
  onDelete: (target: DeletingTarget) => void;
};

export function DirectionItem({
  node,
  isSearching,
  openKeys,
  usersByDept,
  assigning,
  onToggle,
  onCreateUnit,
  onCreatePosition,
  onOpenAssign,
  onRemoveMember,
  onDelete,
}: DirectionItemProps) {
  const { dir, units } = node;
  const dirExpanded = isSearching ? true : (openKeys[dir.id] ?? false);
  const dirDescendantCount =
    units.length + units.reduce((sum, u) => sum + u.positions.length, 0);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-muted/40">
        <button
          type="button"
          onClick={() => onToggle(dir.id)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          {dirExpanded ? (
            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <Compass className="size-3.5 shrink-0 text-primary" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-foreground">
                {dir.name}
              </span>
              <Badge variant="secondary" className="h-5 shrink-0 px-1.5 text-[10px]">
                {units.length} нэгж
              </Badge>
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => onCreateUnit(dir.id)}
          >
            <Plus className="size-3" />
            Алба / Тасаг
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
            onClick={() =>
              onDelete({ dept: dir, descendantCount: dirDescendantCount })
            }
            aria-label={`${dir.name} устгах`}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {dirExpanded ? (
        <div className="divide-y divide-border/60 border-t border-border/60 bg-muted/15">
          {units.length === 0 ? (
            <div className="px-4 py-2 pl-11 text-xs text-muted-foreground">
              Алба эсвэл тасаг бүртгэгдээгүй байна
            </div>
          ) : (
            units.map((unitNode) => (
              <UnitItem
                key={unitNode.unit.id}
                node={unitNode}
                expanded={isSearching ? true : (openKeys[unitNode.unit.id] ?? false)}
                usersByDept={usersByDept}
                assigning={assigning}
                onToggle={onToggle}
                onCreatePosition={onCreatePosition}
                onOpenAssign={onOpenAssign}
                onRemoveMember={onRemoveMember}
                onDelete={onDelete}
              />
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
