import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";

export default function ProgressPage() {
  return (
    <>
      <PageHeading
        eyebrow="Progress"
        title="Statistics and goals"
        body="Progress will use recorded activity only. No sample streaks or invented charts are shown."
      />
      <EmptyState
        title="Nothing to measure yet"
        body="Statistics appear after real tasks and check-ins exist."
      />
    </>
  );
}
