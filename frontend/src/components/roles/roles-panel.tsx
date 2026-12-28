"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Save,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import {
  GetMyPermissionsDocument,
  GetRolesDocument,
  useCreateRoleMutation,
  useDeleteRoleMutation,
  useGetPermissionsQuery,
  useGetRolesQuery,
  useUpdateRolePermissionsMutation,
  type GetPermissionsQuery,
} from "@/generated";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type PermissionItem = GetPermissionsQuery["getPermissions"][number];

type MenuGroup = {
  key: string;
  order: number;
  title: string;
  menuPermission?: PermissionItem;
  permissions: PermissionItem[];
};

const MODULE_TITLES: Record<string, string> = {
  dashboard: "Хянах самбар",
  news: "Мэдээлэл",
  approvals: "Батлах",
  attendance: "Ирц бүртгэл",
  requests: "Хүсэлт",
  orders: "Захиалга",
  payroll: "Цалин",
  kpi: "Үнэлгээ (KPI)",
  training: "Сургалт хөгжил",
  health: "Эрүүл мэнд",
  licenses: "Лиценз / гэрчилгээ",
  chat: "Чат / Холбоо",
  feedback: "Санал / Гомдол",
  ai: "AI туслах",
  policies: "Хууль / дотоод журам",
  documents: "Баримт / файл",
  menu: "Хоолны цэс",
  users: "Ажилтнууд",
  departments: "Алба / хэлтэс",
  reports: "Удирдлагын тайлан",
  assets: "Хөрөнгийн бүртгэл",
  roles: "Эрхийн удирдлага",
  system: "Систем",
};

