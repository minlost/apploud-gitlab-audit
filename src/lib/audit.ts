import { accessLevelLabel } from "@/lib/access-levels";
import { mapSettled } from "@/lib/concurrency";
import { fetchAllPages, gitlabFetch } from "@/lib/gitlab";
import type {
  AuditReport,
  GitLabGroup,
  GitLabMember,
  GitLabProject,
  UserReport,
} from "@/lib/types";

const CONCURRENCY = 15;

export async function getAllGroups(
  rootGroupId: number,
): Promise<GitLabGroup[]> {
  const rootResponse = await gitlabFetch(`/groups/${rootGroupId}`);
  const root = (await rootResponse.json()) as GitLabGroup;

  const groups: GitLabGroup[] = [root];
  const queue: number[] = [root.id];

  while (queue.length > 0) {
    const groupId = queue.shift()!;
    const subgroups = await fetchAllPages<GitLabGroup>(
      `/groups/${groupId}/subgroups`,
    );

    for (const subgroup of subgroups) {
      groups.push(subgroup);
      queue.push(subgroup.id);
    }
  }

  return groups;
}

export async function getAllProjects(
  groups: GitLabGroup[],
): Promise<{ projects: GitLabProject[]; failedGroups: number }> {
  const settled = await mapSettled(groups, CONCURRENCY, (group) =>
    fetchAllPages<GitLabProject>(`/groups/${group.id}/projects`),
  );

  const projects = settled
    .filter(
      (result): result is PromiseFulfilledResult<GitLabProject[]> =>
        result.status === "fulfilled",
    )
    .flatMap((result) => result.value);

  const failedGroups = settled.filter(
    (result) => result.status === "rejected",
  ).length;

  return { projects, failedGroups };
}

export async function buildAuditReport(
  groups: GitLabGroup[],
  projects: GitLabProject[],
  failedProjectListings = 0,
): Promise<AuditReport> {
  const users = new Map<number, UserReport>();
  let failedGroups = failedProjectListings;
  let failedProjects = 0;

  const groupMembers = await mapSettled(groups, CONCURRENCY, async (group) => ({
    group,
    members: await fetchAllPages<GitLabMember>(`/groups/${group.id}/members`),
  }));

  for (const result of groupMembers) {
    if (result.status !== "fulfilled") {
      failedGroups++;
      continue;
    }
    const { group, members } = result.value;
    for (const member of members) {
      ensureUser(users, member).groups.push({
        id: group.id,
        path: group.full_path,
        accessLevel: accessLevelLabel(member.access_level),
      });
    }
  }

  const projectMembers = await mapSettled(
    projects,
    CONCURRENCY,
    async (project) => ({
      project,
      members: await fetchAllPages<GitLabMember>(
        `/projects/${project.id}/members`,
      ),
    }),
  );

  for (const result of projectMembers) {
    if (result.status !== "fulfilled") {
      failedProjects++;
      continue;
    }
    const { project, members } = result.value;
    for (const member of members) {
      ensureUser(users, member).projects.push({
        id: project.id,
        path: project.path_with_namespace,
        accessLevel: accessLevelLabel(member.access_level),
      });
    }
  }

  return {
    totalUsers: users.size,
    warnings: { failedGroups, failedProjects },
    users: sortUsers([...users.values()]),
  };
}

function ensureUser(
  users: Map<number, UserReport>,
  member: GitLabMember,
): UserReport {
  const existing = users.get(member.id);
  if (existing) return existing;

  const user: UserReport = {
    id: member.id,
    name: member.name,
    username: member.username,
    groups: [],
    projects: [],
  };
  users.set(member.id, user);
  return user;
}

function sortUsers(users: UserReport[]): UserReport[] {
  for (const user of users) {
    user.groups.sort((a, b) => a.path.localeCompare(b.path));
    user.projects.sort((a, b) => a.path.localeCompare(b.path));
  }
  return users.sort((a, b) => a.name.localeCompare(b.name));
}
