import { BackupExport } from "@/components/settings/backup-export";
import { InactiveTasks } from "@/components/settings/inactive-tasks";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";

export default function SettingsPage() {
  return (
    <>
      <PageHeading
        eyebrow="Settings"
        title="Profile and privacy"
        body="This version stays on this device. Accounts, cloud sync, and App Store distribution are not part of this local version."
      />
      <BackupExport />
      <InactiveTasks />
      <div className="mt-4">
        <EmptyState
          title="Local-only for now"
          body="Avatar choice and notification permissions will be added when those features exist."
        />
      </div>
    </>
  );
}
