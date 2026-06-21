import { Card, CardContent } from "@/components/ui/card";
import { UserCard } from "@/components/user-card";
import type { AuditReport as AuditReportData } from "@/lib/types";

export function AuditReport({ report }: { report: AuditReportData }) {
  const { failedGroups, failedProjects } = report.warnings;
  const hasWarnings = failedGroups > 0 || failedProjects > 0;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap gap-x-8 gap-y-2 py-4 text-sm">
          <Stat label="Total Users" value={report.totalUsers} />
        </CardContent>
      </Card>

      {hasWarnings && (
        <Card className="border-amber-500/50">
          <CardContent className="py-4 text-sm text-amber-600 dark:text-amber-500">
            Some data could not be loaded and is missing from the report:{" "}
            {failedGroups > 0 && `${failedGroups} group(s)`}
            {failedGroups > 0 && failedProjects > 0 && ", "}
            {failedProjects > 0 && `${failedProjects} project(s)`}.
          </CardContent>
        </Card>
      )}

      {report.users.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            No users found for this group.
          </CardContent>
        </Card>
      ) : (
        report.users.map((user) => <UserCard key={user.id} user={user} />)
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <span className="text-muted-foreground">{label}: </span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
