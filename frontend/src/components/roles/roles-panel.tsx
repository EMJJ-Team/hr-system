"use client";

import { FormEvent, useMemo, useState } from "react";
import { Pencil, Plus, Shield, Trash2 } from "lucide-react";
import {
  ALL_PERMISSIONS,
  PERMISSION_LABELS,
  mockRoles,
  type Permission,
  type Role,
} from "@/lib/mock-roles";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type RoleFormState = {
  name: string;
  code: string;
  description: string;
  permissions: Permission[];
};

const emptyForm: RoleFormState = {
  name: "",
  code: "",
  description: "",
  permissions: [],
};

function RoleFormFields({
  form,
  setForm,
}: {
  form: RoleFormState;
  setForm: (next: RoleFormState) => void;
}) {
  function togglePermission(permission: Permission) {
    setForm({
      ...form,
      permissions: form.permissions.includes(permission)
        ? form.permissions.filter((p) => p !== permission)
        : [...form.permissions, permission],
    });
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="role-name">Нэр</Label>
          <Input
            id="role-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Жишээ: HR менежер"
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="role-code">Код</Label>
          <Input
            id="role-code"
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
            placeholder="HR_MANAGER"
            required
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="role-desc">Тайлбар</Label>
        <Textarea
          id="role-desc"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Эрхийн зориулалт…"
          rows={3}
        />
      </div>
      <div className="grid gap-2">
        <Label>Зөвшөөрлүүд</Label>
        <div className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-2">
          {ALL_PERMISSIONS.map((permission) => (
            <label
              key={permission}
              className="flex cursor-pointer items-center gap-2 text-sm text-foreground/80"
            >
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={form.permissions.includes(permission)}
                onChange={() => togglePermission(permission)}
              />
              {PERMISSION_LABELS[permission]}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RolesPanel() {
  const [roles, setRoles] = useState<Role[]>(mockRoles);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);
  const [form, setForm] = useState<RoleFormState>(emptyForm);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [roles, query]);

  function openCreate() {
    setForm(emptyForm);
    setCreateOpen(true);
  }

  function openEdit(role: Role) {
    setEditing(role);
    setForm({
      name: role.name,
      code: role.code,
      description: role.description,
      permissions: [...role.permissions],
    });
    setEditOpen(true);
  }

  function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    const item: Role = {
      id: `role-${Date.now()}`,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      permissions: form.permissions,
      userCount: 0,
    };
    setRoles((prev) => [item, ...prev]);
    setCreateOpen(false);
    setForm(emptyForm);
  }

  function onUpdate(e: FormEvent) {
    e.preventDefault();
    if (!editing || !form.name.trim() || !form.code.trim()) return;
    setRoles((prev) =>
      prev.map((r) =>
        r.id === editing.id
          ? {
              ...r,
              name: form.name.trim(),
              code: form.code.trim().toUpperCase(),
              description: form.description.trim(),
              permissions: form.permissions,
            }
          : r
      )
    );
    setEditOpen(false);
    setEditing(null);
  }

  function onDelete(role: Role) {
    if (role.system) return;
    setRoles((prev) => prev.filter((r) => r.id !== role.id));
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Эрхүүд</h1>
          <p className="text-sm text-muted-foreground">
            Системийн үүрэг, зөвшөөрлийг удирдах
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Эрх хайх…"
            className="sm:max-w-xs"
          />
          <Dialog
            open={createOpen}
            onOpenChange={(open) => {
              setCreateOpen(open);
              if (open) openCreate();
            }}
          >
            <DialogTrigger render={<Button />}>
              <Plus className="size-4" />
              Шинэ эрх
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg" showCloseButton>
              <DialogHeader>
                <DialogTitle>Шинэ эрх үүсгэх</DialogTitle>
                <DialogDescription>
                  Нэр, код болон зөвшөөрлүүдийг сонгоно уу
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={onCreate} className="grid gap-4">
                <RoleFormFields form={form} setForm={setForm} />
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <DialogClose render={<Button type="button" variant="outline" />}>
                    Болих
                  </DialogClose>
                  <Button type="submit">Үүсгэх</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Нийт эрх</CardDescription>
            <CardTitle className="text-2xl">{roles.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Системийн эрх</CardDescription>
            <CardTitle className="text-2xl">
              {roles.filter((r) => r.system).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Нийт хэрэглэгч</CardDescription>
            <CardTitle className="text-2xl">
              {roles.reduce((sum, r) => sum + r.userCount, 0)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="size-4 text-primary" />
            Эрхийн жагсаалт
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-border">
            {filtered.map((role) => (
              <li
                key={role.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-foreground">{role.name}</p>
                    <Badge variant="outline">{role.code}</Badge>
                    {role.system ? (
                      <Badge className="bg-primary text-primary-foreground hover:bg-primary">
                        Систем
                      </Badge>
                    ) : null}
                    <span className="text-xs text-muted-foreground">
                      {role.userCount} хэрэглэгч
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {role.permissions.slice(0, 4).map((p) => (
                      <Badge key={p} variant="secondary" className="font-normal">
                        {PERMISSION_LABELS[p]}
                      </Badge>
                    ))}
                    {role.permissions.length > 4 ? (
                      <Badge variant="secondary" className="font-normal">
                        +{role.permissions.length - 4}
                      </Badge>
                    ) : null}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(role)}
                  >
                    <Pencil className="size-3.5" />
                    Засах
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={role.system}
                    onClick={() => onDelete(role)}
                    className={cn(role.system && "opacity-50")}
                  >
                    <Trash2 className="size-3.5" />
                    Устгах
                  </Button>
                </div>
              </li>
            ))}
            {filtered.length === 0 ? (
              <li className="px-6 py-10 text-center text-sm text-muted-foreground">
                Эрх олдсонгүй
              </li>
            ) : null}
          </ul>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg" showCloseButton>
          <DialogHeader>
            <DialogTitle>Эрх засах</DialogTitle>
            <DialogDescription>{editing?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onUpdate} className="grid gap-4">
            <RoleFormFields form={form} setForm={setForm} />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <DialogClose render={<Button type="button" variant="outline" />}>
                Болих
              </DialogClose>
              <Button type="submit">Хадгалах</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
