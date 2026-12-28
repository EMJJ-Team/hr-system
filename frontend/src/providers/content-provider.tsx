"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { mockDailyNews, type NewsItem } from "@/lib/mock-news";
import { toast } from "react-toastify";
import {
  mockNotifications,
  type NotificationItem,
  type NotificationTab,
} from "@/lib/mock-notifications";

export type ContentKind = "news" | "notification";

type CreateNewsInput = {
  title: string;
  summary: string;
  body: string;
  category: string;
  author: string;
  pinned?: boolean;
};

type CreateNotificationInput = {
  name: string;
  action: string;
  target: string;
  source: string;
  tab: NotificationTab;
  actionable?: boolean;
};

type ContentContextValue = {
  news: NewsItem[];
  notifications: NotificationItem[];
  addNews: (input: CreateNewsInput) => NewsItem;
  addNotification: (input: CreateNotificationInput) => NotificationItem;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
};

const ContentContext = createContext<ContentContextValue | null>(null);

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [news, setNews] = useState<NewsItem[]>(mockDailyNews);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(mockNotifications);

  const addNews = useCallback((input: CreateNewsInput) => {
    const item: NewsItem = {
      id: `news-${Date.now()}`,
      title: input.title.trim(),
      summary: input.summary.trim(),
      body: input.body.trim(),
      category: input.category.trim() || "Ерөнхий",
      author: input.author.trim() || "Админ",
      date: todayISO(),
      pinned: Boolean(input.pinned),
    };
    setNews((prev) => [item, ...prev]);
    return item;
  }, []);

  const addNotification = useCallback((input: CreateNotificationInput) => {
    const item: NotificationItem = {
      id: `notif-${Date.now()}`,
      name: input.name.trim() || "Систем",
      action: input.action.trim() || "мэдэгдэл илгээсэн",
      target: input.target.trim(),
      time: "Дөнгөж сая",
      source: input.source.trim() || "HR System",
      read: false,
      actionable: Boolean(input.actionable),
      tab: input.tab,
    };
    setNotifications((prev) => [item, ...prev]);
    toast.info(`${item.name} ${item.action}${item.target ? ` · ${item.target}` : ""}`);
    return item;
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("Бүх мэдэгдлийг уншсан болголоо");
  }, []);

  const value = useMemo(
    () => ({
      news,
      notifications,
      addNews,
      addNotification,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      news,
      notifications,
      addNews,
      addNotification,
      markNotificationRead,
      markAllNotificationsRead,
    ]
  );

  return (
    <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
  );
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be used within ContentProvider");
  return ctx;
}
