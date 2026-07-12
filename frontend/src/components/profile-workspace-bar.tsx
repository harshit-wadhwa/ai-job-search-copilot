"use client";

import Link from "next/link";
import { useProfile } from "@/components/profile-context";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Plus, Check, Loader2 } from "lucide-react";

/** Persistent workspace bar — switch profiles from any page. */
export function ProfileWorkspaceBar() {
  const { profiles, activeProfile, activeProfileId, setActiveProfileId, isLoading } = useProfile();

  if (isLoading) {
    return (
      <div className="sticky top-16 z-40 border-b border-border bg-secondary/30 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Loading profiles...</span>
        </div>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="sticky top-16 z-40 border-b border-border bg-primary/5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <p className="text-sm text-muted-foreground">No resume profile yet. Upload a resume to get started.</p>
          <Link
            href="/profiles"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Upload resume
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="sticky top-16 z-40 border-b border-border bg-secondary/20 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-3">
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Active profile
          </p>
          {activeProfile && (
            <p className="text-xs text-muted-foreground hidden sm:block">
              Job matches & applications are scoped to this profile
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {profiles.map((p) => {
            const isActive = p.id === activeProfileId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveProfileId(p.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all min-w-[160px] max-w-[220px]",
                  isActive
                    ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary/30"
                    : "border-border bg-card hover:border-primary/40 hover:bg-secondary/50"
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                  )}
                >
                  {isActive ? <Check className="h-4 w-4" /> : <Briefcase className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm font-medium truncate", isActive && "text-primary")}>
                    {p.label}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{p.primaryRole}</p>
                </div>
                {isActive && (
                  <Badge variant="default" className="shrink-0 text-[10px] px-1.5 py-0">
                    Active
                  </Badge>
                )}
              </button>
            );
          })}

          <Link
            href="/profiles"
            className="flex shrink-0 items-center gap-2 rounded-xl border border-dashed border-border px-3 py-2 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors min-h-[52px]"
          >
            <Plus className="h-4 w-4" />
            <span>New profile</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
