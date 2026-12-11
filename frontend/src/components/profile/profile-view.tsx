"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Camera, Mail, Shield, Building2, Briefcase, Phone, UserRound } from "lucide-react";
import { useMeQuery } from "@/generated";
import { mockDepartments } from "@/lib/mock-departments";
import { mockRoles } from "@/lib/mock-roles";
import {
  loadProfileExtras,
  saveProfileExtras,
  type ProfileExtras,
} from "@/lib/profile-storage";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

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

export function ProfileView() {
  const { data, loading, error } = useMeQuery();
  const me = data?.me;

  const [extras, setExtras] = useState<ProfileExtras>({
    phone: "",
    position: "",
    departmentId: "",
    roleId: "",
    bio: "",
  });
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!me?.id) return;
    setExtras(loadProfileExtras(me.id));
    setDirty(false);
    setSaved(false);
  }, [me?.id]);

  const department = useMemo(
    () => mockDepartments.find((d) => d.id === extras.departmentId),
    [extras.departmentId]
  );
  const role = useMemo(
    () => mockRoles.find((r) => r.id === extras.roleId),
    [extras.roleId]
  );

  const initials = me?.name
    ? me.name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  function updateField<K extends keyof ProfileExtras>(key: K, value: ProfileExtras[K]) {
    setExtras((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setSaved(false);
  }

  function onSave(e: FormEvent) {
    e.preventDefault();
    if (!me?.id) return;
    saveProfileExtras(me.id, extras);
    setDirty(false);
    setSaved(true);
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Профайл ачаалж байна…
      </div>
    );
  }

  if (error || !me) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          {error?.message ?? "Профайл олдсонгүй. Дахин нэвтэрнэ үү."}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Профайл</h1>
        <p className="text-sm text-muted-foreground">
          Хувийн болон ажлын мэдээллээ харах, шинэчлэх
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-5 pt-6 sm:flex-row sm:items-center">
          <div className="relative">
            <Avatar className="size-20">
              <AvatarFallback className="bg-primary text-xl text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="absolute -bottom-1 -right-1 inline-flex size-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
              <Camera className="size-3.5" />
            </span>
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-semibold tracking-tight">{me.name}</h2>
              {role ? <Badge variant="secondary">{role.name}</Badge> : null}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5" />
                {me.email}
              </span>
              {department ? (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-3.5" />
                  {department.name}
                </span>
              ) : null}
              {extras.position ? (
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="size-3.5" />
                  {extras.position}
                </span>
              ) : null}
            </div>
            <p className="text-xs text-muted-foreground">
              Бүртгүүлсэн: {formatJoined(me.createdAt)}
            </p>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={onSave} className="grid gap-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="size-4 text-primary" />
                Хувийн мэдээлэл
              </CardTitle>
              <CardDescription>Нэвтрэлтийн үндсэн мэдээлэл</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="profile-name">Нэр</Label>
                <Input id="profile-name" value={me.name} disabled />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="profile-email">И-мэйл</Label>
                <Input id="profile-email" type="email" value={me.email} disabled />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="profile-phone">Утас</Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="profile-phone"
                    value={extras.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+976 …"
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="profile-bio">Товч танилцуулга</Label>
                <Textarea
                  id="profile-bio"
                  value={extras.bio}
                  onChange={(e) => updateField("bio", e.target.value)}
                  placeholder="Өөрийнхөө тухай…"
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Briefcase className="size-4 text-primary" />
                Ажлын мэдээлэл
              </CardTitle>
              <CardDescription>Алба, эрх, албан тушаал</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="profile-position">Албан тушаал</Label>
                <Input
                  id="profile-position"
                  value={extras.position}
                  onChange={(e) => updateField("position", e.target.value)}
                  placeholder="Жишээ: HR мэргэжилтэн"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="profile-department">Алба / хэлтэс</Label>
                <select
                  id="profile-department"
                  value={extras.departmentId}
                  onChange={(e) => updateField("departmentId", e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none"
                >
                  <option value="">Сонгох…</option>
                  {mockDepartments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="profile-role">Эрх</Label>
                <select
                  id="profile-role"
                  value={extras.roleId}
                  onChange={(e) => updateField("roleId", e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none"
                >
                  <option value="">Сонгох…</option>
                  {mockRoles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <Separator />

              <div className="rounded-xl border border-border bg-muted/40 p-3 text-sm">
                <p className="mb-2 flex items-center gap-1.5 font-medium">
                  <Shield className="size-3.5 text-primary" />
                  Одоогийн эрх
                </p>
                {role ? (
                  <div className="flex flex-wrap gap-1.5">
                    {role.permissions.slice(0, 6).map((p) => (
                      <Badge key={p} variant="outline" className="font-normal">
                        {p}
                      </Badge>
                    ))}
                    {role.permissions.length > 6 ? (
                      <Badge variant="outline" className="font-normal">
                        +{role.permissions.length - 6}
                      </Badge>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Эрх сонгоогүй байна</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {saved
              ? "Профайл хадгалагдлаа"
              : dirty
                ? "Хадгалаагүй өөрчлөлт байна"
                : "Өөрчлөлт байхгүй"}
          </p>
          <Button type="submit" disabled={!dirty}>
            Хадгалах
          </Button>
        </div>
      </form>
    </div>
  );
}
