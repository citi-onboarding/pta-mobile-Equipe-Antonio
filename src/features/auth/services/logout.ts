import { httpClient } from "@/services/http";

export const LOGOUT_TIMEOUT_MS = 3_000;

export async function logout(): Promise<void> {
  let deadline: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      httpClient.post("/api/v1/auth/logout", undefined, {
        timeoutMs: LOGOUT_TIMEOUT_MS,
      }),
      // The request timeout ends when the headers arrive; this one also covers
      // a body that never finishes.
      new Promise<never>((_, reject) => {
        deadline = setTimeout(
          () => reject(new Error("Logout got no answer in time.")),
          LOGOUT_TIMEOUT_MS,
        );
      }),
    ]);
  } finally {
    clearTimeout(deadline);
  }
}
