"use client";

import { FormEvent, useMemo, useState } from "react";
import { Building2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  mockDepartments,
  type Department,
} from "@/lib/mock-departments";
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
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type DepartmentFormState = {
  name: string;
  code: string;
  description: string;
  head: string;
  parentId: string;
  active: boolean;
};

const emptyForm: DepartmentFormState = {
  name: "",
  code: "",
  description: "",
  head: "",
  parentId: "",
  active: true,
};

function DepartmentFormFields({
  form,
  setForm,
  departments,
  excludeId,
}: {
  form: DepartmentFormState;
  setForm: (next: DepartmentFormState) => void;
  departments: Department[];
  excludeId?: string;
}) {
  const parents = departments.filter((d) => d.id !== excludeId && !d.parentId);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="dept-name">Нэр</Label>
          <Input
            id="dept-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Жишээ: Хүний нөөцийн алба"
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="dept-code">Код</Label>
          <Input
            id="dept-code"
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
            placeholder="HR"
            required
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="dept-head">Албаны дарга</Label>
          <Input
            id="dept-head"
            value={form.head}
            onChange={(e) => setForm({ ...form, head: e.target.value })}
            placeholder="Нэр"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="dept-parent">Дээд алба</Label>
          <select
            id="dept-parent"
            value={form.parentId}
            onChange={(e) => setForm({ ...form, parentId: e.target.value })}
            className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none"
          >
            <option value="">Байхгүй</option>
            {parents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="dept-desc">Тайлбар</Label>
        <Textarea
          id="dept-desc"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Алба/хэлтсийн зориулалт…"
          rows={3}
        />
      </div>
      <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm">
        <span>Идэвхтэй</span>
        <Switch
          checked={form.active}
          onCheckedChange={(checked) => setForm({ ...form, active: checked })}
        />
      </label>
    </div>
  );
}

export function DepartmentsPanel() {
  const [departments, setDepartments] = useState<Department[]>(mockDepartments);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<DepartmentFormState>(emptyForm);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.head.toLowerCase().includes(q)
    );
  }, [departments, query]);

  function parentName(parentId?: string | null) {
    if (!parentId) return null;
    return departments.find((d) => d.id === parentId)?.name ?? null;
  }

  function openCreate() {
    setForm(emptyForm);
    setCreateOpen(true);
  }

  function openEdit(dept: Department) {
    setEditing(dept);
    setForm({
      name: dept.name,
      code: dept.code,
      description: dept.description,
      head: dept.head,
      parentId: dept.parentId ?? "",
      active: dept.active,
    });
    setEditOpen(true);
  }

  function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    const item: Department = {
      id: `dept-${Date.now()}`,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      head: form.head.trim() || "—",
      employeeCount: 0,
      parentId: form.parentId || null,
      active: form.active,
    };
    setDepartments((prev) => [item, ...prev]);
    setCreateOpen(false);
    setForm(emptyForm);
  }

  function onUpdate(e: FormEvent) {
    e.preventDefault();
    if (!editing || !form.name.trim() || !form.code.trim()) return;
    setDepartments((prev) =>
      prev.map((d) =>
        d.id === editing.id
          ? {
              ...d,
              name: form.name.trim(),
              code: form.code.trim().toUpperCase(),
              description: form.description.trim(),
              head: form.head.trim() || "—",
              parentId: form.parentId || null,
              active: form.active,
            }
          : d
      )
    );
    setEditOpen(false);
    setEditing(null);
  }

  function onDelete(dept: Department) {
    const hasChildren = departments.some((d) => d.parentId === dept.id);
    if (hasChildren) return;
    setDepartments((prev) => prev.filter((d) => d.id !== dept.id));
  }

  const activeCount = departments.filter((d) => d.active).length;
  const totalEmployees = departments.reduce((sum, d) => sum + d.employeeCount, 0);

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Алба / хэлтэс</h1>
          <p className="text-sm text-muted-foreground">
            Байгууллагын бүтэц, алба хэлтсүүдийг удирдах
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Алба хайх…"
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
              Шинэ алба
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg" showCloseButton>
              <DialogHeader>
                <DialogTitle>Шинэ алба / хэлтэс</DialogTitle>
                <DialogDescription>
                  Нэр, код, дээд алба болон даргыг оруулна уу
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={onCreate} className="grid gap-4">
                <DepartmentFormFields
                  form={form}
                  setForm={setForm}
                  departments={departments}
                />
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
            <CardDescription>Нийт алба</CardDescription>
            <CardTitle className="text-2xl">{departments.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Идэвхтэй</CardDescription>
            <CardTitle className="text-2xl">{activeCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Нийт ажилтан</CardDescription>
            <CardTitle className="text-2xl">{totalEmployees}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="size-4 text-primary" />
            Алба / хэлтсийн жагсаалт
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-border">
            {filtered.map((dept) => {
              const parent = parentName(dept.parentId);
              const hasChildren = departments.some((d) => d.parentId === dept.id);
              return (
                <li
                  key={dept.id}
                  className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">{dept.name}</p>
                      <Badge variant="outline">{dept.code}</Badge>
                      <Badge
                        variant={dept.active ? "secondary" : "outline"}
                        className={cn(
                          "font-normal",
                          !dept.active && "text-muted-foreground"
                        )}
                      >
                        {dept.active ? "Идэвхтэй" : "Идэвхгүй"}
                      </Badge>
                      {parent ? (
                        <span className="text-xs text-muted-foreground">
                          Дээд: {parent}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm text-muted-foreground">{dept.description}</p>
                    <p className="text-xs text-muted-foreground">
                      Дарга: {dept.head} · {dept.employeeCount} ажилтан
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(dept)}
                    >
                      <Pencil className="size-3.5" />
                      Засах
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={hasChildren}
                      onClick={() => onDelete(dept)}
                      className={cn(hasChildren && "opacity-50")}
                    >
                      <Trash2 className="size-3.5" />
                      Устгах
                    </Button>
                  </div>
                </li>
              );
            })}
            {filtered.length === 0 ? (
              <li className="px-6 py-10 text-center text-sm text-muted-foreground">
                Алба олдсонгүй
              </li>
            ) : null}
          </ul>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg" showCloseButton>
          <DialogHeader>
            <DialogTitle>Алба засах</DialogTitle>
            <DialogDescription>{editing?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onUpdate} className="grid gap-4">
            <DepartmentFormFields
              form={form}
              setForm={setForm}
              departments={departments}
              excludeId={editing?.id}
            />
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
