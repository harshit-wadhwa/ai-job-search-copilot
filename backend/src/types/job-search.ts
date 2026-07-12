/** User-provided filters for job discovery and matching. */
export interface JobSearchPreferences {
  profileId?: string;
  query?: string;
  role?: string;
  location?: string;
  remote?: boolean;
}

export interface RankedJob {
  job: import("./index").JobData;
  score: number;
}
