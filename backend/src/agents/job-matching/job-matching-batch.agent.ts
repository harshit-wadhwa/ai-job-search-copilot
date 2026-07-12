import { z } from "zod";
import { Agent } from "../../types/agent";
import { JobMatchResult, ResumeProfileData } from "../../types";
import { JobSearchPreferences } from "../../types/job-search";
import { GeminiService } from "../../core/llm/gemini.service";
import { loadPrompt, interpolatePrompt } from "../../shared/prompt-loader";
import { clamp } from "../../shared/utils";

const batchMatchSchema = z.object({
  matches: z.array(
    z.object({
      jobKey: z.string(),
      overallMatch: z.number(),
      skillMatch: z.number(),
      experienceMatch: z.number(),
      roleMatch: z.number(),
      locationMatch: z.number(),
      recommendation: z.string(),
      missingSkills: z.array(z.string()).default([]),
      strengths: z.array(z.string()).default([]),
      weaknesses: z.array(z.string()).default([]),
    })
  ),
});

export interface BatchJobItem {
  jobKey: string;
  title: string;
  company: string;
  location?: string;
  descriptionSnippet: string;
}

export interface BatchMatchInput {
  profile: ResumeProfileData;
  jobs: BatchJobItem[];
  preferences?: JobSearchPreferences;
}

/** Scores multiple jobs in a single Gemini call to minimize latency and API usage. */
export class JobMatchingBatchAgent implements Agent<BatchMatchInput, Map<string, JobMatchResult>> {
  private gemini = GeminiService.getInstance();

  async execute(input: BatchMatchInput): Promise<Map<string, JobMatchResult>> {
    if (input.jobs.length === 0) {
      return new Map();
    }

    const template = loadPrompt("job-matching-batch");
    const prompt = interpolatePrompt(template, {
      profile: JSON.stringify(input.profile, null, 2),
      preferredLocation: input.preferences?.location ?? "Any",
      remotePreferred: input.preferences?.remote ? "Yes" : "No",
      jobs: JSON.stringify(
        input.jobs.map((j) => ({
          jobKey: j.jobKey,
          title: j.title,
          company: j.company,
          location: j.location ?? "Not specified",
          description: j.descriptionSnippet,
        }))
      ),
    });

    const raw = await this.gemini.generateJson<unknown>(prompt);
    const parsed = batchMatchSchema.parse(raw);

    const result = new Map<string, JobMatchResult>();
    for (const m of parsed.matches) {
      result.set(m.jobKey, {
        overallMatch: clamp(m.overallMatch, 0, 100),
        skillMatch: clamp(m.skillMatch, 0, 100),
        experienceMatch: clamp(m.experienceMatch, 0, 100),
        roleMatch: clamp(m.roleMatch, 0, 100),
        locationMatch: clamp(m.locationMatch, 0, 100),
        recommendation: m.recommendation,
        missingSkills: m.missingSkills,
        strengths: m.strengths,
        weaknesses: m.weaknesses,
      });
    }

    return result;
  }
}

export const jobMatchingBatchAgent = new JobMatchingBatchAgent();

export function jobKey(title: string, company: string): string {
  return `${title}|${company}`;
}
