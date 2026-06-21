"use client";

import { useState, useTransition } from "react";

import { generateAuditReport, type AuditResult } from "@/app/actions";
import { AuditReport } from "@/components/audit-report";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function AuditForm() {
  const [groupId, setGroupId] = useState("");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>GitLab Access Audit</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                setResult(await generateAuditReport(Number(groupId)));
              });
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label htmlFor="groupId" className="text-sm font-medium">
                GitLab Group ID
              </label>
              <Input
                id="groupId"
                inputMode="numeric"
                placeholder="e.g. 1234567"
                value={groupId}
                onChange={(event) => setGroupId(event.target.value)}
                disabled={isPending}
                required
              />
            </div>
            <Button type="submit" disabled={isPending || groupId.trim() === ""}>
              {isPending ? "Generating…" : "Generate Report"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isPending && <LoadingState />}

      {!isPending && result && !result.ok && (
        <Card>
          <CardContent className="py-4 text-sm text-destructive">
            {result.error}
          </CardContent>
        </Card>
      )}

      {!isPending && result?.ok && <AuditReport report={result.report} />}
    </div>
  );
}
