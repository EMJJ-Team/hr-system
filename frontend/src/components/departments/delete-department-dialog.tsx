"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getUnitLabel, type DeletingTarget } from "./types";

type DeleteDepartmentDialogProps = {
  target: DeletingTarget | null;
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteDepartmentDialog({
  target,
  deleting,
  onClose,
  onConfirm,
}: DeleteDepartmentDialogProps) {
  return (
    <Dialog
      open={Boolean(target)}
      onOpenChange={(next) => {
        if (!next && !deleting) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle>
            {target
              ? `${getUnitLabel(target.dept.unitType, Boolean(target.dept.parentId))} устгах`
              : "Устгах"}
          </DialogTitle>
          <DialogDescription>
            {target
              ? target.descendantCount > 0
                ? `"${target.dept.name}"-ийг устгавал доторх ${target.descendantCount} дэд нэгж мөн хамт устах болно. Үргэлжлүүлэх үү?`
                : `"${target.dept.name}"-ийг устгахдаа итгэлтэй байна уу?`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={deleting} onClick={onClose}>
            Болих
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? "Устгаж байна…" : "Устгах"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
