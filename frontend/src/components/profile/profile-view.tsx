"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Compass,
  Mail,
  Pencil,
  Phone,
  Save,
  Shield,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  GetMyPermissionsDocument,
  GetUserByIdDocument,
  GetUsersDocument,
  useAssignUserDepartmentMutation,
  useAssignUserRolesMutation,
  useDeleteUserMutation,
  useGetDepartmentsQuery,
  useGetRolesQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  type GetDepartmentsQuery,
} from "@/generated";
import { usePermissions } from "@/hooks/use-permissions";
import { useAuth, type AuthUser } from "@/providers/auth-provider";
import {
  loadProfileExtras,
  saveProfileExtras,
  type ProfileExtras,
} from "@/lib/profile-storage";
import { ChangePasswordDialog } from "@/components/profile/change-password-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Textarea } from "@/components/ui/textarea";

type DeptItem = GetDepartmentsQuery["getDepartments"][number];

function formatJoined(value?: string | null) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("mn-MN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function splitFullName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { lastName: "", firstName: parts[0] ?? "" };
  return { lastName: parts[0], firstName: parts.slice(1).join(" ") };
}

function resolveHierarchy(
  deptId: string | null | undefined,
  deptById: Map<string, DeptItem>
) {
  if (!deptId) {
    return { direction: null, unit: null, position: null };
  }
  const chain: DeptItem[] = [];
  let cursor: DeptItem | undefined = deptById.get(deptId);
  while (cursor && chain.length < 4) {
    chain.unshift(cursor);
    cursor = cursor.parentId ? deptById.get(cursor.parentId) : undefined;
  }
  return {
    direction: chain[0] ?? null,
    unit: chain[1] ?? null,
    position: chain[2] ?? null,
  };
}

