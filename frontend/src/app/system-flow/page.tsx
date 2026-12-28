"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useApolloClient } from "@apollo/client";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  Lock,
  RefreshCw,
  XCircle,
} from "lucide-react";
import {
  GetDepartmentsDocument,
  GetMyPermissionsDocument,
  GetRolesDocument,
  GetUsersDocument,
} from "@/generated";
import { usePermissions } from "@/hooks/use-permissions";
import { useAuth } from "@/providers/auth-provider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MENU_FLOWS, type MenuFlowItem } from "./menu-flows";

type NodeStatus = "idle" | "checking" | "ok" | "warn" | "error";

type FlowNodeId =
  | "auth"
  | "api"
  | "permissions"
  | "users"
  | "departments"
  | "roles";

type NodeCheckResult = {
  id: FlowNodeId;
  title: string;
  subtitle: string;
  file: string;
  status: NodeStatus;
  latencyMs?: number;
  detail: string;
  error?: string;
};

type ViewMode = "overview" | "menus";

const INITIAL_NODES: Record<FlowNodeId, NodeCheckResult> = {
  auth: {
    id: "auth",
    title: "1. Auth & JWT Token",
    subtitle: "localStorage · Bearer Header",
    file: "frontend/src/providers/auth-provider.tsx",
    status: "idle",
    detail: "Шалгаагүй",
  },
  api: {
    id: "api",
    title: "2. GraphQL API",
    subtitle: "POST /api/graphql",
    file: "backend/src/app/api/graphql/route.ts",
    status: "idle",
    detail: "Шалгаагүй",
  },
  permissions: {
    id: "permissions",
    title: "3. RBAC (GetMyPermissions)",
    subtitle: "usePermissions() · Sidebar",
    file: "backend/src/resolvers/queries/permission/get-permissions.ts",
    status: "idle",
    detail: "Шалгаагүй",
  },
  users: {
    id: "users",
    title: "4. Ажилтнууд (GetUsers)",
    subtitle: "users_view_* · MongoDB users",
    file: "backend/src/resolvers/queries/user/get-user.ts",
    status: "idle",
    detail: "Шалгаагүй",
  },
  departments: {
    id: "departments",
    title: "5. Байгууллагын бүтэц",
    subtitle: "GetDepartments · 3 шатлал",
    file: "backend/src/resolvers/queries/department/get-departments.ts",
    status: "idle",
    detail: "Шалгаагүй",
  },
  roles: {
    id: "roles",
    title: "6. Эрхийн багц (GetRoles)",
    subtitle: "MongoDB roles & permissions",
    file: "backend/src/resolvers/queries/permission/get-permissions.ts",
    status: "idle",
    detail: "Шалгаагүй",
  },
};

function strokeFor(status: NodeStatus) {
  switch (status) {
    case "ok":
      return "#10b981";
    case "warn":
      return "#f59e0b";
    case "error":
      return "#ef4444";
    case "checking":
      return "#3b82f6";
    default:
      return "#64748b";
  }
}

function statusLabel(status: NodeStatus) {
  switch (status) {
    case "ok":
      return "Хэвийн";
    case "warn":
      return "Анхааруулга";
    case "error":
      return "АЛДАА";
    case "checking":
      return "Шалгаж байна…";
    default:
      return "Хүлээгдэж буй";
  }
}

