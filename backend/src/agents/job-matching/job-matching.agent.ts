import { z } from "zod";
import { Agent } from "../../types/agent";
import { JobMatchResult, ResumeProfileData } from "../../types";
import { GeminiService } from "../../core/llm/gemini.service";
import { loadPrompt, interpolatePrompt } from "../../shared/prompt-loader";
import { clamp } from "../../shared/utils";

const matchSchema = z.object({
  overallMatch: z.number(),
  skillMatch: z.number(),
  experienceMatch: z.number(),
  roleMatch: z.number(),
  locationMatch: z.number(),
  recommendation: z.string(),
  missingSkills: z.array(z.string()).default([]),
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
});

export interface JobMatchInput {
  profile: ResumeProfileData;
  jobTitle: string;
  jobCompany: string;
  jobLocation?: string;
  jobDescription?: string;
}

export class JobMatchingAgent implements Agent<JobMatchInput, JobMatchResult> {
  private gemini = GeminiService.getInstance();

  async execute(input: JobMatchInput): Promise<JobMatchResult> {
    const template = loadPrompt("job-matching");
    const prompt = interpolatePrompt(template, {
      profile: JSON.stringify(input.profile, null, 2),
      jobTitle: input.jobTitle,
      jobCompany: input.jobCompany,
      jobLocation: input.jobLocation ?? "Not specified",
      jobDescription: input.jobDescription ?? "No description available",
    });

    const raw = await this.gemini.generateJson<unknown>(prompt);
    const parsed = matchSchema.parse(raw);

    return {
      ...parsed,
      overallMatch: clamp(parsed.overallMatch, 0, 100),
      skillMatch: clamp(parsed.skillMatch, 0, 100),
      experienceMatch: clamp(parsed.experienceMatch, 0, 100),
      roleMatch: clamp(parsed.roleMatch, 0, 100),
      locationMatch: clamp(parsed.locationMatch, 0, 100),
    };
  }
}

export const jobMatchingAgent = new JobMatchingAgent();
