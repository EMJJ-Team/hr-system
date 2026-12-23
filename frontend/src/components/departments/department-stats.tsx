"use client";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type DepartmentStatsProps = {
  loading: boolean;
  directionsCount: number;
  unitsCount: number;
  positionsCount: number;
};

export function DepartmentStats({
  loading,
  directionsCount,
  unitsCount,
  positionsCount,
}: DepartmentStatsProps) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      <Card className="py-2.5">
        <CardHeader className="px-4 py-0">
          <CardDescription className="text-xs">Нийт чиглэл</CardDescription>
          <CardTitle className="text-lg">{loading ? "…" : directionsCount}</CardTitle>
        </CardHeader>
      </Card>
      <Card className="py-2.5">
        <CardHeader className="px-4 py-0">
          <CardDescription className="text-xs">Алба / Тасаг</CardDescription>
          <CardTitle className="text-lg">{loading ? "…" : unitsCount}</CardTitle>
        </CardHeader>
      </Card>
      <Card className="py-2.5">
        <CardHeader className="px-4 py-0">
          <CardDescription className="text-xs">Нийт албан тушаал</CardDescription>
          <CardTitle className="text-lg">{loading ? "…" : positionsCount}</CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}
