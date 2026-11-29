import { env } from "@/config/env";
import { httpClient } from "@/services/http";
import { readPortalRole } from "@/services/session/current-user";

type Credentials = {
  email: string;
  password: string;
};

export class LoginError extends Error {
  constructor(
    readonly code:
      "manager-required" | "invalid-response" | "api-not-configured",
  ) {
    super(code);
    this.name = "LoginError";
  }
}

export async function login(credentials: Credentials): Promise<string> {
  if (!env.hasConfiguredApi) throw new LoginError("api-not-configured");

  const response = await httpClient.post<unknown>(
    "/api/v1/auth/login",
    credentials,
    { useSession: false },
  );

  if (
    typeof response !== "object" ||
    response === null ||
    !("token" in response) ||
    typeof response.token !== "string" ||
    response.token.trim() === "" ||
    !("user" in response) ||
    typeof response.user !== "object" ||
    response.user === null
  ) {
    throw new LoginError("invalid-response");
  }

  switch (readPortalRole(response.user)) {
    case "MANAGER":
      return response.token;
    case "SELLER":
    case "FINANCE":
    case "ADMIN":
      throw new LoginError("manager-required");
    default:
      throw new LoginError("invalid-response");
  }
}
