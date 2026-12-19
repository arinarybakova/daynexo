import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";

export default function PlannerPage() {
  return (
    <>
      <PageHeading
        eyebrow="Planner"
        title="Calendar and history"
        body="The month calendar and activity history will live here. Planned dates and completion dates will stay separate."
      />
      <EmptyState
        title="Calendar not built yet"
        body="This placeholder keeps navigation honest until the first task workflow is in place."
      />
    </>
  );
}
