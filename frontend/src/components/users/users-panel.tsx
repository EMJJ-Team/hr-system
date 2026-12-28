"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { Mail, Phone, Plus, Search, UserCheck, UserMinus, Users } from "lucide-react";
import { toast } from "react-toastify";
import {
  useCreateUserMutation,
  useGetDepartmentsQuery,
  useGetRolesQuery,
  useGetUsersQuery,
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
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return "Ажилтан үүсгэхэд алдаа гарлаа";
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toISOString().slice(0, 10);
}

export function UsersPanel() {
  const [open, setOpen] = useState(false);
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [directionId, setDirectionId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [positionId, setPositionId] = useState("");
  const [roleCode, setRoleCode] = useState("EMPLOYEE");
  const [keyword, setKeyword] = useState("");

  const { can, loading: permsLoading } = usePermissions();
  const canView = can("users_view_list");
  const canCreate = can("users_create");
  const canAssignRole = can("users_assign_role");
  const { user: me } = useAuth();
  const isSuperAdmin = Boolean(me?.roleCodes?.includes("SUPER_ADMIN"));

  const { data, loading, error, refetch } = useGetUsersQuery({
    skip: !canView,
    fetchPolicy: "cache-and-network",
  });
  const { data: deptData } = useGetDepartmentsQuery({
    fetchPolicy: "cache-and-network",
  });
  const { data: rolesData } = useGetRolesQuery({
    fetchPolicy: "cache-and-network",
  });

  const [createUser, { loading: creating }] = useCreateUserMutation();

  const users = useMemo(() => data?.getUsers ?? [], [data]);
  const allDepartments = useMemo(() => deptData?.getDepartments ?? [], [deptData]);
  const roleNameByCode = useMemo(
    () => new Map((rolesData?.getRoles ?? []).map((r) => [r.code, r.name])),
    [rolesData]
  );
  const deptById = useMemo(
    () => new Map(allDepartments.map((d) => [d.id, d])),
    [allDepartments]
  );

  const directions = useMemo(
    () => allDepartments.filter((d) => !d.parentId),
    [allDepartments]
  );

  const unitsForDirection = useMemo(
    () => (directionId ? allDepartments.filter((d) => d.parentId === directionId) : []),
    [allDepartments, directionId]
  );

  const positionsForUnit = useMemo(
    () => (unitId ? allDepartments.filter((d) => d.parentId === unitId) : []),
    [allDepartments, unitId]
  );

  const assignedCount = useMemo(
    () => users.filter((u) => Boolean(u.departmentId)).length,
    [users]
  );
  const unassignedCount = users.length - assignedCount;

  const list = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const deptName = u.departmentId
        ? (deptById.get(u.departmentId)?.name ?? "")
        : "";
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        deptName.toLowerCase().includes(q)
      );
    });
  }, [users, keyword, deptById]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedLast = lastName.trim();
    const trimmedFirst = firstName.trim();
    if (!trimmedLast || !trimmedFirst || !email.trim()) {
      toast.error("Овог, нэр болон и-мэйл оруулна уу");
      return;
    }

    if (password.length < 6) {
      toast.error("Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой");
      return;
    }

    const fullName = `${trimmedLast} ${trimmedFirst}`;
    const selectedDepartmentId = positionId || unitId || directionId || undefined;

    try {
      await createUser({
        variables: {
          input: {
            name: fullName,
            email: email.trim(),
            ...(phone.trim() ? { phone: phone.trim() } : {}),
            password,
            ...(selectedDepartmentId ? { departmentId: selectedDepartmentId } : {}),
            ...(canAssignRole && roleCode ? { roleCodes: [roleCode] } : {}),
          },
        },
      });
      toast.success("Ажилтан амжилттай бүртгэгдлээ");
      setLastName("");
      setFirstName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setDirectionId("");
      setUnitId("");
      setPositionId("");
      setRoleCode("EMPLOYEE");
      setOpen(false);
      await refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  if (!permsLoading && !canView) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Танд ажилтны жагсаалт харах эрх байхгүй байна.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="grid w-full gap-4">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Нэр, и-мэйл, албан тушаалаар хайх…"
            className="h-8 pl-8 text-sm"
          />
        </div>
        {canCreate ? (
          <Button type="button" size="sm" className="h-8" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" />
            Шинэ ажилтан
          </Button>
        ) : null}
      </div>

      {/* Stats */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        <Card className="py-2.5">
          <CardHeader className="px-4 py-0">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <Users className="size-3.5 text-primary" />
              Нийт ажилтан
            </CardDescription>
            <CardTitle className="text-lg">{loading && users.length === 0 ? "…" : users.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="py-2.5">
          <CardHeader className="px-4 py-0">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <UserCheck className="size-3.5 text-primary" />
              Хуваарилагдсан
            </CardDescription>
            <CardTitle className="text-lg">{loading && users.length === 0 ? "…" : assignedCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="py-2.5">
          <CardHeader className="px-4 py-0">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <UserMinus className="size-3.5 text-muted-foreground" />
              Хуваарилагдаагүй
            </CardDescription>
            <CardTitle className="text-lg">{loading && users.length === 0 ? "…" : unassignedCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : null}

      {/* Users Table Card */}
      <Card className="overflow-hidden py-0">
        <CardHeader className="border-b border-border px-4 py-2.5">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Users className="size-3.5 text-primary" />
            Ажилтны жагсаалт ({list.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading && users.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              Ачаалж байна…
            </div>
          ) : list.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              Ажилтан олдсонгүй
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/30 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 font-medium">Ажилтан</th>
                    <th className="px-4 py-2 font-medium">И-мэйл</th>
                    <th className="px-4 py-2 font-medium">Утас</th>
                    <th className="px-4 py-2 font-medium">Эрхийн багц</th>
                    <th className="px-4 py-2 text-right font-medium">Бүртгэсэн</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {list.map((user) => (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-4 py-2.5">
                        <Link
                          href={`/users/${user.id}`}
                          className="group flex items-center gap-2.5"
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {getInitials(user.name)}
                          </span>
                          <span className="truncate font-medium text-foreground group-hover:text-primary group-hover:underline">
                            {user.name}
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="size-3 shrink-0" />
                          {user.email}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">
                        {user.phone ? (
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Phone className="size-3 shrink-0" />
                            {user.phone}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {user.roleCodes.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {user.roleCodes.map((code) => (
                              <Badge
                                key={code}
                                variant="secondary"
                                className="h-5 px-2 text-[11px]"
                              >
                                {roleNameByCode.get(code) ?? code}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <Badge
                            variant="outline"
                            className="h-5 px-2 text-[11px] font-normal text-muted-foreground"
                          >
                            Оноогоогүй
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right text-xs tabular-nums text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Employee Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>Шинэ ажилтан бүртгэх</DialogTitle>
            <DialogDescription>
              Ажилтны нэр, и-мэйл болон нэвтрэх нууц үгийг оруулна уу
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="grid gap-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="user-last-name" className="text-xs">
                  Овог *
                </Label>
                <Input
                  id="user-last-name"
                  placeholder="Жишээ: Бат"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="user-first-name" className="text-xs">
                  Нэр *
                </Label>
                <Input
                  id="user-first-name"
                  placeholder="Жишээ: Болд"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="user-email" className="text-xs">
                И-мэйл *
              </Label>
              <Input
                id="user-email"
                type="email"
                placeholder="bold@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="user-phone" className="text-xs">
                Утасны дугаар
              </Label>
              <Input
                id="user-phone"
                type="tel"
                placeholder="9911-2233"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="user-password" className="text-xs">
                Нууц үг *
              </Label>
              <Input
                id="user-password"
                type="password"
                placeholder="Дор хаяж 6 тэмдэгт"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            {canAssignRole ? (
              <div className="grid gap-1.5">
                <Label htmlFor="user-role" className="text-xs">
                  Эрхийн багц
                </Label>
                <select
                  id="user-role"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {(rolesData?.getRoles ?? [])
                    .filter((r) => isSuperAdmin || r.code !== "SUPER_ADMIN")
                    .map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.name}
                      </option>
                    ))}
                </select>
              </div>
            ) : null}

            <div className="grid gap-1.5">
              <Label htmlFor="user-direction" className="text-xs">
                Чиглэл
              </Label>
              <select
                id="user-direction"
                value={directionId}
                onChange={(e) => {
                  setDirectionId(e.target.value);
                  setUnitId("");
                  setPositionId("");
                }}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="">Чиглэл сонгох…</option>
                {directions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="user-unit" className="text-xs">
                Алба / Тасаг
              </Label>
              <select
                id="user-unit"
                value={unitId}
                disabled={!directionId}
                onChange={(e) => {
                  setUnitId(e.target.value);
                  setPositionId("");
                }}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Алба / Тасаг сонгох…</option>
                {unitsForDirection.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.unitType === "TASAG" ? "Тасаг" : "Алба"})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="user-position" className="text-xs">
                Албан тушаал
              </Label>
              <select
                id="user-position"
                value={positionId}
                disabled={!unitId}
                onChange={(e) => setPositionId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Албан тушаал сонгох…</option>
                {positionsForUnit.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <DialogClose render={<Button type="button" variant="outline" size="sm" />}>
                Болих
              </DialogClose>
              <Button type="submit" size="sm" disabled={creating}>
                {creating ? "Бүртгэж байна…" : "Бүртгэх"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
