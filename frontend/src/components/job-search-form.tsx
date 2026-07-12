"use client";

import { useState } from "react";
import { Search, Loader2, MapPin, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { JobSearchPreferences } from "@/lib/api";
import { useProfile } from "@/components/profile-context";

const STORAGE_KEY = "nexthire-search-prefs";

export function loadSearchPreferences(): JobSearchPreferences {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as JobSearchPreferences) : {};
  } catch {
    return {};
  }
}

function saveSearchPreferences(prefs: JobSearchPreferences) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}

interface JobSearchFormProps {
  onSearch: (prefs: JobSearchPreferences) => Promise<void>;
  searching: boolean;
  defaultRole?: string;
}

export function JobSearchForm({ onSearch, searching, defaultRole }: JobSearchFormProps) {
  const { activeProfileId } = useProfile();
  const saved = loadSearchPreferences();
  const [role, setRole] = useState(saved.role ?? defaultRole ?? "");
  const [query, setQuery] = useState(saved.query ?? "");
  const [location, setLocation] = useState(saved.location ?? "");
  const [remote, setRemote] = useState(saved.remote ?? false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prefs: JobSearchPreferences = {
      profileId: activeProfileId ?? undefined,
      role: role.trim() || undefined,
      query: query.trim() || undefined,
      location: location.trim() || undefined,
      remote,
    };
    saveSearchPreferences(prefs);
    await onSearch(prefs);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Search className="h-4 w-4" /> Job Search Preferences
        </CardTitle>
        <CardDescription>
          Set your target role, location, and remote preference. Results are ranked to match.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <Briefcase className="h-3 w-3" /> Target Role
              </label>
              <Input
                placeholder="e.g. Full Stack Engineer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Keywords (optional)</label>
              <Input
                placeholder="e.g. Node.js React AWS"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Location
              </label>
              <Input
                placeholder="e.g. Bangalore, Remote, United States"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={remote}
                  onChange={(e) => setRemote(e.target.checked)}
                  className="rounded border-border"
                />
                Remote only
              </label>
            </div>
          </div>
          <Button type="submit" disabled={searching} className="w-full md:w-auto">
            {searching ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
            {searching ? "Searching..." : "Discover Jobs"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
