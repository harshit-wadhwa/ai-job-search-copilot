import { z } from "zod";
import { Agent } from "../../types/agent";
import { ParsedResume } from "../../types";
import { GeminiService } from "../../core/llm/gemini.service";
import { loadPrompt, interpolatePrompt } from "../../shared/prompt-loader";

const parsedResumeSchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  summary: z.string().optional(),
  skills: z.array(z.string()).default([]),
  experience: z
    .array(
      z.object({
        title: z.string(),
        company: z.string(),
        duration: z.string().optional(),
        description: z.string().optional(),
        bullets: z.array(z.string()).optional(),
      })
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        technologies: z.array(z.string()).optional(),
      })
    )
    .default([]),
  education: z
    .array(
      z.object({
        degree: z.string(),
        institution: z.string(),
        year: z.string().optional(),
      })
    )
    .default([]),
  certifications: z.array(z.string()).default([]),
});

export class ResumeParsingAgent implements Agent<{ resumeText: string }, ParsedResume> {
  private gemini = GeminiService.getInstance();

  async execute(input: { resumeText: string }): Promise<ParsedResume> {
    const template = loadPrompt("resume-parser");
    const prompt = interpolatePrompt(template, { resumeText: input.resumeText });
    const raw = await this.gemini.generateJson<unknown>(prompt);
    return parsedResumeSchema.parse(raw);
  }
}

export const resumeParsingAgent = new ResumeParsingAgent();
