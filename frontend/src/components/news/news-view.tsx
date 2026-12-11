"use client";

import { useEffect, useMemo, useState } from "react";
import type { NewsItem } from "@/lib/mock-news";
import { useContent } from "@/providers/content-provider";
import { CreateContentDialog } from "./create-content-dialog";


import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function formatDate(date: string) {
  try {
    return new Intl.DateTimeFormat("mn-MN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(`${date}T00:00:00`));
  } catch {
    return date;
  }
}

export function NewsView() {
  const { news } = useContent();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<NewsItem | null>(news[0] ?? null);

  useEffect(() => {
    if (!selected && news[0]) setSelected(news[0]);
    if (selected && !news.some((n) => n.id === selected.id)) {
      setSelected(news[0] ?? null);
    }
  }, [news, selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return news;
    return news.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
    );
  }, [news, query]);

  const latestDate = news[0]?.date;
  const today = latestDate ? news.filter((n) => n.date === latestDate) : [];

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Мэдээлэл</h1>
          <p className="text-sm text-muted-foreground">
            Эмнэлэг / байгууллагын өдөр тутмын мэдээ
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Мэдээ хайх…"
            className="sm:max-w-xs"
          />
          <CreateContentDialog defaultKind="news" triggerLabel="Үүсгэх" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Өнөөдөр</CardDescription>
            <CardTitle className="text-2xl">{today.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">шинэ мэдээ</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Нийт</CardDescription>
            <CardTitle className="text-2xl">{news.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">мэдээлэл</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Онцлох</CardDescription>
            <CardTitle className="text-2xl">
              {news.filter((n) => n.pinned).length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">пин хийсэн</CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Өдөр тутмын мэдээ</CardTitle>
            <CardDescription>Жагсаалтаас сонгоод дэлгэрэнгүйг харна уу</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {filtered.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(n)}
                    className={cn(
                      "flex w-full flex-col gap-1 px-6 py-4 text-left transition-colors hover:bg-accent/50",
                      selected?.id === n.id && "bg-accent"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-border font-normal">
                        {n.category}
                      </Badge>
                      {n.pinned && (
                        <Badge className="bg-primary text-primary-foreground hover:bg-primary">Онцлох</Badge>
                      )}
                      <span className="ml-auto text-xs text-muted-foreground">
                        {formatDate(n.date)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.summary}</p>
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="px-6 py-10 text-center text-sm text-muted-foreground">
                  Мэдээ олдсонгүй
                </li>
              )}
            </ul>
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-6">
          {selected ? (
            <>
              <CardHeader className="gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="border-border font-normal">
                    {selected.category}
                  </Badge>
                  {selected.pinned && (
                    <Badge className="bg-primary text-primary-foreground hover:bg-primary">Онцлох</Badge>
                  )}
                </div>
                <CardTitle className="text-xl leading-snug">{selected.title}</CardTitle>
                <CardDescription>
                  {formatDate(selected.date)} • {selected.author}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-relaxed text-foreground/80">
                <p className="font-medium text-foreground">{selected.summary}</p>
                <p>{selected.body}</p>
              </CardContent>
            </>
          ) : (
            <CardContent className="py-16 text-center text-sm text-muted-foreground">
              Мэдээ сонгоно уу
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}

