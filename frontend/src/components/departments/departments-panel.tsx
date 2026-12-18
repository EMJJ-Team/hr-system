"use client";

import { FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import { Building2, CalendarDays, Plus } from "lucide-react";
import { toast } from "react-toastify";
import {
  useCreateDepartmentMutation,
  useGetDepartmentsQuery,
} from "@/generated";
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

const emptyForm = { name: "", description: "" };

const noopSubscribe = () => () => {};
// "2026-11" гэх мэт: string тул render бүрд ижил утга буцаана
function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth()}`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("mn-MN", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return "Алдаа гарлаа. Дахин оролдоно уу.";
}

export function DepartmentsPanel() {
  const { data, loading, error } = useGetDepartmentsQuery();
  const [createDepartment, { loading: creating }] = useCreateDepartmentMutation({
    refetchQueries: ["GetDepartments"],
    awaitRefetchQueries: true,
  });

  const departments = useMemo(() => data?.getDepartments ?? [], [data]);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  // Сервер/prerender дээр null, browser дээр одоогийн сар
  const currentMonth = useSyncExternalStore(
    noopSubscribe,
    getCurrentMonthKey,
    () => null
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
    );
  }, [departments, query]);

  const thisMonthCount = useMemo(() => {
    if (!currentMonth) return null;
    return departments.filter((d) => {
      const created = new Date(d.createdAt);
      return `${created.getFullYear()}-${created.getMonth()}` === currentMonth;
    }).length;
  }, [departments, currentMonth]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const description = form.description.trim();

    if (!name || !description) {
      toast.error("Нэр болон тайлбарыг бөглөнө үү");
      return;
    }

    try {
      await createDepartment({ variables: { input: { name, description } } });
      toast.success("Алба үүслээ");
      setForm(emptyForm);
      setOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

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
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              if (next) setForm(emptyForm);
            }}
          >
            <DialogTrigger render={<Button />}>
              <Plus className="size-4" />
              Шинэ алба
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg" showCloseButton>
              <DialogHeader>
                <DialogTitle>Шинэ алба / хэлтэс</DialogTitle>
                <DialogDescription>Нэр болон тайлбарыг оруулна уу</DialogDescription>
              </DialogHeader>
              <form onSubmit={onCreate} className="grid gap-4">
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
                  <Label htmlFor="dept-desc">Тайлбар</Label>
                  <Textarea
                    id="dept-desc"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Алба/хэлтсийн зориулалт…"
                    rows={3}
                    required
                  />
                </div>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <DialogClose render={<Button type="button" variant="outline" />}>
                    Болих
                  </DialogClose>
                  <Button type="submit" disabled={creating}>
                    {creating ? "Үүсгэж байна…" : "Үүсгэх"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Нийт алба</CardDescription>
            <CardTitle className="text-2xl">{loading ? "…" : departments.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Энэ сард нэмэгдсэн</CardDescription>
            <CardTitle className="text-2xl">
              {loading || thisMonthCount === null ? "…" : thisMonthCount}
            </CardTitle>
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
            {loading ? (
              <li className="px-6 py-10 text-center text-sm text-muted-foreground">
                Ачаалж байна…
              </li>
            ) : null}

            {error ? (
              <li className="px-6 py-10 text-center text-sm text-destructive">
                {error.message}
              </li>
            ) : null}

            {filtered.map((dept) => (
              <li key={dept.id} className="flex flex-col gap-2 px-6 py-4">
                <p className="font-medium text-foreground">{dept.name}</p>
                <p className="text-sm text-muted-foreground">{dept.description}</p>
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="size-3.5" />
                  Үүсгэсэн: {formatDate(dept.createdAt)}
                </p>
              </li>
            ))}

            {!loading && !error && filtered.length === 0 ? (
              <li className="px-6 py-10 text-center text-sm text-muted-foreground">
                Алба олдсонгүй
              </li>
            ) : null}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export default DepartmentsPanel;