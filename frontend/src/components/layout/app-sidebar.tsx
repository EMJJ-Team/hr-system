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
import { usePermissions } from "@/hooks/use-permissions";
import { ScrollArea } from "@/components/ui/scroll-area";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: string;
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
      {
        href: "/dashboard",
        label: "Хянах самбар",
        icon: LayoutDashboard,
        permission: "dashboard_menu_show",
      },
      {
        href: "/news",
        label: "Мэдээлэл",
        icon: Newspaper,
        permission: "news_menu_show",
      },
      {
        href: "/approvals",
        label: "Батлах",
        icon: ClipboardCheck,
        permission: "approvals_menu_show",
        badge: PENDING_APPROVALS,
      },
    ],
  },
  {
    title: "АЖИЛ",
    items: [
      {
        href: "/modules/attendance",
        label: "Ирц бүртгэл",
        icon: Timer,
        permission: "attendance_menu_show",
      },
      {
        href: "/modules/requests",
        label: "Хүсэлт гаргах",
        icon: FilePenLine,
        permission: "requests_menu_show",
      },
      {
        href: "/modules/orders",
        label: "Захиалга",
        icon: ShoppingCart,
        permission: "orders_menu_show",
      },
    ],
  },
  {
    title: "МИНИЙ",
    items: [
      {
        href: "/modules/payroll",
        label: "Цалин",
        icon: CircleDollarSign,
        permission: "payroll_menu_show",
      },
      {
        href: "/modules/kpi",
        label: "Үнэлгээ (KPI)",
        icon: Star,
        permission: "kpi_menu_show",
      },
      {
        href: "/modules/training",
        label: "Сургалт хөгжил",
        icon: GraduationCap,
        permission: "training_menu_show",
      },
      {
        href: "/modules/health",
        label: "Эрүүл мэнд",
        icon: Cross,
        permission: "health_menu_show",
      },
      {
        href: "/modules/licenses",
        label: "Лиценз / гэрчилгээ",
        icon: IdCard,
        permission: "licenses_menu_show",
      },
    ],
  },
  {
    title: "ХАРИЛЦАА",
    items: [
      {
        href: "/modules/chat",
        label: "Чат / Холбоо",
        icon: MessagesSquare,
        permission: "chat_menu_show",
      },
      {
        href: "/modules/feedback",
        label: "Санал / Гомдол",
        icon: MessageSquare,
        permission: "feedback_menu_show",
      },
      {
        href: "/modules/ai",
        label: "AI туслах",
        icon: Sparkles,
        permission: "ai_menu_show",
      },
    ],
  },
  {
    title: "БАЙГУУЛЛАГА",
    items: [
      {
        href: "/modules/policies",
        label: "Хууль / дотоод журам",
        icon: Scale,
        permission: "policies_menu_show",
      },
      {
        href: "/modules/documents",
        label: "Баримт / файл",
        icon: Folder,
        permission: "documents_menu_show",
      },
      {
        href: "/modules/menu",
        label: "Хоолны цэс",
        icon: UtensilsCrossed,
        permission: "menu_menu_show",
      },
    ],
  },
  {
    title: "УДИРДЛАГА",
    items: [
      {
        href: "/users",
        label: "Ажилтнууд",
        icon: List,
        permission: "users_menu_show",
      },
      {
        href: "/admin/departments",
        label: "Алба / хэлтэс",
        icon: Building2,
        permission: "departments_menu_show",
      },
      {
        href: "/modules/reports",
        label: "Удирдлагын тайлан",
        icon: BarChart3,
        permission: "reports_menu_show",
      },
      {
        href: "/modules/assets",
        label: "Хөрөнгийн бүртгэл",
        icon: Package,
        permission: "assets_menu_show",
      },
      {
        href: "/admin/roles",
        label: "Эрхүүд",
        icon: Shield,
        permission: "roles_menu_show",
      },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { can, loading: permsLoading } = usePermissions();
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

  const visibleSections = permsLoading
    ? []
    : navSections
        .map((section) => ({
          ...section,
          items: section.items.filter((item) => can(item.permission)),
        }))
        .filter((section) => section.items.length > 0);

  return (
    <aside className="flex w-[260px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-5 py-5">
        <p className="text-lg font-semibold tracking-tight">HR System</p>
        <p className="text-xs text-muted-foreground">Хүний нөөцийн систем</p>
      </div>

      <ScrollArea className="flex-1 px-3">
        <nav className="flex flex-col gap-2 py-3 pb-4">
          {visibleSections.map((section, idx) => {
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
