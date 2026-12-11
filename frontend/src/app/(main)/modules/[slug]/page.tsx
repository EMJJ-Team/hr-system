import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const titles: Record<string, string> = {
  notifications: "Мэдэгдэл",
  reports: "Удирдлагын тайлан",
  attendance: "Ирц бүртгэл",
  requests: "Хүсэлт гаргах",
  orders: "Захиалга",
  feedback: "Санал / Гомдол",
  menu: "Хоолны цэс",
  payroll: "Цалин",
  kpi: "Үнэлгээ (KPI)",
  training: "Сургалт хөгжил",
  health: "Эрүүл мэнд",
  licenses: "Лиценз / гэрчилгээ",
  policies: "Хууль / дотоод журам",
  assets: "Хөрөнгийн бүртгэл",
  chat: "Чат / Холбоо",
  ai: "AI туслах",
  documents: "Баримт / файл",
  settings: "Тохиргоо",
};

export const instant = false;

export default async function ModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const title = titles[slug] ?? slug;

  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">Энэ модуль удахгүй нэмэгдэнэ</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>Placeholder page — `/modules/{slug}`</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Менюний бүтэц бэлэн. Контентыг дараагийн алхамд холбоно.
        </CardContent>
      </Card>
    </div>
  );
}
