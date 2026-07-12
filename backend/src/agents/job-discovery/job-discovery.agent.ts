import { Agent } from "../../types/agent";
import { JobData, ResumeProfileData } from "../../types";
import { JobSearchPreferences } from "../../types/job-search";
import { SearchQuery } from "../../types/job-provider";
import { deduplicateJobs } from "../../shared/utils";
import { getDefaultJobProvider } from "../../services/job-providers";
import type { JobProvider } from "../../types/job-provider";

export interface JobDiscoveryInput {
  profile: ResumeProfileData;
  preferences?: JobSearchPreferences;
}

/** Builds search keywords without an LLM call. */
function buildSearchKeyword(profile: ResumeProfileData, preferences?: JobSearchPreferences): string {
  if (preferences?.query?.trim()) return preferences.query.trim();
  if (preferences?.role?.trim()) return preferences.role.trim();

  const topSkills = profile.skills.slice(0, 2).join(" ");
  return `${profile.primaryRole} ${topSkills}`.trim();
}

/**
 * Discovers jobs via JobProvider using a single optimized Apify call.
 * No Gemini call — keywords are derived from profile + user preferences.
 */
export class JobDiscoveryAgent implements Agent<JobDiscoveryInput, JobData[]> {
  constructor(private readonly jobProvider = getDefaultJobProvider()) {}

  async execute(input: JobDiscoveryInput): Promise<JobData[]> {
    const keywords = buildSearchKeyword(input.profile, input.preferences);
    const limit = parseInt(process.env.APIFY_DEFAULT_LIMIT ?? "30", 10);

    const searchQuery: SearchQuery = {
      keywords,
      location: input.preferences?.location,
      remote: input.preferences?.remote ?? false,
      experienceYears: input.profile.experience,
      limit,
    };

    console.log(
      `[JobDiscovery] Single search: "${keywords}" location="${searchQuery.location ?? ""}" remote=${searchQuery.remote}`
    );

    try {
      const jobs = await this.jobProvider.search(searchQuery);
      return deduplicateJobs(jobs);
    } catch (err) {
      console.error("[JobDiscovery] Provider search failed:", err);
      throw err;
    }
  }
}

export const jobDiscoveryAgent = new JobDiscoveryAgent();
