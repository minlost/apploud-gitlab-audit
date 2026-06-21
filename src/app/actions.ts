"use server";

import { z } from "zod";

import { buildAuditReport, getAllGroups, getAllProjects } from "@/lib/audit";
import type { AuditReport } from "@/lib/types";

const inputSchema = z.object({
  groupId: z.number().int().positive(),
});

export type AuditResult =
  | { ok: true; report: AuditReport }
  | { ok: false; error: string };

export async function generateAuditReport(groupId: number): Promise<AuditResult> {
  const parsed = inputSchema.safeParse({ groupId });
  if (!parsed.success) {
    return { ok: false, error: "Group ID must be a positive integer." };
  }

  try {
    const groups = await getAllGroups(parsed.data.groupId);
    const { projects, failedGroups } = await getAllProjects(groups);
    const report = await buildAuditReport(groups, projects, failedGroups);
    return { ok: true, report };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to generate the audit report.",
    };
  }
}
