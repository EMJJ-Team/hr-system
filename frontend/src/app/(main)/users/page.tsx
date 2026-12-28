import { UsersPanel } from "@/components/users";


// Opt out of Next instant-nav validation for this authenticated segment.
export const instant = false;

export default function UsersPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Ажилтнууд</h1>
        <p className="text-sm text-muted-foreground">Ажилтан хайх, нэмэх, жагсаах</p>
      </div>
      <UsersPanel />
    </div>
  );
}
