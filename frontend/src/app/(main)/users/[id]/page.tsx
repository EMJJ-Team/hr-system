"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { ProfileView } from "@/components/profile";

function UserProfileContent() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : undefined;
  return <ProfileView userId={id} />;
}

export default function UserProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
          Профайл ачаалж байна…
        </div>
      }
    >
      <UserProfileContent />
    </Suspense>
  );
}
