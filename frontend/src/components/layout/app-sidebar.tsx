"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Newspaper,
  List,
  BarChart3,
  Timer,
  FilePenLine,
  ShoppingCart,
  MessageSquare,
  UtensilsCrossed,
  CircleDollarSign,
  Star,
  GraduationCap,
  Cross,
  IdCard,
  Scale,
  Package,
  MessagesSquare,
  Sparkles,
  Folder,
  Shield,
  Building2,
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
};

type NavSection = {
  title?: string;
  items: NavItem[];
};

/** Менежерт хүлээгдэж буй батлах тоо (mock). */
const PENDING_APPROVALS = 3;

const navSections: NavSection[] = [
  {
    items: [
      { href: "/dashboard", label: "Хянах самбар", icon: LayoutDashboard },
      { href: "/news", label: "Мэдээлэл", icon: Newspaper },
      {
        href: "/approvals",
        label: "Батлах",
        icon: ClipboardCheck,
        badge: PENDING_APPROVALS,
      },
    ],
  },
  {
    title: "АЖИЛ",
    items: [
      { href: "/modules/attendance", label: "Ирц бүртгэл", icon: Timer },
      { href: "/modules/requests", label: "Хүсэлт гаргах", icon: FilePenLine },
      { href: "/modules/orders", label: "Захиалга", icon: ShoppingCart },
    ],
  },
  {
    title: "МИНИЙ",
    items: [
      { href: "/modules/payroll", label: "Цалин", icon: CircleDollarSign },
      { href: "/modules/kpi", label: "Үнэлгээ (KPI)", icon: Star },
      { href: "/modules/training", label: "Сургалт хөгжил", icon: GraduationCap },
      { href: "/modules/health", label: "Эрүүл мэнд", icon: Cross },
      { href: "/modules/licenses", label: "Лиценз / гэрчилгээ", icon: IdCard },
    ],
  },
  {
    title: "ХАРИЛЦАА",
    items: [
      { href: "/modules/chat", label: "Чат / Холбоо", icon: MessagesSquare },
      { href: "/modules/feedback", label: "Санал / Гомдол", icon: MessageSquare },
      { href: "/modules/ai", label: "AI туслах", icon: Sparkles },
    ],
  },
  {
    title: "БАЙГУУЛЛАГА",
    items: [
      { href: "/modules/policies", label: "Хууль / дотоод журам", icon: Scale },
      { href: "/modules/documents", label: "Баримт / файл", icon: Folder },
      { href: "/modules/menu", label: "Хоолны цэс", icon: UtensilsCrossed },
    ],
  },
  {
    title: "УДИРДЛАГА",
    items: [
      { href: "/users", label: "Ажилчид", icon: List },
      { href: "/admin/departments", label: "Алба / хэлтэс", icon: Building2 },
      { href: "/modules/reports", label: "Удирдлагын тайлан", icon: BarChart3 },
      { href: "/modules/assets", label: "Хөрөнгийн бүртгэл", icon: Package },
      { href: "/admin/roles", label: "Эрхүүд", icon: Shield },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const section of navSections) {
      if (!section.title) continue;
      const hasActive = section.items.some(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
      );
      initial[section.title] = hasActive;
    }
    return initial;
  });

  function toggleSection(title: string) {
    setOpenSections((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  }

  return (
    <aside className="flex w-[260px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-5 py-5">
        <p className="text-lg font-semibold tracking-tight">HR System</p>
        <p className="text-xs text-muted-foreground">Хүний нөөцийн систем</p>
      </div>

      <ScrollArea className="flex-1 px-3">
        <nav className="flex flex-col gap-2 py-3 pb-4">
          {navSections.map((section, idx) => {
            const isCollapsible = Boolean(section.title);
            const hasActiveChild = section.items.some(
              (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
            );
            const isOpen = !isCollapsible
              ? true
              : (openSections[section.title as string] ?? hasActiveChild);

            return (
              <div key={section.title ?? `top-${idx}`} className="grid gap-0.5">
                {section.title ? (
                  <button
                    type="button"
                    onClick={() => toggleSection(section.title as string)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-3 py-1.5 text-[11px] font-semibold tracking-wide transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      hasActiveChild ? "text-sidebar-foreground" : "text-muted-foreground"
                    )}
                  >
                    <span>{section.title}</span>
                    {isOpen ? (
                      <ChevronDown className="size-3.5 opacity-70" />
                    ) : (
                      <ChevronRight className="size-3.5 opacity-70" />
                    )}
                  </button>
                ) : null}

                {isOpen ? (
                  <div className={cn("grid gap-0.5", isCollapsible && "pl-1")}>
                    {section.items.map(({ href, label, icon: Icon, badge }) => {
                      const active = pathname === href || pathname.startsWith(`${href}/`);
                      return (
                        <Link
                          key={href}
                          href={href}
                          className={cn(
                            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                            active
                              ? "bg-sidebar-primary text-sidebar-primary-foreground"
                              : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          )}
                        >
                          <Icon className="size-4 shrink-0 opacity-80" />
                          <span className="min-w-0 flex-1 truncate">{label}</span>
                          {badge != null && badge > 0 ? (
                            <span
                              className={cn(
                                "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium",
                                active
                                  ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                                  : "bg-primary text-primary-foreground"
                              )}
                            >
                              {badge}
                            </span>
                          ) : null}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
      </ScrollArea>
    </aside>
  );
}
