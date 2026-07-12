import { z } from "zod";
import { Agent } from "../../types/agent";
import { JobAnalysisResult } from "../../types";
import { GeminiService } from "../../core/llm/gemini.service";
import { loadPrompt, interpolatePrompt } from "../../shared/prompt-loader";

const analysisSchema = z.object({
  company: z.string(),
  role: z.string(),
  salary: z.string().nullable().optional(),
  responsibilities: z.array(z.string()).default([]),
  skills: z.array(z.string()).default([]),
  niceToHave: z.array(z.string()).default([]),
  summary: z.string(),
  pros: z.array(z.string()).default([]),
  cons: z.array(z.string()).default([]),
  redFlags: z.array(z.string()).default([]),
});

export interface JdAnalysisInput {
  jobTitle: string;
  jobCompany: string;
  jobDescription: string;
}

export class JdAnalysisAgent implements Agent<JdAnalysisInput, JobAnalysisResult> {
  private gemini = GeminiService.getInstance();

  async execute(input: JdAnalysisInput): Promise<JobAnalysisResult> {
    const template = loadPrompt("jd-analysis");
    const prompt = interpolatePrompt(template, {
      jobTitle: input.jobTitle,
      jobCompany: input.jobCompany,
      jobDescription: input.jobDescription,
    });

    const raw = await this.gemini.generateJson<unknown>(prompt);
    const parsed = analysisSchema.parse(raw);
    return { ...parsed, salary: parsed.salary ?? undefined };
  }
}

export const jdAnalysisAgent = new JdAnalysisAgent();
