"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { DeptItem, UserItem } from "./types";

type AssignUserDialogProps = {
  dept: DeptItem | null;
  users: UserItem[];
  deptById: Map<string, DeptItem>;
  assigning: boolean;
  onClose: () => void;
  onAssign: (userId: string, departmentId: string | null) => void;
};

export function AssignUserDialog({
  dept,
  users,
  deptById,
  assigning,
  onClose,
  onAssign,
}: AssignUserDialogProps) {
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <Dialog
      open={Boolean(dept)}
      onOpenChange={(next) => {
        if (!next && !assigning) {
          setSearch("");
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle>Албан тушаалд ажилтан нэмэх</DialogTitle>
          <DialogDescription>
            {dept ? `"${dept.name}" албан тушаалд харьяалагдах ажилтнуудыг сонгоно уу` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ажилтны нэр, и-мэйлээр хайх…"
            className="h-8 text-sm"
          />

          <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-lg border border-border">
            {filteredUsers.length === 0 ? (
              <li className="px-3 py-6 text-center text-xs text-muted-foreground">
                Ажилтан олдсонгүй
              </li>
            ) : (
              filteredUsers.map((u) => {
                const inThisDept = Boolean(dept && u.departmentId === dept.id);
                const otherDeptName =
                  !inThisDept && u.departmentId ? deptById.get(u.departmentId)?.name : null;

                return (
                  <li
                    key={u.id}
                    className="flex items-center justify-between gap-2 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-foreground">{u.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {u.email}
                        {otherDeptName ? ` · ${otherDeptName}` : ""}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={inThisDept ? "outline" : "default"}
                      disabled={assigning}
                      className="h-7 shrink-0 px-2.5 text-xs"
                      onClick={() => onAssign(u.id, inThisDept ? null : (dept?.id ?? null))}
                    >
                      {inThisDept ? "Хасах" : "Нэмэх"}
                    </Button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
