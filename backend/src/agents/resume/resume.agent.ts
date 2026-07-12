import { z } from "zod";
import { Agent } from "../../types/agent";
import { ResumeOptimizationResult, ResumeProfileData } from "../../types";
import { GeminiService } from "../../core/llm/gemini.service";
import { loadPrompt, interpolatePrompt } from "../../shared/prompt-loader";

const optimizationSchema = z.object({
  tailoredContent: z.record(z.unknown()),
  optimizedSummary: z.string(),
  updatedBullets: z.array(z.string()).default([]),
  coverLetter: z.string(),
});

export interface ResumeAgentInput {
  resumeText: string;
  jobDescription: string;
  profile: ResumeProfileData;
}

export class ResumeAgent implements Agent<ResumeAgentInput, ResumeOptimizationResult> {
  private gemini = GeminiService.getInstance();

  async execute(input: ResumeAgentInput): Promise<ResumeOptimizationResult> {
    const template = loadPrompt("resume-tailor");
    const prompt = interpolatePrompt(template, {
      resumeText: input.resumeText,
      jobDescription: input.jobDescription,
      profile: JSON.stringify(input.profile, null, 2),
    });

    const raw = await this.gemini.generateJson<unknown>(prompt);
    return optimizationSchema.parse(raw);
  }
}

export const resumeAgent = new ResumeAgent();
