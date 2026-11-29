import { env } from "@/config/env";
import { httpClient } from "@/services/http";

export function readPortalRole(user: unknown) {
  if (
    typeof user !== "object" ||
    user === null ||
    !("id" in user) ||
    typeof user.id !== "string" ||
    user.id.trim() === "" ||
    !("email" in user) ||
    typeof user.email !== "string" ||
    user.email.trim() === "" ||
    !("role" in user)
  ) {
    return null;
  }

  const { role } = user;
  switch (role) {
    case "MANAGER":
    case "SELLER":
    case "FINANCE":
    case "ADMIN":
      return role;
    default:
      return null;
  }
}

/**
 * Whether the answer is a portal user at all. A 200 that is not one (an HTML
 * page, an empty body) says nothing about the session, so it must not end it.
 */
function isPortalUser(user: unknown) {
  return (
    typeof user === "object" &&
    user !== null &&
    "id" in user &&
    typeof user.id === "string" &&
    "email" in user &&
    typeof user.email === "string" &&
    "role" in user &&
    typeof user.role === "string"
  );
}

export async function getCurrentRole(token: string) {
  if (!env.hasConfiguredApi) {
    throw new Error("Configure EXPO_PUBLIC_API_URL to use the DistriLux API.");
  }

  const user = await httpClient.get<unknown>("/api/v1/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
    useSession: false,
  });
  if (!isPortalUser(user)) {
    throw new Error("Unexpected current-user response.");
  }
  return readPortalRole(user);
}
