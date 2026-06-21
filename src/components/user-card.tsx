import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Membership, UserReport } from "@/lib/types";

export function UserCard({ user }: { user: UserReport }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {user.name}{" "}
          <span className="font-normal text-muted-foreground">
            (@{user.username})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <MembershipList title="Groups" memberships={user.groups} />
        <Separator />
        <MembershipList title="Projects" memberships={user.projects} />
      </CardContent>
    </Card>
  );
}

function MembershipList({
  title,
  memberships,
}: {
  title: string;
  memberships: Membership[];
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium">{title}</h3>
      {memberships.length === 0 ? (
        <p className="text-sm text-muted-foreground">None</p>
      ) : (
        <ul className="space-y-1">
          {memberships.map((membership) => (
            <li
              key={membership.id}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span className="font-mono text-muted-foreground">
                {membership.path}
              </span>
              <Badge variant="secondary">{membership.accessLevel}</Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
