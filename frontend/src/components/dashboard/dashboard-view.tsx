"use client";

import Link from "next/link";
import { useGetUsersQuery } from "@/generated";
import { useAuth } from "@/providers/auth-provider";
import { DashboardCharts } from "./dashboard-charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardView() {
  const { user } = useAuth();
  const { data: usersData, loading } = useGetUsersQuery();
  const userCount = usersData?.getUsers.length ?? 0;

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Хянах самбар</h1>
        <p className="text-sm text-muted-foreground">
          Сайн байна уу{user?.name ? `, ${user.name}` : ""}!
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Нийт хэрэглэгч</CardTitle>
            <CardDescription>Систем дэх бүртгэлтэй хэрэглэгчид</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{loading ? "…" : userCount}</p>
            <Link href="/users" className="mt-4 inline-block">
              <Button variant="outline" size="sm">
                Ажилтнууд руу очих
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Таны профайл</CardTitle>
            <CardDescription>Одоо нэвтэрсэн хэрэглэгч</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="text-muted-foreground">Нэр:</span> {user?.name ?? "—"}
            </p>
            <p>
              <span className="text-muted-foreground">И-мэйл:</span> {user?.email ?? "—"}
            </p>
            <Link href="/profile" className="inline-block">
              <Button variant="outline" size="sm">
                Профайл харах
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <DashboardCharts />
    </div>
  );
}