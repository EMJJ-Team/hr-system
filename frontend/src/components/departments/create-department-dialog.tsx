"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ChildUnitType, DeptItem, FormState } from "./types";

type CreateDepartmentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: FormState;
  setForm: (next: FormState) => void;
  parentDept: DeptItem | null;
  creating: boolean;
  onSubmit: (e: FormEvent) => void;
};

export function CreateDepartmentDialog({
  open,
  onOpenChange,
  form,
  setForm,
  parentDept,
  creating,
  onSubmit,
}: CreateDepartmentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg" showCloseButton>
        <DialogHeader>
          <DialogTitle>
            {form.kind === "DIRECTION"
              ? "Шинэ чиглэл үүсгэх"
              : form.kind === "UNIT"
                ? "Шинэ алба / тасаг нэмэх"
                : "Шинэ албан тушаал нэмэх"}
          </DialogTitle>
          <DialogDescription>
            {form.kind === "DIRECTION"
              ? "Шинэ чиглэлийн нэрийг оруулна уу"
              : form.kind === "UNIT" && parentDept
                ? `"${parentDept.name}" чиглэлд хамаарах алба эсвэл тасгийн мэдээллийг оруулна уу`
                : parentDept
                  ? `"${parentDept.name}" нэгжид хамаарах албан тушаалын нэрийг оруулна уу`
                  : ""}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          {form.kind === "UNIT" ? (
            <div className="grid gap-2">
              <Label htmlFor="dept-unit-type">Төрөл</Label>
              <select
                id="dept-unit-type"
                value={form.unitType}
                onChange={(e) =>
                  setForm({ ...form, unitType: e.target.value as ChildUnitType })
                }
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="ALBA">Алба</option>
                <option value="TASAG">Тасаг</option>
              </select>
            </div>
          ) : null}

          <div className="grid gap-2">
            <Label htmlFor="dept-name">
              {form.kind === "DIRECTION"
                ? "Чиглэлийн нэр"
                : form.kind === "POSITION"
                  ? "Албан тушаалын нэр"
                  : form.unitType === "TASAG"
                    ? "Тасгийн нэр"
                    : "Албаны нэр"}
            </Label>
            <Input
              id="dept-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={
                form.kind === "DIRECTION"
                  ? "Жишээ: Үйл ажиллагааны чиглэл"
                  : form.kind === "POSITION"
                    ? "Жишээ: Ахлах мэргэжилтэн"
                    : form.unitType === "TASAG"
                      ? "Жишээ: Бүрдүүлэлтийн тасаг"
                      : "Жишээ: Хүний нөөцийн алба"
              }
              required
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Болих
            </DialogClose>
            <Button type="submit" disabled={creating}>
              {creating ? "Үүсгэж байна…" : "Үүсгэх"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
