"use client";

import { useMemo, useState } from "react";
import { Check, ClipboardCheck, ShoppingCart, FilePenLine, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ApprovalKind = "request" | "order";

type ApprovalItem = {
  id: string;
  kind: ApprovalKind;
  title: string;
  requester: string;
  department: string;
  createdAt: string;
  note: string;
};

const initialItems: ApprovalItem[] = [
  {
    id: "apr-1",
    kind: "request",
    title: "Чөлөө авах хүсэлт (2 өдөр)",
    requester: "Бат-Эрдэнэ Т.",
    department: "Борлуулалтын хэлтэс",
    createdAt: "2026-05-08",
    note: "Гэр бүлийн шалтгаантай",
  },
  {
    id: "apr-2",
    kind: "order",
    title: "Ажлын хэрэгслийн захиалга",
    requester: "Оюунчимэг С.",
    department: "Санхүүгийн алба",
    createdAt: "2026-05-08",
    note: "Принтер, цаас, бэх",
  },
  {
    id: "apr-3",
    kind: "request",
    title: "Албан томилолт — Дархан",
    requester: "Гантулга Б.",
    department: "Мэдээллийн технологийн хэлтэс",
    createdAt: "2026-05-07",
    note: "Серверийн засвар үйлчилгээ",
  },
];

export function ApprovalsPanel() {
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<"all" | ApprovalKind>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.kind === filter);
  }, [items, filter]);

  const requestCount = items.filter((i) => i.kind === "request").length;
  const orderCount = items.filter((i) => i.kind === "order").length;

  function decide(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Батлах</h1>
        <p className="text-sm text-muted-foreground">
          Хүлээгдэж буй хүсэлт, захиалгыг нэг дор батална
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Нийт хүлээгдэж буй</CardDescription>
            <CardTitle className="text-2xl">{items.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Хүсэлт</CardDescription>
            <CardTitle className="text-2xl">{requestCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Захиалга</CardDescription>
            <CardTitle className="text-2xl">{orderCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "Бүгд" },
            { key: "request", label: "Хүсэлт" },
            { key: "order", label: "Захиалга" },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.key}
            type="button"
            size="sm"
            variant={filter === tab.key ? "default" : "outline"}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardCheck className="size-4 text-primary" />
            Батлах жагсаалт
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-border">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-foreground">{item.title}</p>
                    <Badge
                      variant="secondary"
                      className={cn(
                        "font-normal",
                        item.kind === "order" && "bg-primary/10 text-primary"
                      )}
                    >
                      {item.kind === "request" ? (
                        <span className="inline-flex items-center gap-1">
                          <FilePenLine className="size-3" />
                          Хүсэлт
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <ShoppingCart className="size-3" />
                          Захиалга
                        </span>
                      )}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.note}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.requester} · {item.department} · {item.createdAt}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => decide(item.id)}
                  >
                    <X className="size-3.5" />
                    Татгалзах
                  </Button>
                  <Button type="button" size="sm" onClick={() => decide(item.id)}>
                    <Check className="size-3.5" />
                    Батлах
                  </Button>
                </div>
              </li>
            ))}
            {filtered.length === 0 ? (
              <li className="px-6 py-10 text-center text-sm text-muted-foreground">
                Хүлээгдэж буй зүйл байхгүй
              </li>
            ) : null}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
