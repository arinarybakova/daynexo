import { Suspense } from "react";
import { MeBoard } from "@/components/settings/me-board";

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="min-h-40" />}>
      <MeBoard />
    </Suspense>
  );
}