function MenuFlowDiagram({
  menu,
  hasMenuPerm,
  activeActionCount,
  apiNode,
}: {
  menu: MenuFlowItem;
  hasMenuPerm: boolean;
  activeActionCount: number;
  apiNode?: NodeCheckResult;
}) {
  const sidebarColor = hasMenuPerm ? "#10b981" : "#ef4444";
  const pageColor =
    menu.implementation === "live"
      ? "#10b981"
      : menu.implementation === "ui-mock"
        ? "#f59e0b"
        : "#64748b";
  const apiColor = apiNode
    ? strokeFor(apiNode.status)
    : menu.implementation === "live"
      ? "#10b981"
      : "#64748b";

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border bg-card p-4">
      <svg
        viewBox="0 0 920 200"
        className="mx-auto h-auto w-full min-w-[720px]"
        role="img"
        aria-label={`${menu.label} цэсний урсгал`}
      >
        <defs>
          <marker
            id="menu-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-muted-foreground" />
          </marker>
        </defs>

        {/* 1. Sidebar Permission */}
        <rect x="10" y="45" width="195" height="96" rx="10" fill="none" stroke={sidebarColor} strokeWidth="1.8" />
        <circle cx="26" cy="66" r="5" fill={sidebarColor} />
        <text x="38" y="70" className="fill-foreground text-[12px] font-semibold">1. Sidebar цэс</text>
        <text x="22" y="92" className="fill-muted-foreground text-[10px] font-mono">{menu.menuPerm}</text>
        <text x="22" y="114" fill={sidebarColor} className="text-[11px] font-medium">
          {hasMenuPerm ? "Харагдана (эрхтэй)" : "Нуугдана (эрхгүй)"}
        </text>

        <line x1="205" y1="93" x2="245" y2="93" stroke={sidebarColor} strokeWidth="1.6" markerEnd="url(#menu-arrow)" />

        {/* 2. Frontend Page */}
        <rect x="250" y="45" width="195" height="96" rx="10" fill="none" stroke={pageColor} strokeWidth="1.8" />
        <circle cx="266" cy="66" r="5" fill={pageColor} />
        <text x="278" y="70" className="fill-foreground text-[12px] font-semibold">2. Хуудас &amp; Эрх</text>
        <text x="262" y="92" className="fill-muted-foreground text-[11px]">{menu.href}</text>
        <text x="262" y="114" fill={pageColor} className="text-[11px] font-medium">
          {activeActionCount}/{menu.actionPerms.length} үйлдлийн эрхтэй
        </text>

        <line x1="445" y1="93" x2="485" y2="93" stroke={pageColor} strokeWidth="1.6" markerEnd="url(#menu-arrow)" />

        {/* 3. Backend API */}
        <rect x="490" y="45" width="205" height="96" rx="10" fill="none" stroke={apiColor} strokeWidth="1.8" />
        <circle cx="506" cy="66" r="5" fill={apiColor} />
        <text x="518" y="70" className="fill-foreground text-[12px] font-semibold">3. GraphQL API</text>
        <text x="502" y="92" className="fill-muted-foreground text-[10px]">
          {apiNode
            ? apiNode.detail.slice(0, 28)
            : menu.implementation === "ui-mock"
              ? "UI бэлэн (API дутуу)"
              : "Модуль хөгжүүлж байна"}
        </text>
        <text x="502" y="114" fill={apiColor} className="text-[11px] font-medium">
          {apiNode
            ? `${statusLabel(apiNode.status)}${apiNode.latencyMs != null ? ` · ${apiNode.latencyMs}ms` : ""}`
            : menu.implementation === "live"
              ? "Live API"
              : "Хүлээгдэж буй"}
        </text>

        <line x1="695" y1="93" x2="735" y2="93" stroke={apiColor} strokeWidth="1.6" markerEnd="url(#menu-arrow)" />

        {/* 4. MongoDB */}
        <rect x="740" y="45" width="170" height="96" rx="10" fill="none" stroke={apiColor} strokeWidth="1.8" />
        <text x="825" y="74" textAnchor="middle" className="fill-foreground text-[12px] font-semibold">4. MongoDB</text>
        <text x="825" y="98" textAnchor="middle" className="fill-muted-foreground text-[10px] font-mono">
          {menu.dbCollections.join(", ")}
        </text>
        <text x="825" y="120" textAnchor="middle" fill={apiColor} className="text-[10px] font-medium">
          {menu.implementation === "live" ? "Бодит бааз" : "Төлөвлөсөн"}
        </text>
      </svg>
    </div>
  );
}

