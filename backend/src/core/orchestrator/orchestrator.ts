import { Agent, OrchestratorResult } from "../../types/agent";

const MAX_RETRIES = 2;

function isNonRetryableError(err: Error): boolean {
  const msg = err.message.toLowerCase();
  return msg.includes("429") || msg.includes("quota") || msg.includes("too many requests");
}

export class AgentOrchestrator {
  async run<I, O>(agent: Agent<I, O>, input: I, label: string): Promise<OrchestratorResult<O>> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const data = await agent.execute(input);
        return { success: true, data };
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        console.error(`[Orchestrator] ${label} attempt ${attempt + 1} failed:`, lastError.message);
        if (isNonRetryableError(lastError)) {
          break;
        }
        if (attempt < MAX_RETRIES) {
          await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        }
      }
    }

    return { success: false, error: lastError?.message ?? "Unknown error" };
  }
}

export const orchestrator = new AgentOrchestrator();
