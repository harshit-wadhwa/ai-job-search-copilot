"use client";

import { Application } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardList } from "lucide-react";

const STATUS_VARIANTS: Record<string, "default" | "success" | "warning" | "danger" | "outline"> = {
  saved: "outline",
  ready: "default",
  applied: "warning",
  rejected: "danger",
  offer: "success",
};

interface ApplicationsWidgetProps {
  applications: Application[];
}

export function ApplicationsWidget({ applications }: ApplicationsWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" />
          Applications
        </CardTitle>
      </CardHeader>
      <CardContent>
        {applications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No applications yet. Select a job to start tracking.</p>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div key={app.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium">{app.job.title}</p>
                  <p className="text-xs text-muted-foreground">{app.job.company}</p>
                </div>
                <Badge variant={STATUS_VARIANTS[app.status] ?? "outline"}>
                  {app.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
