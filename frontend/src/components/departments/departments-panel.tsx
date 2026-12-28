"use client";

import { FormEvent, useMemo, useState } from "react";
import { Compass, Plus } from "lucide-react";
import { toast } from "react-toastify";
import {
  GetDepartmentsDocument,
  GetUsersDocument,
  useAssignUserDepartmentMutation,
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetDepartmentsQuery,
  useGetUsersQuery,
} from "@/generated";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/hooks/use-permissions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AssignUserDialog } from "./assign-user-dialog";
import { CreateDepartmentDialog } from "./create-department-dialog";
import { DeleteDepartmentDialog } from "./delete-department-dialog";
import { DepartmentStats } from "./department-stats";
import { DirectionItem } from "./direction-item";
import {
  emptyForm,
  getErrorMessage,
  getUnitLabel,
  type DeletingTarget,
  type DeptItem,
  type DirectionTreeNode,
  type FormState,
  type UserItem,
} from "./types";

export function DepartmentsPanel() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [openKeys, setOpenKeys] = useState<Record<string, boolean>>({});
  const [deletingTarget, setDeletingTarget] = useState<DeletingTarget | null>(null);
  const [assigningDept, setAssigningDept] = useState<DeptItem | null>(null);

  const { can } = usePermissions();
  const canViewUsers = can("users_view_list");
  // Эрхгүй үед дахин татвал mutation амжилттай ч алдаа гарна.
  const refetchUsers = canViewUsers ? [{ query: GetUsersDocument }] : [];

  const { data, loading, error } = useGetDepartmentsQuery({
    fetchPolicy: "cache-and-network",
  });

  const { data: usersData } = useGetUsersQuery({
    skip: !canViewUsers,
    fetchPolicy: "cache-and-network",
  });

  const [createDepartment, { loading: creating }] = useCreateDepartmentMutation({
    refetchQueries: [{ query: GetDepartmentsDocument }],
    awaitRefetchQueries: true,
  });

  const [deleteDepartment, { loading: deleting }] = useDeleteDepartmentMutation({
    refetchQueries: [{ query: GetDepartmentsDocument }, ...refetchUsers],
    awaitRefetchQueries: true,
  });

  const [assignUserDepartment, { loading: assigning }] = useAssignUserDepartmentMutation({
    refetchQueries: refetchUsers,
    awaitRefetchQueries: true,
  });

  const departments = useMemo(() => data?.getDepartments ?? [], [data]);
  const users = useMemo(() => usersData?.getUsers ?? [], [usersData]);

  const usersByDept = useMemo(() => {
    const map = new Map<string, UserItem[]>();
    for (const u of users) {
      if (!u.departmentId) continue;
      const list = map.get(u.departmentId) ?? [];
      list.push(u);
      map.set(u.departmentId, list);
    }
    return map;
  }, [users]);

  const deptById = useMemo(
    () => new Map(departments.map((d) => [d.id, d])),
    [departments]
  );

  // 3-level hierarchy: Чиглэл -> Алба / Тасаг -> Албан тушаал
  const { directions, childrenByParent, totalUnits, totalPositions } = useMemo(() => {
    const roots: DeptItem[] = [];
    const byParent = new Map<string, DeptItem[]>();

    for (const d of departments) {
      if (!d.parentId) {
        roots.push(d);
      } else {
        const list = byParent.get(d.parentId) ?? [];
        list.push(d);
        byParent.set(d.parentId, list);
      }
    }

    let unitCount = 0;
    let positionCount = 0;
    for (const dir of roots) {
      const units = byParent.get(dir.id) ?? [];
      unitCount += units.length;
      for (const unit of units) {
        positionCount += (byParent.get(unit.id) ?? []).length;
      }
    }

    return {
      directions: roots,
      childrenByParent: byParent,
      totalUnits: unitCount,
      totalPositions: positionCount,
    };
  }, [departments]);

  const filteredTree = useMemo<DirectionTreeNode[]>(() => {
    const q = query.trim().toLowerCase();

    return directions
      .map((dir) => {
        const units = childrenByParent.get(dir.id) ?? [];
        const dirMatches = !q || dir.name.toLowerCase().includes(q);

        const mappedUnits = units
          .map((unit) => {
            const positions = childrenByParent.get(unit.id) ?? [];
            const unitMatches = dirMatches || unit.name.toLowerCase().includes(q);
            const matchedPositions = unitMatches
              ? positions
              : positions.filter((p) => p.name.toLowerCase().includes(q));

            return {
              unit,
              positions: matchedPositions,
              keep: unitMatches || matchedPositions.length > 0,
            };
          })
          .filter((u) => u.keep)
          .map(({ unit, positions }) => ({ unit, positions }));

        return { dir, units: mappedUnits, keep: dirMatches || mappedUnits.length > 0 };
      })
      .filter((item) => item.keep)
      .map(({ dir, units }) => ({ dir, units }));
  }, [directions, childrenByParent, query]);

  const parentDeptForForm = useMemo(
    () => (form.parentId ? deptById.get(form.parentId) ?? null : null),
    [form.parentId, deptById]
  );

  function openCreateDirection() {
    setForm({ ...emptyForm, kind: "DIRECTION" });
    setOpen(true);
  }

  function openCreateUnit(directionId: string) {
    setForm({ ...emptyForm, parentId: directionId, kind: "UNIT", unitType: "ALBA" });
    setOpen(true);
  }

  function openCreatePosition(unitId: string) {
    setForm({ ...emptyForm, parentId: unitId, kind: "POSITION" });
    setOpen(true);
  }

  function toggleNode(id: string) {
    setOpenKeys((prev) => ({ ...prev, [id]: !(prev[id] ?? false) }));
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) {
      toast.error("Нэр оруулна уу");
      return;
    }

    const resolvedUnitType =
      form.kind === "DIRECTION"
        ? "DIRECTION"
        : form.kind === "POSITION"
          ? "POSITION"
          : form.unitType;

    try {
      await createDepartment({
        variables: {
          input: {
            name,
            description: "",
            ...(form.parentId ? { parentId: form.parentId } : {}),
            unitType: resolvedUnitType,
          },
        },
      });
      toast.success(`${getUnitLabel(resolvedUnitType, Boolean(form.parentId))} үүслээ`);
      if (form.parentId) {
        setOpenKeys((prev) => ({ ...prev, [form.parentId as string]: true }));
      }
      setForm(emptyForm);
      setOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function onConfirmDelete() {
    if (!deletingTarget) return;
    try {
      await deleteDepartment({ variables: { id: deletingTarget.dept.id } });
      const label = getUnitLabel(
        deletingTarget.dept.unitType,
        Boolean(deletingTarget.dept.parentId)
      );
      toast.success(`${label} устгагдлаа`);
      setDeletingTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function onAssignUser(userId: string, departmentId: string | null) {
    try {
      await assignUserDepartment({ variables: { userId, departmentId } });
      toast.success(departmentId ? "Ажилтан нэмэгдлээ" : "Ажилтан хасагдлаа");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  const isSearching = query.trim().length > 0;

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row sm:items-center">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Чиглэл, алба, тасаг, албан тушаал хайх…"
            className="h-8 text-sm sm:max-w-xs"
          />
          <Button type="button" size="sm" className="h-8" onClick={openCreateDirection}>
            <Plus className="size-3.5" />
            Шинэ чиглэл
          </Button>
        </div>
      </div>

      <DepartmentStats
        loading={loading}
        directionsCount={directions.length}
        unitsCount={totalUnits}
        positionsCount={totalPositions}
      />

      <Card className="overflow-hidden py-0">
        <CardHeader className="border-b border-border px-4 py-2.5">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Compass className="size-3.5 text-primary" />
            Байгууллагын бүтэц ({filteredTree.length} чиглэл)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {loading && departments.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                Ачаалж байна…
              </div>
            ) : null}

            {error ? (
              <div className="px-4 py-6 text-center text-sm text-destructive">
                {error.message}
              </div>
            ) : null}

            {filteredTree.map((node) => (
              <DirectionItem
                key={node.dir.id}
                node={node}
                isSearching={isSearching}
                openKeys={openKeys}
                usersByDept={usersByDept}
                assigning={assigning}
                onToggle={toggleNode}
                onCreateUnit={openCreateUnit}
                onCreatePosition={openCreatePosition}
                onOpenAssign={setAssigningDept}
                onRemoveMember={(userId) => void onAssignUser(userId, null)}
                onDelete={setDeletingTarget}
              />
            ))}

            {!loading && !error && filteredTree.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                Чиглэл олдсонгүй
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <CreateDepartmentDialog
        open={open}
        onOpenChange={setOpen}
        form={form}
        setForm={setForm}
        parentDept={parentDeptForForm}
        creating={creating}
        onSubmit={onCreate}
      />

      <DeleteDepartmentDialog
        target={deletingTarget}
        deleting={deleting}
        onClose={() => setDeletingTarget(null)}
        onConfirm={onConfirmDelete}
      />

      <AssignUserDialog
        dept={assigningDept}
        users={users}
        deptById={deptById}
        assigning={assigning}
        onClose={() => setAssigningDept(null)}
        onAssign={(userId, deptId) => void onAssignUser(userId, deptId)}
      />
    </div>
  );
}

export default DepartmentsPanel;
