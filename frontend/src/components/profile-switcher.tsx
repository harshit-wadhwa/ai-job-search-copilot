"use client";

import Link from "next/link";
import { ChevronDown, User, Plus, Check, Settings } from "lucide-react";
import { useProfile } from "@/components/profile-context";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useState, useRef, useEffect } from "react";

/** Compact profile switcher for the navbar (desktop). */
export function ProfileSwitcher() {
  const { profiles, activeProfile, setActiveProfileId, isLoading } = useProfile();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (isLoading) return null;

  if (profiles.length === 0) {
    return (
      <Link
        href="/profiles"
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="h-4 w-4" />
        Add resume
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={cn(
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
          open ? "border-primary bg-primary/10" : "border-border bg-secondary hover:bg-secondary/80"
        )}
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <User className="h-3.5 w-3.5" />
        </div>
        <div className="hidden sm:block text-left max-w-[120px]">
          <p className="font-medium truncate leading-tight">{activeProfile?.label}</p>
          <p className="text-[10px] text-muted-foreground truncate">{activeProfile?.primaryRole}</p>
        </div>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-xl border border-border bg-card shadow-xl"
        >
          <div className="border-b border-border px-3 py-2">
            <p className="text-xs font-medium text-muted-foreground">Switch profile</p>
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {profiles.map((p) => {
              const isActive = p.id === activeProfile?.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => { setActiveProfileId(p.id); setOpen(false); }}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-secondary",
                    isActive && "bg-primary/5"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      isActive ? "bg-primary text-primary-foreground" : "bg-secondary"
                    )}
                  >
                    {isActive ? <Check className="h-4 w-4" /> : <User className="h-4 w-4 text-muted-foreground" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{p.label}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {p.primaryRole} · {p.seniority} · {p.experience}y
                    </p>
                  </div>
                  {isActive && <Badge variant="default" className="shrink-0 text-[10px]">Active</Badge>}
                </button>
              );
            })}
          </div>
          <div className="border-t border-border p-1">
            <Link
              href="/profiles"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <Settings className="h-4 w-4" />
              Manage profiles
            </Link>
            <Link
              href="/profiles"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-primary hover:bg-secondary"
            >
              <Plus className="h-4 w-4" />
              Upload new resume
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
