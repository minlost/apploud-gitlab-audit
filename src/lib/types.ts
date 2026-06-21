export type GitLabGroup = {
  id: number;
  full_path: string;
};

export type GitLabProject = {
  id: number;
  path_with_namespace: string;
};

export type GitLabMember = {
  id: number;
  name: string;
  username: string;
  access_level: number;
};

export type Membership = {
  id: number;
  path: string;
  accessLevel: string;
};

export type UserReport = {
  id: number;
  name: string;
  username: string;
  groups: Membership[];
  projects: Membership[];
};

export type AuditReport = {
  totalUsers: number;
  warnings: {
    failedGroups: number;
    failedProjects: number;
  };
  users: UserReport[];
};
