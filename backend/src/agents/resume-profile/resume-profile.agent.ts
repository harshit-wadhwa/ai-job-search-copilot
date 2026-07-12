import { z } from "zod";
import { Agent } from "../../types/agent";
import { ResumeProfileData } from "../../types";
import { GeminiService } from "../../core/llm/gemini.service";
import { loadPrompt, interpolatePrompt } from "../../shared/prompt-loader";

const profileSchema = z.object({
  primaryRole: z.string(),
  secondaryRoles: z.array(z.string()).default([]),
  experience: z.number().int().min(0),
  skills: z.array(z.string()).default([]),
  domains: z.array(z.string()).default([]),
  seniority: z.enum(["Junior", "Mid", "Senior", "Lead", "Principal"]),
});

export class ResumeProfileAgent implements Agent<{ resumeText: string }, ResumeProfileData> {
  private gemini = GeminiService.getInstance();

  async execute(input: { resumeText: string }): Promise<ResumeProfileData> {
    const template = loadPrompt("resume-profile");
    const prompt = interpolatePrompt(template, { resumeText: input.resumeText });
    const raw = await this.gemini.generateJson<unknown>(prompt);
    return profileSchema.parse(raw);
  }
}

export const resumeProfileAgent = new ResumeProfileAgent();