export function ProfileView({ userId }: { userId?: string }) {
  const { user: me, ready } = useAuth();
  const isViewingOther = Boolean(userId && userId !== me?.id);

  const {
    permissions: myPermissions,
    can,
    canAny,
    loading: permsLoading,
  } = usePermissions();

  const isSuperAdmin = Boolean(me?.roleCodes?.includes("SUPER_ADMIN"));
  const canViewOther = isSuperAdmin || can("users_view_profile");
  const canEditPersonal =
    isSuperAdmin ||
    (isViewingOther
      ? canAny(["users_update", "users_update_personal"])
      : can("profile_update_own"));
  const canEditEmail =
    isSuperAdmin || can(isViewingOther ? "users_update" : "profile_update_own");
  const canChangePassword =
    isSuperAdmin ||
    can(isViewingOther ? "users_reset_password" : "profile_change_password");
  const canEditOtherWork = isSuperAdmin || canAny(["users_update", "users_assign_department"]);
  const canDeleteUser = isSuperAdmin || can("users_delete");

  const {
    data: targetData,
    loading: targetLoading,
    error: targetError,
  } = useGetUserByIdQuery({
    variables: { userId: userId ?? "" },
    skip: !isViewingOther || permsLoading || !canViewOther,
    fetchPolicy: "cache-and-network",
  });

  const { data: deptData, loading: deptLoading } = useGetDepartmentsQuery({
    fetchPolicy: "cache-and-network",
  });

  const profileUser = isViewingOther ? (targetData?.getUserById ?? null) : me;
  // Супер админы эрхийг зөвхөн супер админ өөрчилнө.
  const canAssignRole =
    isSuperAdmin ||
    (can("users_assign_role") && !profileUser?.roleCodes.includes("SUPER_ADMIN"));

  if (
    (!isViewingOther && !ready) ||
    permsLoading ||
    (isViewingOther && canViewOther && targetLoading && !targetData) ||
    (deptLoading && !deptData)
  ) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Профайл ачаалж байна…
      </div>
    );
  }

  if (isViewingOther && !canViewOther) {
    return (
      <div className="grid gap-3">
        <Link
          href="/users"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Ажилтны жагсаалт руу буцах
        </Link>
        <Alert variant="destructive">
          <AlertDescription>
            Танд бусдын профайл харах эрх байхгүй байна.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isViewingOther && targetError) {
    return (
      <div className="grid gap-3">
        <Link
          href="/users"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Ажилтны жагсаалт руу буцах
        </Link>
        <Alert variant="destructive">
          <AlertDescription>{targetError.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Профайл олдсонгүй.</AlertDescription>
      </Alert>
    );
  }

  return (
    <ProfileForm
      key={`${profileUser.id}:${profileUser.departmentId ?? ""}:${profileUser.name}:${profileUser.email}:${profileUser.phone ?? ""}:${profileUser.roleCodes.join(",")}`}
      user={profileUser}
      isOwnProfile={!isViewingOther}
      departments={deptData?.getDepartments ?? []}
      myPermissions={myPermissions}
      canEditPersonal={canEditPersonal}
      canEditEmail={canEditEmail}
      canChangePassword={canChangePassword}
      canEditOtherWork={canEditOtherWork}
      canAssignRole={canAssignRole}
      canDeleteUser={canDeleteUser}
    />
  );
}

function ProfileForm({
  user,
  isOwnProfile,
  departments,
  myPermissions,
  canEditPersonal,
  canEditEmail,
  canChangePassword,
  canEditOtherWork,
  canAssignRole,
  canDeleteUser,
}: {
  user: AuthUser;
  isOwnProfile: boolean;
  departments: DeptItem[];
  myPermissions: Array<{ id: string; code: string; name: string; category: string }>;
  canEditPersonal: boolean;
  canEditEmail: boolean;
  canChangePassword: boolean;
  canEditOtherWork: boolean;
  canAssignRole: boolean;
  canDeleteUser: boolean;
}) {
  const router = useRouter();
  const deptById = useMemo(
    () => new Map(departments.map((d) => [d.id, d])),
    [departments]
  );

  const initialHierarchy = useMemo(
    () => resolveHierarchy(user.departmentId, deptById),
    [user.departmentId, deptById]
  );

  const [extras, setExtras] = useState<ProfileExtras>(() => {
    const loaded = loadProfileExtras(user.id);
    return {
      ...loaded,
      phone: loaded.phone || user.phone || "",
    };
  });
  const [directionId, setDirectionId] = useState(
    () => initialHierarchy.direction?.id ?? ""
  );
  const [unitId, setUnitId] = useState(() => initialHierarchy.unit?.id ?? "");
  const [positionId, setPositionId] = useState(
    () => initialHierarchy.position?.id ?? ""
  );
  const currentRoleCode = user.roleCodes[0] ?? "";
  const [selectedRoleCode, setSelectedRoleCode] = useState(currentRoleCode);
  const [editingWork, setEditingWork] = useState(false);
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  const { data: rolesData } = useGetRolesQuery({
    skip: isOwnProfile,
    fetchPolicy: "cache-and-network",
  });

  // Жагсаалт харах эрхгүй үед дахин татвал mutation амжилттай ч алдаа гарна.
  const refetchUsers = myPermissions.some((p) => p.code === "users_view_list")
    ? [{ query: GetUsersDocument }]
    : [];

  const [assignUserDepartment, { loading: savingDept }] =
    useAssignUserDepartmentMutation({
      refetchQueries: [
        { query: GetUserByIdDocument, variables: { userId: user.id } },
        ...refetchUsers,
      ],
      awaitRefetchQueries: true,
    });

  const [assignUserRoles, { loading: savingRoles }] = useAssignUserRolesMutation({
    refetchQueries: [
      { query: GetUserByIdDocument, variables: { userId: user.id } },
      ...refetchUsers,
      { query: GetMyPermissionsDocument },
    ],
    awaitRefetchQueries: true,
  });

  const [deleteUserMutation, { loading: deletingUser }] = useDeleteUserMutation({
    refetchQueries: refetchUsers,
    awaitRefetchQueries: true,
  });

  const [updateUserMutation, { loading: savingProfile }] = useUpdateUserMutation({
    refetchQueries: [
      { query: GetUserByIdDocument, variables: { userId: user.id } },
      ...refetchUsers,
    ],
    awaitRefetchQueries: true,
  });

  const canEditDept = isOwnProfile || canEditOtherWork;
  const canOpenWorkModal = canEditDept || (!isOwnProfile && canAssignRole);

  const initialName = useMemo(() => splitFullName(user.name), [user.name]);
  const [lastName, setLastName] = useState(initialName.lastName);
  const [firstName, setFirstName] = useState(initialName.firstName);
  const [email, setEmail] = useState(user.email);

  const initials = user.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  const directions = useMemo(
    () => departments.filter((d) => !d.parentId),
    [departments]
  );
  const unitsForDirection = useMemo(
    () => (directionId ? departments.filter((d) => d.parentId === directionId) : []),
    [departments, directionId]
  );
  const positionsForUnit = useMemo(
    () => (unitId ? departments.filter((d) => d.parentId === unitId) : []),
    [departments, unitId]
  );

  const selectedDirection = directionId ? deptById.get(directionId) : null;
  const selectedUnit = unitId ? deptById.get(unitId) : null;
  const selectedPosition = positionId ? deptById.get(positionId) : null;

  const menuPermissions = useMemo(
    () => myPermissions.filter((p) => p.category === "SIDEBAR_MENU"),
    [myPermissions]
  );
  const roles = useMemo(() => rolesData?.getRoles ?? [], [rolesData]);
  const { user: me } = useAuth();
  const assignableRoles = me?.roleCodes?.includes("SUPER_ADMIN")
    ? roles
    : roles.filter((r) => r.code !== "SUPER_ADMIN");

  function updateExtra<K extends keyof ProfileExtras>(key: K, value: ProfileExtras[K]) {
    setExtras((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setSaved(false);
  }

  async function onSaveWorkModal(e: FormEvent) {
    e.preventDefault();
    const targetDeptId = positionId || unitId || directionId || null;

    try {
      if (canEditDept && targetDeptId !== (user.departmentId ?? null)) {
        await assignUserDepartment({
          variables: { userId: user.id, departmentId: targetDeptId },
        });
      }
      if (
        !isOwnProfile &&
        canAssignRole &&
        selectedRoleCode &&
        selectedRoleCode !== currentRoleCode
      ) {
        await assignUserRoles({
          variables: { userId: user.id, roleCodes: [selectedRoleCode] },
        });
      }
      setEditingWork(false);
      toast.success("Ажлын мэдээлэл шинэчлэгдлээ");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Хадгалахад алдаа гарлаа");
    }
  }

  async function onConfirmDeleteUser() {
    try {
      await deleteUserMutation({ variables: { userId: user.id } });
      toast.success("Ажилтан устгагдлаа");
      setDeleteOpen(false);
      router.push("/users");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Устгахад алдаа гарлаа");
    }
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    const trimmedLast = lastName.trim();
    const trimmedFirst = firstName.trim();
    if (!trimmedLast || !trimmedFirst) {
      toast.error("Овог болон нэр оруулна уу");
      return;
    }
    if (!email.trim()) {
      toast.error("И-мэйл оруулна уу");
      return;
    }

    try {
      if (canEditPersonal && editingPersonal) {
        await updateUserMutation({
          variables: {
            userId: user.id,
            input: {
              name: `${trimmedLast} ${trimmedFirst}`,
              ...(canEditEmail ? { email: email.trim() } : {}),
              phone: extras.phone.trim(),
            },
          },
        });
      }
      saveProfileExtras(user.id, extras);
      setEditingPersonal(false);
      setDirty(false);
      setSaved(true);
      toast.success("Профайл амжилттай хадгалагдлаа");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Хадгалахад алдаа гарлаа");
    }
  }

  function cancelPersonalEdit() {
    setLastName(initialName.lastName);
    setFirstName(initialName.firstName);
    setEmail(user.email);
    setExtras((prev) => ({
      ...prev,
      phone: user.phone || loadProfileExtras(user.id).phone || "",
    }));
    setEditingPersonal(false);
    setDirty(false);
  }

  const saving = savingDept || savingRoles || savingProfile;

  return (
    <div className="grid w-full gap-4">
      {!isOwnProfile ? (
        <Link
          href="/users"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Ажилтны жагсаалт руу буцах
        </Link>
      ) : null}

      {/* Header Summary Card */}
      <Card className="py-4">
        <CardContent className="flex flex-col gap-4 px-5 py-0 sm:flex-row sm:items-center">
          <Avatar className="size-16 shrink-0">
            <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">
                {user.name}
              </h2>
              {selectedPosition ? (
                <Badge variant="default" className="h-5 px-2 text-[11px]">
                  {selectedPosition.name}
                </Badge>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5" />
                {user.email}
              </span>
              {selectedDirection ? (
                <span className="inline-flex items-center gap-1.5">
                  <Compass className="size-3.5" />
                  {selectedDirection.name}
                </span>
              ) : null}
              {selectedUnit ? (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-3.5" />
                  {selectedUnit.name}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                Бүртгүүлсэн: {formatJoined(user.createdAt)}
              </span>
            </div>
          </div>

          {canChangePassword ? (
            <ChangePasswordDialog
              userId={user.id}
              userName={user.name}
              isOwnProfile={isOwnProfile}
            />
          ) : null}
          {!isOwnProfile && canDeleteUser ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="h-8 shrink-0 gap-1.5"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="size-3.5" />
              Устгах
            </Button>
          ) : null}
        </CardContent>
      </Card>

      {/* Main Profile Form */}
      <form onSubmit={onSave} className="grid gap-4">
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Personal Info */}
          <Card className="py-4">
            <CardHeader className="flex flex-row items-start justify-between gap-2 px-5 pb-3 pt-0">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <UserRound className="size-4 text-primary" />
                  Хувийн мэдээлэл
                </CardTitle>
                <CardDescription className="text-xs">
                  Үндсэн бүртгэлийн болон холбоо барих мэдээлэл
                </CardDescription>
              </div>
              {canEditPersonal ? (
                editingPersonal ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2.5 text-xs"
                    onClick={cancelPersonalEdit}
                    disabled={saving}
                  >
                    Болих
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1 px-2.5 text-xs"
                    onClick={() => setEditingPersonal(true)}
                  >
                    <Pencil className="size-3" />
                    Засах
                  </Button>
                )
              ) : null}
            </CardHeader>
            <CardContent className="grid gap-3.5 px-5 pb-0">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="profile-last-name" className="text-xs">
                    Овог
                  </Label>
                  <Input
                    id="profile-last-name"
                    value={lastName}
                    disabled={!editingPersonal}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      setDirty(true);
                      setSaved(false);
                    }}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="profile-first-name" className="text-xs">
                    Нэр
                  </Label>
                  <Input
                    id="profile-first-name"
                    value={firstName}
                    disabled={!editingPersonal}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      setDirty(true);
                      setSaved(false);
                    }}
                    className="h-8 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="profile-email" className="text-xs">
                  И-мэйл
                </Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={email}
                  disabled={!editingPersonal || !canEditEmail}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setDirty(true);
                    setSaved(false);
                  }}
                  className="h-8 text-sm"
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="profile-phone" className="text-xs">
                  Утас
                </Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="profile-phone"
                    value={extras.phone}
                    disabled={!editingPersonal}
                    onChange={(e) => updateExtra("phone", e.target.value)}
                    placeholder="+976 …"
                    className="h-8 pl-8 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="profile-bio" className="text-xs">
                  Товч танилцуулга
                </Label>
                <Textarea
                  id="profile-bio"
                  value={extras.bio}
                  disabled={isOwnProfile ? !canEditPersonal : !editingPersonal}
                  onChange={(e) => updateExtra("bio", e.target.value)}
                  placeholder="Товч мэдээлэл…"
                  rows={3}
                  className="text-sm"
                />
              </div>
            </CardContent>
          </Card>

          {/* Work & Org Info */}
          <Card className="py-4">
            <CardHeader className="flex flex-row items-start justify-between gap-2 px-5 pb-3 pt-0">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Briefcase className="size-4 text-primary" />
                  Ажлын мэдээлэл
                </CardTitle>
                <CardDescription className="text-xs">
                  Харьяалагдах чиглэл, алба/тасаг, албан тушаал болон эрх
                </CardDescription>
              </div>
              {canOpenWorkModal ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1 px-2.5 text-xs"
                  onClick={() => setEditingWork(true)}
                >
                  <Pencil className="size-3" />
                  Засах
                </Button>
              ) : null}
            </CardHeader>
            <CardContent className="grid gap-3.5 px-5 pb-0">
              <div className="divide-y divide-border rounded-lg border border-border bg-muted/20">
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">Чиглэл</span>
                  <span className="text-right font-medium text-foreground">
                    {selectedDirection?.name ?? "Сонгоогүй"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">Алба / Тасаг</span>
                  <span className="text-right font-medium text-foreground">
                    {selectedUnit ? (
                      <span className="inline-flex items-center gap-1.5">
                        {selectedUnit.name}
                        <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                          {selectedUnit.unitType === "TASAG" ? "Тасаг" : "Алба"}
                        </Badge>
                      </span>
                    ) : (
                      "Сонгоогүй"
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">Албан тушаал</span>
                  <span className="text-right font-medium text-foreground">
                    {selectedPosition ? (
                      <Badge variant="default" className="h-5 px-2 text-[11px]">
                        {selectedPosition.name}
                      </Badge>
                    ) : (
                      "Сонгоогүй"
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">Эрх</span>
                  <span className="text-right font-medium text-foreground">
                    {isOwnProfile ? (
                      <Badge variant="secondary" className="h-5 px-2 text-[11px]">
                        {myPermissions.length} эрх
                      </Badge>
                    ) : user.roleCodes.length > 0 ? (
                      <span className="inline-flex flex-wrap justify-end gap-1">
                        {user.roleCodes.map((code) => (
                          <Badge
                            key={code}
                            variant="secondary"
                            className="h-5 px-2 text-[11px]"
                          >
                            {roles.find((r) => r.code === code)?.name ?? code}
                          </Badge>
                        ))}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Оноогоогүй</span>
                    )}
                  </span>
                </div>
              </div>

              {isOwnProfile && menuPermissions.length > 0 ? (
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                      <Shield className="size-3.5 text-primary" />
                      Нээлттэй цэсүүд
                    </span>
                    <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                      {menuPermissions.length} цэс
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {menuPermissions.slice(0, 8).map((p) => (
                      <Badge
                        key={p.id}
                        variant="outline"
                        className="h-5 px-2 text-[11px] font-normal"
                      >
                        {p.name.replace(/\s*цэс харах$/i, "")}
                      </Badge>
                    ))}
                    {menuPermissions.length > 8 ? (
                      <Badge
                        variant="outline"
                        className="h-5 px-2 text-[11px] font-normal"
                      >
                        +{menuPermissions.length - 8} цэс
                      </Badge>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {/* Save Bar */}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {saved ? (
              <>
                <Check className="size-3.5 text-primary" />
                Профайл хадгалагдлаа
              </>
            ) : dirty ? (
              "Хадгалаагүй өөрчлөлт байна"
            ) : (
              "Өөрчлөлт байхгүй"
            )}
          </p>
          <Button
            type="submit"
            size="sm"
            className="h-8 gap-1.5"
            disabled={!dirty || saving}
          >
            <Save className="size-3.5" />
            {saving ? "Хадгалж байна…" : "Хадгалах"}
          </Button>
        </div>
      </form>

      {/* Edit Work Info Modal */}
      <Dialog
        open={editingWork}
        onOpenChange={(next) => {
          if (!next && !saving) {
            setDirectionId(initialHierarchy.direction?.id ?? "");
            setUnitId(initialHierarchy.unit?.id ?? "");
            setPositionId(initialHierarchy.position?.id ?? "");
            setSelectedRoleCode(currentRoleCode);
            setEditingWork(false);
          }
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>Ажлын мэдээлэл засах</DialogTitle>
            <DialogDescription>
              {user.name}-ийн харьяалагдах чиглэл, алба/тасаг, албан тушаал болон эрхийг сонгоно уу
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSaveWorkModal} className="grid gap-3.5">
            <div className="grid gap-1.5">
              <Label htmlFor="modal-direction" className="text-xs">
                Чиглэл
              </Label>
              <select
                id="modal-direction"
                value={directionId}
                onChange={(e) => {
                  setDirectionId(e.target.value);
                  setUnitId("");
                  setPositionId("");
                }}
                className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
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
              <Label htmlFor="modal-unit" className="text-xs">
                Алба / Тасаг
              </Label>
              <select
                id="modal-unit"
                value={unitId}
                disabled={!directionId}
                onChange={(e) => {
                  setUnitId(e.target.value);
                  setPositionId("");
                }}
                className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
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
              <Label htmlFor="modal-position" className="text-xs">
                Албан тушаал
              </Label>
              <select
                id="modal-position"
                value={positionId}
                disabled={!unitId}
                onChange={(e) => setPositionId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Албан тушаал сонгох…</option>
                {positionsForUnit.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {!isOwnProfile && canAssignRole ? (
              <div className="grid gap-1.5">
                <Label htmlFor="modal-role-assign" className="text-xs">
                  Эрхийн багц оноох
                </Label>
                <select
                  id="modal-role-assign"
                  value={selectedRoleCode}
                  onChange={(e) => setSelectedRoleCode(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <option value="">Эрхийн багц сонгох (өөрчлөх бол)…</option>
                  {assignableRoles.map((r) => (
                    <option key={r.id} value={r.code}>
                      {r.name} ({r.permissionCodes.length} эрх)
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <DialogClose render={<Button type="button" variant="outline" size="sm" />}>
                Болих
              </DialogClose>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Хадгалж байна…" : "Хадгалах"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete User Confirmation Modal */}
      <Dialog
        open={deleteOpen}
        onOpenChange={(next) => {
          if (!next && !deletingUser) setDeleteOpen(false);
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>Ажилтан устгах</DialogTitle>
            <DialogDescription>
              &ldquo;{user.name}&rdquo; ({user.email}) ажилтны бүртгэлийг устгахдаа итгэлтэй байна уу? Энэ үйлдлийг буцаах боломжгүй.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={deletingUser}
              onClick={() => setDeleteOpen(false)}
            >
              Болих
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deletingUser}
              onClick={onConfirmDeleteUser}
            >
              {deletingUser ? "Устгаж байна…" : "Устгах"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
