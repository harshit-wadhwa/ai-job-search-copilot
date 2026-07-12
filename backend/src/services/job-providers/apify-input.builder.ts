import { SearchQuery } from "../../types/job-provider";

type ActorInputBuilder = (query: SearchQuery, limit: number) => Record<string, unknown>;

const SENIORITY_TO_VALIG_EXP: Record<string, string[]> = {
  Junior: ["2"],
  Mid: ["3"],
  Senior: ["4"],
  Lead: ["4", "5"],
  Principal: ["5", "6"],
};

/** Maps SearchQuery to actor-specific Apify input payloads. */
const ACTOR_INPUT_BUILDERS: Record<string, ActorInputBuilder> = {
  "valig~linkedin-jobs-scraper": (query, limit) => {
    const input: Record<string, unknown> = {
      title: query.keywords,
      limit,
      datePosted: "r604800",
    };

    if (query.location) {
      input.location = query.location;
    }

    if (query.remote) {
      input.remote = ["2", "3"];
    }

    if (query.experienceYears !== undefined) {
      const seniority =
        query.experienceYears <= 2
          ? "Junior"
          : query.experienceYears <= 5
            ? "Mid"
            : query.experienceYears <= 8
              ? "Senior"
              : "Lead";
      input.experienceLevel = SENIORITY_TO_VALIG_EXP[seniority];
    }

    return input;
  },

  "labrat011~linkedin-jobs-scraper": (query, limit) => {
    const input: Record<string, unknown> = {
      keywords: query.keywords,
      maxResults: limit,
      fetchJobDetails: true,
    };

    if (query.location) {
      input.location = query.location;
    } else if (query.remote) {
      input.workplaceType = "Remote";
    }

    return input;
  },
};

const DEFAULT_BUILDER: ActorInputBuilder = (query, limit) => {
  const keywords = query.remote ? `${query.keywords} remote`.trim() : query.keywords;

  const input: Record<string, unknown> = {
    searchQuery: keywords,
    maxJobs: limit,
  };

  if (query.location) {
    input.location = query.location;
  } else if (query.remote) {
    input.location = "Remote";
  }

  return input;
};

/**
 * Builds Apify actor input for the configured actor ID.
 */
export function buildApifyActorInput(
  actorId: string,
  query: SearchQuery,
  limit: number
): Record<string, unknown> {
  const normalizedId = actorId.replace("/", "~").toLowerCase();
  const builder = ACTOR_INPUT_BUILDERS[normalizedId] ?? DEFAULT_BUILDER;
  return builder(query, limit);
}

/**
 * Returns a human-readable actor reference for error messages.
 */
export function formatActorRef(actorId: string): string {
  return actorId.includes("~") ? actorId.replace("~", "/") : actorId;
}
