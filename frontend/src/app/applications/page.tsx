"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useProfile } from "@/components/profile-context";

const STATUSES = ["saved", "ready", "applied", "rejected", "offer"] as const;

const STATUS_VARIANTS: Record<string, "default" | "success" | "warning" | "danger" | "outline"> = {
  saved: "outline",
  ready: "default",
  applied: "warning",
  rejected: "danger",
  offer: "success",
};

export default function ApplicationsPage() {
  const queryClient = useQueryClient();
  const { activeProfileId } = useProfile();

  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications", activeProfileId],
    queryFn: () => api.getApplications(activeProfileId ?? undefined),
    enabled: !!activeProfileId,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.updateApplication(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications", activeProfileId] }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Application Tracker</h1>
        <p className="mt-2 text-muted-foreground">
          Applications tracked per active profile.
        </p>
      </div>

      {!applications || applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No applications for this profile yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link href={`/jobs/${app.jobId}`} className="font-semibold hover:text-primary">
                      {app.job.title}
                    </Link>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <Building2 className="h-3.5 w-3.5" /> {app.job.company}
                    </p>
                    {app.notes && <p className="text-xs text-muted-foreground mt-2">{app.notes}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={STATUS_VARIANTS[app.status] ?? "outline"}>{app.status}</Badge>
                    <div className="flex gap-1">
                      {STATUSES.map((s) => (
                        <Button
                          key={s}
                          variant={app.status === s ? "default" : "ghost"}
                          size="sm"
                          onClick={() => updateMutation.mutate({ id: app.id, status: s })}
                          disabled={updateMutation.isPending}
                        >
                          {s}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
