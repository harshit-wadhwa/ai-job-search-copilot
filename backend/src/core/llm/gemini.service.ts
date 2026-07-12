import { GoogleGenerativeAI } from "@google/generative-ai";

const MODEL = "gemini-2.5-flash";

export class GeminiService {
  private static instance: GeminiService;
  private client: GoogleGenerativeAI;

  private constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    this.client = new GoogleGenerativeAI(apiKey);
  }

  static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  async generate(prompt: string, systemInstruction?: string): Promise<string> {
    const model = this.client.getGenerativeModel({
      model: MODEL,
      ...(systemInstruction ? { systemInstruction } : {}),
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    if (!text) {
      throw new Error("Empty response from Gemini");
    }
    return text;
  }

  async generateJson<T>(prompt: string, systemInstruction?: string): Promise<T> {
    const jsonPrompt = `${prompt}\n\nRespond with valid JSON only. No markdown fences.`;
    const text = await this.generate(jsonPrompt, systemInstruction);
    try {
      return JSON.parse(text) as T;
    } catch {
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) ?? text.match(/(\{[\s\S]*\})/);
      if (!jsonMatch) {
        throw new Error("Failed to parse JSON from Gemini response");
      }
      return JSON.parse(jsonMatch[1] ?? jsonMatch[0]) as T;
    }
  }
}
