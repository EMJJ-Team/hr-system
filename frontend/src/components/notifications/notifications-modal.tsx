"use client";

import { useMemo, useState } from "react";
import { Bell, Settings } from "lucide-react";
import { toast } from "react-toastify";
import { useContent } from "@/providers/content-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function NotificationsModal() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useContent();
  const [tab, setTab] = useState("inbox");

  const counts = useMemo(
    () => ({
      inbox: notifications.filter((i) => i.tab === "inbox" && !i.read).length,
      general: notifications.filter((i) => i.tab === "general").length,
      archived: notifications.filter((i) => i.tab === "archived").length,
    }),
    [notifications]
  );

  const unreadTotal = notifications.filter((i) => !i.read).length;

  return (
    <Popover>
      <PopoverTrigger
        className="relative inline-flex size-9 items-center justify-center rounded-lg bg-muted text-foreground hover:bg-accent"
        aria-label="Мэдэгдэл"
      >
        <Bell className="size-5" />
        {unreadTotal > 0 && (
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />
        )}
      </PopoverTrigger>

        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-[380px] gap-0 overflow-hidden rounded-2xl p-0 shadow-lg ring-1 ring-border"
        >
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <h2 className="text-base font-semibold text-foreground">Мэдэгдэл</h2>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Бүгдийг уншсан болгох
            </button>
          </div>

          <Tabs value={tab} onValueChange={setTab} className="gap-0">
            <div className="flex items-center justify-between border-b border-border px-2">
              <TabsList variant="line" className="h-10 w-auto gap-0 bg-transparent p-0">
                <TabsTrigger
                  value="inbox"
                  className="rounded-none px-3 text-sm data-active:text-foreground"
                >
                  Inbox
                  <span
                    className={cn(
                      "ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium",
                      tab === "inbox" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {counts.inbox}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="general"
                  className="rounded-none px-3 text-sm data-active:text-foreground"
                >
                  Ерөнхий
                  <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium text-muted-foreground">
                    {counts.general}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="archived"
                  className="rounded-none px-3 text-sm data-active:text-foreground"
                >
                  Архив
                </TabsTrigger>
              </TabsList>
              <button
                type="button"
                className="mr-2 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                aria-label="Тохиргоо"
              >
                <Settings className="size-4" />
              </button>
            </div>

            {(["inbox", "general", "archived"] as const).map((key) => {
              const list = notifications.filter((i) => i.tab === key);
              return (
                <TabsContent key={key} value={key} className="mt-0">
                  <ScrollArea className="h-[360px]">
                    {list.length === 0 ? (
                      <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                        Мэдэгдэл байхгүй
                      </p>
                    ) : (
                      <ul className="divide-y divide-border">
                        {list.map((n) => (
                          <li
                            key={n.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => markNotificationRead(n.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                markNotificationRead(n.id);
                              }
                            }}
                            className="flex w-full cursor-pointer items-start gap-3 px-4 py-3.5 text-left hover:bg-accent/50"
                          >
                            <Avatar className="size-9 shrink-0">
                              <AvatarFallback className="bg-muted text-xs font-medium text-foreground">
                                {initials(n.name)}
                              </AvatarFallback>
                            </Avatar>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm leading-snug text-foreground/80">
                                <span className="font-semibold text-foreground">{n.name}</span>{" "}
                                {n.action}{" "}
                                <span className="font-semibold text-foreground">{n.target}</span>
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {n.time} • {n.source}
                              </p>
                              {n.actionable && (
                                <div className="mt-3 flex gap-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-8 border-border px-3"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      markNotificationRead(n.id);
                                      toast.info("Мэдэгдлийг татгалзлаа");
                                    }}
                                  >
                                    Татгалзах
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    className="h-8 bg-primary px-3 text-primary-foreground hover:bg-primary/90"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      markNotificationRead(n.id);
                                      toast.success("Мэдэгдлийг зөвшөөрлөө");
                                    }}
                                  >
                                    Зөвшөөрөх
                                  </Button>
                                </div>
                              )}
                            </div>

                            {!n.read && (
                              <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </ScrollArea>
                </TabsContent>
              );
            })}
          </Tabs>
        </PopoverContent>
      </Popover>
  );
}

