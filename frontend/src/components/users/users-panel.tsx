"use client";

import { FormEvent, useMemo, useState } from "react";
import { Mail, Plus, Search, UserCheck, UserMinus, Users } from "lucide-react";
import { toast } from "react-toastify";
import {
  useGetDepartmentsQuery,
  useGetUsersQuery,
  useSignUpMutation,
} from "@/generated";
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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keyword, setKeyword] = useState("");

  const { data, loading, error, refetch } = useGetUsersQuery({
    fetchPolicy: "cache-and-network",
  });
  const { data: deptData } = useGetDepartmentsQuery({
    fetchPolicy: "cache-and-network",
  });

  // signUp-ийг шууд дуудна: токеныг хадгалахгүй тул одоогийн session өөрчлөгдөхгүй
  const [createUser, { loading: creating }] = useSignUpMutation();

  const users = useMemo(() => data?.getUsers ?? [], [data]);
  const deptById = useMemo(
    () => new Map((deptData?.getDepartments ?? []).map((d) => [d.id, d])),
    [deptData]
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
    if (!name.trim() || !email.trim()) {
      toast.error("Нэр болон и-мэйл оруулна уу");
      return;
    }

    if (password.length < 6) {
      toast.error("Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой");
      return;
    }

    try {
      await createUser({
        variables: { name: name.trim(), email: email.trim(), password },
      });
      toast.success("Ажилтан амжилттай бүртгэгдлээ");
      setName("");
      setEmail("");
      setPassword("");
      setOpen(false);
      await refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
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
        <Button type="button" size="sm" className="h-8" onClick={() => setOpen(true)}>
          <Plus className="size-3.5" />
          Шинэ ажилтан
        </Button>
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
            Ажилчдын жагсаалт ({list.length})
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
                    <th className="px-4 py-2 font-medium">Албан тушаал / Нэгж</th>
                    <th className="px-4 py-2 text-right font-medium">Бүртгэсэн</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {list.map((user) => {
                    const dept = user.departmentId
                      ? deptById.get(user.departmentId)
                      : null;
                    const parentDept = dept?.parentId
                      ? deptById.get(dept.parentId)
                      : null;

                    return (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-muted/35"
                      >
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                              {getInitials(user.name)}
                            </span>
                            <span className="truncate font-medium text-foreground">
                              {user.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="size-3 shrink-0" />
                            {user.email}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          {dept ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="secondary" className="h-5 px-2 text-[11px]">
                                {dept.name}
                              </Badge>
                              {parentDept ? (
                                <span className="text-[11px] text-muted-foreground">
                                  {parentDept.name}
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <Badge
                              variant="outline"
                              className="h-5 px-2 text-[11px] font-normal text-muted-foreground"
                            >
                              Хуваарилагдаагүй
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right text-xs tabular-nums text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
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
            <div className="grid gap-1.5">
              <Label htmlFor="user-name" className="text-xs">
                Овог, нэр *
              </Label>
              <Input
                id="user-name"
                placeholder="Жишээ: Б. Болд"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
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
