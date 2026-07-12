import { z } from "zod";
import { Agent } from "../../types/agent";
import { AtsScoreResult } from "../../types";
import { GeminiService } from "../../core/llm/gemini.service";
import { loadPrompt, interpolatePrompt } from "../../shared/prompt-loader";
import { clamp } from "../../shared/utils";

const atsSchema = z.object({
  score: z.number(),
  missingKeywords: z.array(z.string()).default([]),
  keywordDensity: z.record(z.number()).default({}),
  suggestions: z.array(z.string()).default([]),
});

export interface AtsScoreInput {
  resumeText: string;
  jobDescription: string;
}

export class AtsScoreAgent implements Agent<AtsScoreInput, AtsScoreResult> {
  private gemini = GeminiService.getInstance();

  async execute(input: AtsScoreInput): Promise<AtsScoreResult> {
    const template = loadPrompt("ats-score");
    const prompt = interpolatePrompt(template, {
      resumeText: input.resumeText,
      jobDescription: input.jobDescription,
    });

    const raw = await this.gemini.generateJson<unknown>(prompt);
    const parsed = atsSchema.parse(raw);
    return { ...parsed, score: clamp(parsed.score, 0, 100) };
  }
}

export const atsScoreAgent = new AtsScoreAgent();
