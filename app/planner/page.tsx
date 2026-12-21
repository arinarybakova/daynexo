import { Suspense } from "react";
import { PlannerBoard } from "@/components/planner/planner-board";

export default function PlannerPage() {
  return (
    <Suspense fallback={<div className="min-h-40" />}>
      <PlannerBoard />
    </Suspense>
  );
}
