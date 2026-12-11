"use client";

import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type CreateNotificationInput = {
  name: string;
  action: string;
  target: string;
  source: string;
  tab: "inbox" | "general" | "archived";
  actionable: boolean;
};

type Props = {
  onCreate: (input: CreateNotificationInput) => void;
};

export function CreateNotificationDialog({ onCreate }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [action, setAction] = useState("мэдэгдэл илгээсэн");
  const [target, setTarget] = useState("");
  const [source, setSource] = useState("HR System");
  const [tab, setTab] = useState<"inbox" | "general" | "archived">("inbox");
  const [actionable, setActionable] = useState(false);

  function reset() {
    setName("");
    setAction("мэдэгдэл илгээсэн");
    setTarget("");
    setSource("HR System");
    setTab("inbox");
    setActionable(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !target.trim()) return;
    onCreate({
      name: name.trim(),
      action: action.trim() || "мэдэгдэл илгээсэн",
      target: target.trim(),
      source: source.trim() || "HR System",
      tab,
      actionable,
    });
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        aria-label="Мэдэгдэл үүсгэх"
      >
        <Plus className="size-4" />
      </DialogTrigger>

      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle>Шинэ мэдэгдэл</DialogTitle>
          <DialogDescription>Хэрэглэгчдэд харагдах мэдэгдэл үүсгэнэ</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="n-name">Илгээгч / нэр</Label>
            <Input
              id="n-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Жишээ: Систем"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="n-action">Үйлдэл</Label>
            <Input
              id="n-action"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="мэдэгдэл илгээсэн"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="n-target">Объект / гарчиг</Label>
            <Input
              id="n-target"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="Жишээ: Цалингийн сануулга"
              required
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="n-source">Эх сурвалж</Label>
              <Input
                id="n-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="HR System"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="n-tab">Tab</Label>
              <select
                id="n-tab"
                value={tab}
                onChange={(e) => setTab(e.target.value as typeof tab)}
                className="h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none"
              >
                <option value="inbox">Inbox</option>
                <option value="general">Ерөнхий</option>
                <option value="archived">Архив</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-foreground/80">
            <input
              type="checkbox"
              checked={actionable}
              onChange={(e) => setActionable(e.target.checked)}
              className="size-4 accent-primary"
            />
            Accept / Decline товч харуулах
          </label>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <DialogClose
              render={
                <Button type="button" variant="outline" />
              }
            >
              Болих
            </DialogClose>
            <Button type="submit">
              Үүсгэх
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
