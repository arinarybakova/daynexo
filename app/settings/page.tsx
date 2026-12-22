import { BackupExport } from "@/components/settings/backup-export";
import { HabitsAndGoals } from "@/components/settings/habits-and-goals";
import { InactiveTasks } from "@/components/settings/inactive-tasks";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";

export default function SettingsPage() {
  return (
    <>
      <PageHeading
        eyebrow="Me"
        title="Profile and privacy"
        body="This version stays on this device. Accounts, cloud sync, and App Store distribution are not part of this local version."
      />
      <div className="space-y-4">
        <ProfileSettings />
        <HabitsAndGoals />
        <BackupExport />
        <InactiveTasks />
        <EmptyState
          title="Local-only for now"
          body="Google Calendar, steps, calories, and MCP connections are planned later. Notification permissions and cloud sync will be added when those features exist."
          icon="spark"
        />
      </div>
    </>
  );
}
