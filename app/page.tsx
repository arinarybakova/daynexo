import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";

export default function TodayPage() {
  return (
    <>
      <PageHeading
        eyebrow="Today"
        title="What matters today"
        body="This first screen is ready. Tasks, check-offs, and reminders are not built yet, so nothing here is sample data."
      />
      <EmptyState
        title="No tasks yet"
        body="When task adding is ready, Today will show only what is due, not every item in the app."
      />
    </>
  );
}
