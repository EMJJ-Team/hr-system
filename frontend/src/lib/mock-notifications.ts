export type NotificationTab = "inbox" | "general" | "archived";

export type NotificationItem = {
  id: string;
  name: string;
  action: string;
  target: string;
  time: string;
  source: string;
  read: boolean;
  actionable?: boolean;
  tab: NotificationTab;
};

export const mockNotifications: NotificationItem[] = [
  {
    id: "1",
    name: "Батбаяр",
    action: "зассан",
    target: "Холбоо барих хуудас",
    time: "36 мин өмнө",
    source: "HR System",
    read: false,
    tab: "inbox",
  },
  {
    id: "2",
    name: "Жаргал",
    action: "сэтгэгдэл үлдээсэн",
    target: "Цалингийн тайлан",
    time: "2 цагийн өмнө",
    source: "Цалин",
    read: false,
    tab: "inbox",
  },
  {
    id: "3",
    name: "Марал",
    action: "файл хуваалцсан",
    target: "Ажилтны гэрээ.pdf",
    time: "3 цагийн өмнө",
    source: "Баримт",
    read: true,
    actionable: true,
    tab: "inbox",
  },
  {
    id: "4",
    name: "Дорж",
    action: "зассан",
    target: "Ирцийн бүртгэл",
    time: "3 цагийн өмнө",
    source: "Ирц",
    read: true,
    tab: "inbox",
  },
  {
    id: "5",
    name: "Систем",
    action: "сануулга илгээсэн",
    target: "Сарын KPI",
    time: "1 өдрийн өмнө",
    source: "Ерөнхий",
    read: false,
    tab: "general",
  },
  {
    id: "6",
    name: "Админ",
    action: "архивласан",
    target: "Хуучин мэдэгдэл",
    time: "7 өдрийн өмнө",
    source: "Архив",
    read: true,
    tab: "archived",
  },
];
