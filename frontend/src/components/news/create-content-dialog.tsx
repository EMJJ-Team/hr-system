"use client";

import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "react-toastify";
import { useContent, type ContentKind } from "@/providers/content-provider";
import type { NotificationTab } from "@/lib/mock-notifications";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Props = {
  defaultKind?: ContentKind;
  triggerLabel?: string;
};

export function CreateContentDialog({
  defaultKind = "news",
  triggerLabel = "Үүсгэх",
}: Props) {
  const { addNews, addNotification } = useContent();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<ContentKind>(defaultKind);

  // News fields
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Ерөнхий");
  const [author, setAuthor] = useState("Админ");
  const [pinned, setPinned] = useState(false);

  // Notification fields
  const [name, setName] = useState("Систем");
  const [action, setAction] = useState("мэдэгдэл илгээсэн");
  const [target, setTarget] = useState("");
  const [source, setSource] = useState("HR System");
  const [tab, setTab] = useState<NotificationTab>("inbox");
  const [actionable, setActionable] = useState(false);

  function reset() {
    setKind(defaultKind);
    setTitle("");
    setSummary("");
    setBody("");
    setCategory("Ерөнхий");
    setAuthor("Админ");
    setPinned(false);
    setName("Систем");
    setAction("мэдэгдэл илгээсэн");
    setTarget("");
    setSource("HR System");
    setTab("inbox");
    setActionable(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (kind === "news") {
      if (!title.trim() || !summary.trim() || !body.trim()) return;
      addNews({ title, summary, body, category, author, pinned });
      toast.success("Мэдээлэл нэмэгдлээ");
    } else {
      if (!target.trim()) return;
      addNotification({ name, action, target, source, tab, actionable });
    }
    setOpen(false);
    reset();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
        else setKind(defaultKind);
      }}
    >
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        {triggerLabel}
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg" showCloseButton>
        <DialogHeader>
          <DialogTitle>Шинэ үүсгэх</DialogTitle>
          <DialogDescription>
            Мэдээлэл эсвэл мэдэгдэл сонгоод бөглөнө үү
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-muted p-1">
          <button
            type="button"
            onClick={() => setKind("news")}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors",
              kind === "news"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            Мэдээлэл
          </button>
          <button
            type="button"
            onClick={() => setKind("notification")}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors",
              kind === "notification"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            Мэдэгдэл
          </button>
        </div>

        <form onSubmit={onSubmit} className="grid gap-4">
          {kind === "news" ? (
            <>
              <div className="grid gap-2">
                <Label htmlFor="news-title">Гарчиг</Label>
                <Input
                  id="news-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Жишээ: Өнөөдрийн зарлал"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="news-summary">Товч агуулга</Label>
                <Input
                  id="news-summary"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Нэг өгүүлбэрээр"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="news-body">Дэлгэрэнгүй</Label>
                <Textarea
                  id="news-body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Мэдээллийн бүрэн агуулга…"
                  rows={4}
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="news-category">Ангилал</Label>
                  <Input
                    id="news-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="news-author">Зохиогч</Label>
                  <Input
                    id="news-author"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-foreground/80">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="size-4 accent-primary"
                />
                Онцлох мэдээлэл
              </label>
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="notif-name">Илгээгч</Label>
                  <Input
                    id="notif-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="notif-action">Үйлдэл</Label>
                  <Input
                    id="notif-action"
                    value={action}
                    onChange={(e) => setAction(e.target.value)}
                    placeholder="мэдэгдэл илгээсэн"
                    required
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notif-target">Объект / сэдэв</Label>
                <Input
                  id="notif-target"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="Жишээ: Цалингийн тайлан"
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="notif-source">Эх сурвалж</Label>
                  <Input
                    id="notif-source"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="notif-tab">Хавтас</Label>
                  <select
                    id="notif-tab"
                    value={tab}
                    onChange={(e) => setTab(e.target.value as NotificationTab)}
                    className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none"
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
            </>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Болих
            </DialogClose>
            <Button type="submit">
              {kind === "news" ? "Мэдээлэл үүсгэх" : "Мэдэгдэл үүсгэх"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