export default function SystemFlowPage() {
  const client = useApolloClient();
  const { token, user } = useAuth();
  const { can } = usePermissions();

  const [mode, setMode] = useState<ViewMode>("menus");
  const [nodes, setNodes] = useState<Record<FlowNodeId, NodeCheckResult>>(INITIAL_NODES);
  const [selectedId, setSelectedId] = useState<FlowNodeId>("auth");
  const [selectedMenuKey, setSelectedMenuKey] = useState<string>("users");
  const [running, setRunning] = useState(false);
  const [lastChecked, setLastChecked] = useState<string | null>(null);

  const runHealthCheck = useCallback(async () => {
    setRunning(true);
    setNodes((prev) => {
      const next = { ...prev };
      (Object.keys(next) as FlowNodeId[]).forEach((k) => {
        next[k] = { ...next[k], status: "checking", error: undefined };
      });
      return next;
    });

    const authResult: NodeCheckResult = token
      ? {
          ...INITIAL_NODES.auth,
          status: "ok",
          detail: user ? `Нэвтэрсэн: ${user.name} (${user.email})` : "JWT token идэвхтэй",
        }
      : {
          ...INITIAL_NODES.auth,
          status: "warn",
          detail: "Нэвтрээгүй байна (token байхгүй)",
          error: "Bearer token байхгүй тул хамгаалалттай API-ууд алдаа буцааж болно",
        };
    setNodes((prev) => ({ ...prev, auth: authResult }));

    async function checkQuery<T>(
      id: FlowNodeId,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      query: any,
      formatOk: (data: T) => { status: NodeStatus; detail: string; error?: string }
    ) {
      const start = performance.now();
      try {
        const res = await client.query<T>({
          query,
          fetchPolicy: "network-only",
        });
        const latencyMs = Math.round(performance.now() - start);
        const formatted = formatOk(res.data);
        const result: NodeCheckResult = {
          ...INITIAL_NODES[id],
          status: formatted.status,
          latencyMs,
          detail: formatted.detail,
          error: formatted.error,
        };
        setNodes((prev) => ({ ...prev, [id]: result }));
        return result;
      } catch (err) {
        const latencyMs = Math.round(performance.now() - start);
        const message = err instanceof Error ? err.message : "Тодорхойгүй алдаа";
        const result: NodeCheckResult = {
          ...INITIAL_NODES[id],
          status: "error",
          latencyMs,
          detail: "Хүсэлт амжилтгүй",
          error: message,
        };
        setNodes((prev) => ({ ...prev, [id]: result }));
        return result;
      }
    }

    const [permRes, usersRes, deptRes, rolesRes] = await Promise.all([
      checkQuery<{ getMyPermissions: Array<{ code: string }> }>(
        "permissions",
        GetMyPermissionsDocument,
        (data) => {
          const count = data?.getMyPermissions?.length ?? 0;
          if (!token) return { status: "warn", detail: "Нэвтрээгүй (0 эрх)" };
          if (count === 0) {
            return {
              status: "error",
              detail: "0 эрх буцаалаа",
              error: "Хэрэглэгчид идэвхтэй permission олдсонгүй",
            };
          }
          return { status: "ok", detail: `${count} эрх идэвхтэй` };
        }
      ),
      checkQuery<{ getUsers: Array<{ id: string }> }>(
        "users",
        GetUsersDocument,
        (data) => ({
          status: "ok",
          detail: `${data?.getUsers?.length ?? 0} ажилтан татагдлаа`,
        })
      ),
      checkQuery<{ getDepartments: Array<{ id: string }> }>(
        "departments",
        GetDepartmentsDocument,
        (data) => ({
          status: "ok",
          detail: `${data?.getDepartments?.length ?? 0} нэгж татагдлаа`,
        })
      ),
      checkQuery<{ getRoles: Array<{ id: string }> }>(
        "roles",
        GetRolesDocument,
        (data) => ({
          status: "ok",
          detail: `${data?.getRoles?.length ?? 0} эрхийн багц татагдлаа`,
        })
      ),
    ]);

    const allChecks = [permRes, usersRes, deptRes, rolesRes];
    const anyReachable = allChecks.some(
      (r) => r.status === "ok" || r.status === "warn" || (r.error && !r.error.includes("Failed to fetch"))
    );
    const avgLatency = Math.round(
      allChecks.reduce((sum, r) => sum + (r.latencyMs ?? 0), 0) / allChecks.length
    );

    setNodes((prev) => ({
      ...prev,
      api: anyReachable
        ? {
            ...INITIAL_NODES.api,
            status: "ok",
            latencyMs: avgLatency,
            detail: `Сервер ажиллаж байна (${avgLatency}ms)`,
          }
        : {
            ...INITIAL_NODES.api,
            status: "error",
            latencyMs: avgLatency,
            detail: "Backend сервер холбогдохгүй байна",
            error: "GraphQL API (/api/graphql) хариу өгөхгүй байна.",
          },
    }));

    setLastChecked(new Date().toLocaleTimeString("mn-MN"));
    setRunning(false);
  }, [client, token, user]);

  useEffect(() => {
    void runHealthCheck();
  }, [runHealthCheck]);

  const groupedMenus = useMemo(() => {
    const map = new Map<string, MenuFlowItem[]>();
    for (const m of MENU_FLOWS) {
      const list = map.get(m.section) ?? [];
      list.push(m);
      map.set(m.section, list);
    }
    return Array.from(map.entries());
  }, []);

  const selectedMenu =
    MENU_FLOWS.find((m) => m.key === selectedMenuKey) ?? MENU_FLOWS[0];
  const selectedMenuApiNode = selectedMenu.liveCheckNode
    ? nodes[selectedMenu.liveCheckNode]
    : undefined;

  const allNodes = Object.values(nodes);
  const errorNodes = allNodes.filter((n) => n.status === "error");
  const okCount = allNodes.filter((n) => n.status === "ok").length;
  const selected = nodes[selectedId];

  const renderSvgNode = (id: FlowNodeId, x: number, y: number, w: number, h: number) => {
    const node = nodes[id];
    const color = strokeFor(node.status);
    const isSelected = selectedId === id;

    return (
      <g
        key={id}
        onClick={() => setSelectedId(id)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
      >
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={10}
          fill={isSelected ? "rgba(59,130,246,0.08)" : "transparent"}
          stroke={color}
          strokeWidth={isSelected ? 2.5 : 1.6}
        />
        <circle cx={x + 16} cy={y + 20} r={5} fill={color} />
        <text x={x + 28} y={y + 24} className="fill-foreground text-[12px] font-semibold">
          {node.title}
        </text>
        <text x={x + 16} y={y + 44} className="fill-muted-foreground text-[11px]">
          {node.detail.length > 34 ? `${node.detail.slice(0, 34)}…` : node.detail}
        </text>
        <text x={x + 16} y={y + 62} fill={color} className="text-[10px] font-medium">
          {statusLabel(node.status)}
          {node.latencyMs != null ? ` · ${node.latencyMs}ms` : ""}
        </text>
      </g>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1 text-[11px]">
                <Lock className="size-3" />
                Нууц хяналтын самбар · /system-flow
              </Badge>
              <Badge
                variant={errorNodes.length > 0 ? "destructive" : "secondary"}
                className="text-[11px]"
              >
                {okCount}/{allNodes.length} API хэвийн
              </Badge>
              {lastChecked ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock className="size-3" />
                  {lastChecked}
                </span>
              ) : null}
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              Системийн Урсгал &amp; 22 Цэсний Хяналт
            </h1>
            <p className="text-sm text-muted-foreground">
              Цэс бүрийн эрхийн шалгалт, хуудас, API болон алдаа гарсан хэсгийг бодит цагаар хянана
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => void runHealthCheck()}
              disabled={running}
              className="h-8 text-xs"
            >
              <RefreshCw className={`size-3.5 ${running ? "animate-spin" : ""}`} />
              {running ? "Шалгаж байна…" : "Дахин шалгах"}
            </Button>
            <Link
              href="/dashboard"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <ArrowLeft className="size-3.5" />
              Буцах
            </Link>
          </div>
        </div>

        {/* Mode Switch */}
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === "menus" ? "default" : "outline"}
            onClick={() => setMode("menus")}
            className="h-8 text-xs"
          >
            <Layers className="size-3.5" />
            Цэс бүрийн урсгал (22)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "overview" ? "default" : "outline"}
            onClick={() => setMode("overview")}
            className="h-8 text-xs"
          >
            <Activity className="size-3.5" />
            Ерөнхий системийн хяналт
          </Button>
        </div>

        {/* Error Alert Banner */}
        {errorNodes.length > 0 ? (
          <Alert variant="destructive">
            <AlertTriangle className="size-4" />
            <AlertDescription className="text-xs">
              <span className="font-semibold">
                {errorNodes.length} хэсэгт алдаа илэрлээ:{" "}
              </span>
              {errorNodes.map((n) => `${n.title} (${n.error})`).join(" · ")}
            </AlertDescription>
          </Alert>
        ) : null}

        {mode === "menus" ? (
          <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
            {/* Left: All 22 Menus */}
            <Card className="h-fit">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Бүх 22 цэс</CardTitle>
                <CardDescription className="text-xs">
                  Ногоон = Live API · Шар = UI · Саарал = Хөгжүүлж буй
                </CardDescription>
              </CardHeader>
              <CardContent className="grid max-h-[68vh] gap-3 overflow-y-auto pr-2">
                {groupedMenus.map(([section, items]) => (
                  <div key={section} className="grid gap-1">
                    <p className="px-2 text-[10px] font-semibold tracking-wider text-muted-foreground">
                      {section}
                    </p>
                    {items.map((item) => {
                      const active = item.key === selectedMenu.key;
                      const liveNode = item.liveCheckNode
                        ? nodes[item.liveCheckNode]
                        : undefined;
                      const dotColor = liveNode
                        ? strokeFor(liveNode.status)
                        : item.implementation === "ui-mock"
                          ? "#f59e0b"
                          : "#94a3b8";
                      const allowed = can(item.menuPerm);

                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setSelectedMenuKey(item.key)}
                          className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                            active
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="size-2 shrink-0 rounded-full"
                              style={{ backgroundColor: dotColor }}
                            />
                            <span className="truncate font-medium">{item.label}</span>
                          </span>
                          <span
                            className={`shrink-0 text-[10px] ${
                              active
                                ? "text-primary-foreground/80"
                                : allowed
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-destructive"
                            }`}
                          >
                            {allowed ? "Эрхтэй" : "Хаалттай"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Right: Selected Menu Flow Diagram + Details */}
            <div className="flex min-w-0 flex-col gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{selectedMenu.label}</CardTitle>
                        <Badge
                          variant={
                            selectedMenu.implementation === "live"
                              ? "default"
                              : "secondary"
                          }
                          className="text-[10px]"
                        >
                          {selectedMenu.implementation === "live"
                            ? "Live API + DB"
                            : selectedMenu.implementation === "ui-mock"
                              ? "UI (Mock)"
                              : "Модуль (Төлөвлөсөн)"}
                        </Badge>
                      </div>
                      <CardDescription className="mt-0.5 font-mono text-xs">
                        {selectedMenu.href} · {selectedMenu.pageFile}
                      </CardDescription>
                    </div>
                    <Link
                      href={selectedMenu.href}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent"
                    >
                      Хуудас нээх
                      <ExternalLink className="size-3" />
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <MenuFlowDiagram
                    menu={selectedMenu}
                    hasMenuPerm={can(selectedMenu.menuPerm)}
                    activeActionCount={
                      selectedMenu.actionPerms.filter((p) => can(p)).length
                    }
                    apiNode={selectedMenuApiNode}
                  />

                  {selectedMenuApiNode?.error ? (
                    <Alert variant="destructive">
                      <XCircle className="size-4" />
                      <AlertDescription className="text-xs">
                        <strong>API Алдаа:</strong> {selectedMenuApiNode.error}
                      </AlertDescription>
                    </Alert>
                  ) : null}

                  {/* Step-by-step */}
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-border p-3.5">
                      <p className="mb-2 text-xs font-semibold">Урсгалын алхмууд</p>
                      <ol className="space-y-1.5 text-xs text-muted-foreground">
                        {selectedMenu.steps.map((s, i) => (
                          <li key={s} className="flex gap-2">
                            <span className="font-mono text-foreground">{i + 1}.</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="rounded-lg border border-border p-3.5">
                      <p className="mb-2 text-xs font-semibold">
                        Энэ цэсний эрхүүд (таны одоогийн төлөв)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          variant={can(selectedMenu.menuPerm) ? "secondary" : "destructive"}
                          className="font-mono text-[10px]"
                        >
                          {selectedMenu.menuPerm}
                        </Badge>
                        {selectedMenu.actionPerms.map((code) => (
                          <Badge
                            key={code}
                            variant={can(code) ? "outline" : "destructive"}
                            className="font-mono text-[10px]"
                          >
                            {can(code) ? "✓ " : "✕ "}
                            {code}
                          </Badge>
                        ))}
                      </div>
                      <p className="mt-3 text-[11px] text-muted-foreground">
                        <strong className="text-foreground">API:</strong>{" "}
                        {selectedMenu.apis.join(" · ")}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <>
            {/* Overview Live SVG Diagram */}
            <div className="w-full overflow-x-auto rounded-xl border border-border bg-card p-4">
              <svg
                viewBox="0 0 1060 430"
                className="mx-auto h-auto w-full min-w-[820px]"
                role="img"
                aria-label="Системийн ерөнхий урсгалын диаграм"
              >
                <defs>
                  <marker
                    id="flow-arrow"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-muted-foreground" />
                  </marker>
                </defs>

                {renderSvgNode("auth", 20, 30, 290, 76)}
                <line x1="310" y1="68" x2="380" y2="68" stroke={strokeFor(nodes.auth.status)} strokeWidth="1.8" markerEnd="url(#flow-arrow)" />
                {renderSvgNode("api", 385, 30, 290, 76)}
                <line x1="675" y1="68" x2="745" y2="68" stroke={strokeFor(nodes.api.status)} strokeWidth="1.8" markerEnd="url(#flow-arrow)" />
                {renderSvgNode("permissions", 750, 30, 290, 76)}

                <path d="M 530 106 L 530 165 L 165 165 L 165 215" fill="none" stroke={strokeFor(nodes.users.status)} strokeWidth="1.6" markerEnd="url(#flow-arrow)" />
                <line x1="530" y1="106" x2="530" y2="215" stroke={strokeFor(nodes.departments.status)} strokeWidth="1.6" markerEnd="url(#flow-arrow)" />
                <path d="M 530 106 L 530 165 L 895 165 L 895 215" fill="none" stroke={strokeFor(nodes.roles.status)} strokeWidth="1.6" markerEnd="url(#flow-arrow)" />

                {renderSvgNode("users", 20, 220, 290, 76)}
                {renderSvgNode("departments", 385, 220, 290, 76)}
                {renderSvgNode("roles", 750, 220, 290, 76)}

                <path d="M 165 296 L 165 335 L 530 335 L 530 360" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-muted-foreground" markerEnd="url(#flow-arrow)" />
                <line x1="530" y1="296" x2="530" y2="360" stroke="currentColor" strokeWidth="1.4" className="text-muted-foreground" markerEnd="url(#flow-arrow)" />
                <path d="M 895 296 L 895 335 L 530 335 L 530 360" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-muted-foreground" markerEnd="url(#flow-arrow)" />

                <rect x="320" y="365" width="420" height="46" rx="10" fill="none" stroke={nodes.api.status === "ok" ? "#10b981" : "#64748b"} strokeWidth="1.6" />
                <text x="530" y="393" textAnchor="middle" className="fill-foreground text-[13px] font-semibold">
                  MongoDB · users · departments · roles · permissions
                </text>
              </svg>
            </div>

            {/* Selected Node Inspector */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      {selected.status === "ok" ? (
                        <CheckCircle2 className="size-4 text-emerald-500" />
                      ) : selected.status === "error" ? (
                        <XCircle className="size-4 text-destructive" />
                      ) : (
                        <Activity className="size-4 text-primary" />
                      )}
                      {selected.title}
                    </CardTitle>
                    <CardDescription>{selected.subtitle}</CardDescription>
                  </div>
                  <Badge variant={selected.status === "error" ? "destructive" : "secondary"}>
                    {statusLabel(selected.status)}
                    {selected.latencyMs != null ? ` · ${selected.latencyMs}ms` : ""}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-2 text-xs">
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  <span>
                    <strong>Төлөв:</strong>{" "}
                    <span className="text-muted-foreground">{selected.detail}</span>
                  </span>
                  <span>
                    <strong>Файл:</strong>{" "}
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">
                      {selected.file}
                    </code>
                  </span>
                </div>
                {selected.error ? (
                  <div className="mt-1 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-destructive">
                    <strong>Алдааны мэдээлэл:</strong> {selected.error}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
