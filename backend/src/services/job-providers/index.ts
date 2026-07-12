import { JobProvider } from "../../types/job-provider";
import { ApifyProvider } from "./apify.provider";

let defaultProvider: JobProvider | null = null;

/**
 * Returns the default JobProvider (Apify).
 * Swap implementation here to add future providers without changing agents.
 */
export function getDefaultJobProvider(): JobProvider {
  if (!defaultProvider) {
    defaultProvider = new ApifyProvider();
  }
  return defaultProvider;
}

/** Allows tests or DI to override the default provider. */
export function setDefaultJobProvider(provider: JobProvider): void {
  defaultProvider = provider;
}

export { ApifyProvider };