export function RolesPanel() {
  const [query, setQuery] = useState("");
  const [openKeys, setOpenKeys] = useState<Record<string, boolean>>({});
  const [allExpanded, setAllExpanded] = useState(false);

  const [selectedRoleCode, setSelectedRoleCode] = useState<string | null>(null);
  const [draftOverride, setDraftOverride] = useState<{
    roleCode: string;
    codes: Set<string>;
  } | null>(null);

  // Create role modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const {
    data: permData,
    loading: permLoading,
    error: permError,
  } = useGetPermissionsQuery({
    fetchPolicy: "cache-and-network",
  });

  const {
    data: rolesData,
    loading: rolesLoading,
    error: rolesError,
  } = useGetRolesQuery({
    fetchPolicy: "cache-and-network",
  });

  const [createRole, { loading: creating }] = useCreateRoleMutation({
    refetchQueries: [GetRolesDocument],
  });

  const [updateRolePermissions, { loading: saving }] =
    useUpdateRolePermissionsMutation({
      refetchQueries: [GetRolesDocument, GetMyPermissionsDocument],
    });

  const [deleteRole, { loading: deleting }] = useDeleteRoleMutation({
    refetchQueries: [GetRolesDocument, GetMyPermissionsDocument],
  });

  const roles = useMemo(() => rolesData?.getRoles ?? [], [rolesData]);

  const effectiveRoleCode =
    selectedRoleCode && roles.some((r) => r.code === selectedRoleCode)
      ? selectedRoleCode
      : (roles[0]?.code ?? null);

  const selectedRole = useMemo(
    () => roles.find((r) => r.code === effectiveRoleCode) ?? null,
    [roles, effectiveRoleCode]
  );

  const draftCodes = useMemo(() => {
    if (!selectedRole) return new Set<string>();
    if (draftOverride && draftOverride.roleCode === selectedRole.code) {
      return draftOverride.codes;
    }
    return new Set(selectedRole.permissionCodes);
  }, [selectedRole, draftOverride]);

  const isDirty = useMemo(() => {
    if (!selectedRole) return false;
    const orig = new Set(selectedRole.permissionCodes);
    if (orig.size !== draftCodes.size) return true;
    for (const c of draftCodes) {
      if (!orig.has(c)) return true;
    }
    return false;
  }, [selectedRole, draftCodes]);

  const permissions = useMemo(() => {
    const list = permData?.getPermissions ?? [];
    return [...list].sort((a, b) => a.order - b.order);
  }, [permData]);

  const menuGroups = useMemo<MenuGroup[]>(() => {
    const menuPerms = permissions.filter((p) => p.category === "SIDEBAR_MENU");
    const modulePerms = permissions.filter((p) => p.category === "MODULE");
    const systemPerms = permissions.filter((p) => p.category === "SYSTEM");

    const groups: MenuGroup[] = menuPerms.map((mp) => {
      const children = modulePerms.filter((p) => p.module === mp.module);
      return {
        key: mp.module,
        order: mp.order,
        title: MODULE_TITLES[mp.module] ?? mp.name.replace(/\s*цэс харах$/i, ""),
        menuPermission: mp,
        permissions: [mp, ...children],
      };
    });

    if (systemPerms.length > 0) {
      groups.push({
        key: "system",
        order: menuPerms.length + 1,
        title: MODULE_TITLES.system,
        permissions: systemPerms,
      });
    }

    return groups;
  }, [permissions]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return menuGroups;

    return menuGroups
      .map((group) => {
        const groupMatches = group.title.toLowerCase().includes(q);
        const matchedPerms = groupMatches
          ? group.permissions
          : group.permissions.filter((p) => p.name.toLowerCase().includes(q));
        return { ...group, permissions: matchedPerms };
      })
      .filter((g) => g.permissions.length > 0);
  }, [menuGroups, query]);

  const isSearching = query.trim().length > 0;

  function isGroupOpen(key: string) {
    if (isSearching) return true;
    if (key in openKeys) return openKeys[key];
    return allExpanded;
  }

  function toggleGroup(key: string) {
    setOpenKeys((prev) => ({
      ...prev,
      [key]: !(key in prev ? prev[key] : allExpanded),
    }));
  }

  function toggleAll() {
    const next = !allExpanded;
    setAllExpanded(next);
    setOpenKeys({});
  }

  function togglePermission(code: string) {
    if (!selectedRole) return;
    const next = new Set(draftCodes);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    setDraftOverride({ roleCode: selectedRole.code, codes: next });
  }

  function toggleGroupPermissions(group: MenuGroup) {
    if (!selectedRole) return;
    const codes = group.permissions.map((p) => p.code);
    const allChecked = codes.every((c) => draftCodes.has(c));
    const next = new Set(draftCodes);
    if (allChecked) {
      codes.forEach((c) => next.delete(c));
    } else {
      codes.forEach((c) => next.add(c));
    }
    setDraftOverride({ roleCode: selectedRole.code, codes: next });
  }

  async function handleSave() {
    if (!selectedRole) return;
    try {
      await updateRolePermissions({
        variables: {
          roleCode: selectedRole.code,
          permissionCodes: Array.from(draftCodes),
        },
      });
      setDraftOverride(null);
      toast.success("Эрхийн багц хадгалагдлаа");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Хадгалахад алдаа гарлаа");
    }
  }

  async function handleCreateRole(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error("Багцын нэр оруулна уу");
      return;
    }

    try {
      const { data } = await createRole({
        variables: {
          name: newName.trim(),
          description: newDescription.trim() || undefined,
          permissionCodes: [],
        },
      });
      if (data?.createRole) {
        setSelectedRoleCode(data.createRole.code);
      }
      setNewName("");
      setNewDescription("");
      setCreateOpen(false);
      toast.success("Эрхийн багц үүслээ");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Алдаа гарлаа");
    }
  }

  async function handleDeleteRole(roleCode: string, roleName: string) {
    if (!window.confirm(`"${roleName}" багцыг устгах уу?`)) return;
    try {
      await deleteRole({ variables: { roleCode } });
      toast.success("Эрхийн багц устгагдлаа");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Устгахад алдаа гарлаа");
    }
  }

  const loading = permLoading || rolesLoading;
  const error = permError || rolesError;

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Эрхийн багц ба жагсаалт
          </h1>
          <p className="text-xs text-muted-foreground">
            Админ, захирал гэх мэт эрхийн багц үүсгэж, цэс болон үйлдлийн эрхүүдийг тохируулна
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          className="h-8 gap-1.5"
          onClick={() => {
            setCreateOpen(true);
          }}
        >
          <Plus className="size-3.5" />
          Шинэ багц
        </Button>
      </div>

      {error ? (
        <Card>
          <CardContent className="py-6 text-center text-sm text-destructive">
            {error.message}
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Left: Role Bundles List */}
        <Card className="h-fit overflow-hidden py-3">
          <CardHeader className="px-4 pb-2 pt-0">
            <CardTitle className="text-sm">Эрхийн багцууд</CardTitle>
            <CardDescription className="text-xs">
              Нийт {roles.length} багц
            </CardDescription>
          </CardHeader>
          <CardContent className="px-2 pb-0">
            {rolesLoading && roles.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-muted-foreground">
                Ачаалж байна…
              </p>
            ) : (
              <div className="grid min-w-0 gap-1">
                {roles.map((role) => {
                  const active = role.code === effectiveRoleCode;
                  return (
                    <div
                      key={role.id}
                      className={cn(
                        "group flex min-w-0 items-center justify-between gap-1.5 rounded-md px-2.5 py-2 text-left transition-colors",
                        active
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted/60 text-foreground"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedRoleCode(role.code)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-1.5">
                          <Shield className="size-3.5 shrink-0" />
                          <span className="truncate text-sm font-medium">
                            {role.name}
                          </span>
                        </div>
                        {role.description ? (
                          <p className="mt-0.5 truncate pl-5 text-[11px] text-muted-foreground">
                            {role.description}
                          </p>
                        ) : null}
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <Badge
                          variant={active ? "default" : "secondary"}
                          className="h-5 px-1.5 text-[10px]"
                        >
                          {role.permissionCodes.length}
                        </Badge>
                        {!role.isSystem ? (
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => handleDeleteRole(role.code, role.name)}
                            title="Багц устгах"
                            className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Selected Role Permissions */}
        <div className="grid gap-3">
          {selectedRole ? (
            <Card className="py-3">
              <CardContent className="flex flex-col gap-3 px-4 py-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-base font-semibold">
                      {selectedRole.name}
                    </h2>
                    <Badge variant="outline" className="h-5 px-1.5 text-[11px]">
                      {draftCodes.size} / {permissions.length} эрх
                    </Badge>
                  </div>
                  {selectedRole.description ? (
                    <p className="text-xs text-muted-foreground">
                      {selectedRole.description}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 gap-1.5"
                    disabled={!isDirty || saving}
                    onClick={handleSave}
                  >
                    <Save className="size-3.5" />
                    {saving ? "Хадгалж байна…" : "Хадгалах"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Цэс эсвэл эрх хайх…"
              className="h-8 text-sm sm:max-w-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8"
              onClick={toggleAll}
            >
              {allExpanded ? "Бүгдийг хураах" : "Бүгдийг дэлгэх"}
            </Button>
          </div>

          {loading && permissions.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-center text-sm text-muted-foreground">
                Ачаалж байна…
              </CardContent>
            </Card>
          ) : null}

          {!loading && !error && filteredGroups.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-center text-sm text-muted-foreground">
                Тохирох цэс эсвэл эрх олдсонгүй
              </CardContent>
            </Card>
          ) : null}

          {filteredGroups.length > 0 ? (
            <Card className="overflow-hidden py-0">
              <div className="divide-y divide-border">
                {filteredGroups.map((group) => {
                  const open = isGroupOpen(group.key);
                  const checkedCount = group.permissions.filter((p) =>
                    draftCodes.has(p.code)
                  ).length;
                  const allChecked =
                    group.permissions.length > 0 &&
                    checkedCount === group.permissions.length;

                  return (
                    <div key={group.key}>
                      <div className="flex items-center justify-between gap-2 px-4 py-2 transition-colors hover:bg-muted/50">
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <input
                            type="checkbox"
                            checked={allChecked}
                            onChange={() => toggleGroupPermissions(group)}
                            aria-label={`${group.title} бүх эрхийг сонгох`}
                            className="size-3.5 shrink-0 accent-primary"
                          />
                          <button
                            type="button"
                            onClick={() => toggleGroup(group.key)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            {open ? (
                              <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                            )}
                            <span className="w-6 shrink-0 text-xs font-semibold text-muted-foreground">
                              {group.order}.
                            </span>
                            <Shield
                              className={cn(
                                "size-3.5 shrink-0",
                                checkedCount === 0
                                  ? "text-muted-foreground/60"
                                  : "text-primary"
                              )}
                            />
                            <span
                              className={cn(
                                "truncate text-sm font-semibold",
                                checkedCount === 0
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                              )}
                            >
                              {group.title}
                            </span>
                          </button>
                        </div>
                        <Badge
                          variant={checkedCount > 0 ? "default" : "secondary"}
                          className="h-5 shrink-0 px-1.5 text-[11px]"
                        >
                          {checkedCount} / {group.permissions.length}
                        </Badge>
                      </div>

                      {open ? (
                        <ul className="divide-y divide-border/60 border-t border-border/60 bg-muted/20">
                          {group.permissions.map((perm) => {
                            const checked = draftCodes.has(perm.code);
                            return (
                              <li
                                key={perm.id}
                                className="flex items-center justify-between gap-2 px-4 py-1.5 pl-11"
                              >
                                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => togglePermission(perm.code)}
                                    className="size-3.5 shrink-0 accent-primary"
                                  />
                                  <span className="truncate text-xs font-medium text-foreground">
                                    {perm.name}
                                  </span>
                                </label>
                                <Badge
                                  variant={
                                    perm.category === "SIDEBAR_MENU"
                                      ? "default"
                                      : "outline"
                                  }
                                  className="h-5 shrink-0 px-1.5 text-[10px]"
                                >
                                  {perm.category === "SIDEBAR_MENU"
                                    ? "Цэс"
                                    : perm.category === "SYSTEM"
                                      ? "Систем"
                                      : "Үйлдэл"}
                                </Badge>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </Card>
          ) : null}
        </div>
      </div>

      {/* Create New Role Bundle Modal */}
      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md py-4">
            <CardHeader className="flex flex-row items-center justify-between px-5 pb-2 pt-0">
              <div>
                <CardTitle className="text-base">Шинэ эрхийн багц үүсгэх</CardTitle>
                <CardDescription className="text-xs">
                  Жишээ нь: Админ, Захирал, Салбарын менежер
                </CardDescription>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </CardHeader>
            <CardContent className="px-5 pb-0">
              <form onSubmit={handleCreateRole} className="grid gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="role-name" className="text-xs">
                    Багцын нэр *
                  </Label>
                  <Input
                    id="role-name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ж: Салбарын захирал"
                    autoFocus
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="role-desc" className="text-xs">
                    Тайлбар
                  </Label>
                  <Input
                    id="role-desc"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Багцын товч тайлбар (заавал биш)"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCreateOpen(false)}
                  >
                    Болих
                  </Button>
                  <Button type="submit" size="sm" disabled={creating}>
                    {creating ? "Үүсгэж байна…" : "Үүсгэх"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
