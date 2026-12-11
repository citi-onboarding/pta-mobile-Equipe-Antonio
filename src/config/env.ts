/**
 * Typed, centralized environment configuration.
 *
 * Variables prefixed with `EXPO_PUBLIC_` are inlined at build time and readable
 * inside the bundle: they are public by definition. Never put a secret here —
 * API keys, tokens and credentials belong on the backend.
 *
 * Declare the values in `.env` (not versioned) or in the EAS Build variables.
 */

export type Environment = "development" | "staging" | "production";

export type Env = {
  apiBaseUrl: string;
  hasConfiguredApi: boolean;
  environment: Environment;
  isProduction: boolean;
};

/**
 * Use this when a variable is genuinely required. Only production requires the
 * API address, so the app still boots with no `.env` at all elsewhere.
 */
export function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. Define it in .env or in the EAS Build variables.`,
    );
  }
  return value;
}

const environments: readonly Environment[] = [
  "development",
  "staging",
  "production",
];

// An unknown name ("prod", "Production") must not count as development: the
// HTTPS rule below would then be skipped without anyone noticing.
function readEnvironment(value: string | undefined): Environment {
  if (value === undefined) return "development";
  if (!(environments as readonly string[]).includes(value)) {
    throw new Error(
      `EXPO_PUBLIC_ENV must be one of ${environments.join(", ")}; got "${value}".`,
    );
  }
  return value as Environment;
}

const environment = readEnvironment(process.env.EXPO_PUBLIC_ENV);

const DEMO_API_URL = "https://jsonplaceholder.typicode.com";
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(
  /\/+$/,
  "",
);

// A production or staging build carries the password and the session token on
// a real network: it must not start without an HTTPS address.
if (environment !== "development") {
  const apiUrl = required("EXPO_PUBLIC_API_URL", configuredApiUrl);
  if (!/^https:\/\//i.test(apiUrl)) {
    throw new Error(`EXPO_PUBLIC_API_URL must use https:// in ${environment}.`);
  }
}

export const env: Env = {
  apiBaseUrl: configuredApiUrl || DEMO_API_URL,
  hasConfiguredApi: Boolean(
    configuredApiUrl && configuredApiUrl !== DEMO_API_URL,
  ),
  environment,
  isProduction: environment === "production",
};
