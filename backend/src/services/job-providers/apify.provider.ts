import { JobProvider, SearchQuery } from "../../types/job-provider";
import { JobData } from "../../types";
import { ApifyRawJob, normalizeApifyJobs } from "../../core/job/job.normalizer";
import { buildApifyActorInput, formatActorRef } from "./apify-input.builder";

const APIFY_BASE = "https://api.apify.com/v2";

/**
 * Apify-backed job provider using compute-based (pay-per-usage) actors.
 *
 * Default actor: `valig/linkedin-jobs-scraper` — verified, high success rate.
 *
 * @see https://apify.com/valig/linkedin-jobs-scraper
 */
export class ApifyProvider implements JobProvider {
  private readonly apiToken: string;
  private readonly actorId: string;
  private readonly defaultLimit: number;

  constructor(config?: { apiToken?: string; actorId?: string; defaultLimit?: number }) {
    this.apiToken = config?.apiToken ?? process.env.APIFY_API_TOKEN ?? "";
    this.actorId = config?.actorId ?? process.env.APIFY_ACTOR_ID ?? "valig~linkedin-jobs-scraper";
    this.defaultLimit = config?.defaultLimit ?? parseInt(process.env.APIFY_DEFAULT_LIMIT ?? "50", 10);

    if (!this.apiToken) {
      throw new Error("APIFY_API_TOKEN is not configured");
    }
  }

  /**
   * Runs the configured Apify actor synchronously and returns normalized jobs.
   */
  async search(query: SearchQuery): Promise<JobData[]> {
    const actorId = this.actorId.replace("/", "~");
    const limit = query.limit ?? this.defaultLimit;
    const url = `${APIFY_BASE}/acts/${actorId}/run-sync-get-dataset-items?token=${this.apiToken}`;

    const input = buildApifyActorInput(actorId, query, limit);

    console.log(
      `[ApifyProvider] Actor=${formatActorRef(actorId)} keywords="${query.keywords}" limit=${limit}`
    );

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      if (response.status === 404) {
        throw new Error(
          `Apify actor not found: "${formatActorRef(actorId)}". ` +
            `Set APIFY_ACTOR_ID to a valid actor (e.g. valig~linkedin-jobs-scraper). ` +
            `Details: ${errorBody}`
        );
      }
      throw new Error(`Apify actor run failed (${response.status}): ${errorBody}`);
    }

    const items = (await response.json()) as ApifyRawJob[];
    const jobs = normalizeApifyJobs(items, `apify-${actorId.split("~")[0]}`);

    console.log(`[ApifyProvider] Received ${jobs.length} normalized jobs`);
    return jobs;
  }
}
