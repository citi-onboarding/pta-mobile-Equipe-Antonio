import { env } from "@/config/env";
import { bindHttpSession } from "@/services/http";
import { jsonResponse, mockFetch } from "@test/mocks/http";

import { login, LoginError } from "../services/login";

const fetchMock = mockFetch();
const credentials = {
  email: "manager@example.test",
  password: "  test-only password  ",
};

function responseFor(role: string) {
  return jsonResponse({
    token: "opaque-test-token",
    user: {
      id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
      email: credentials.email,
      role,
    },
  });
}

describe("login API", () => {
  it("sends the portal credentials unchanged and returns only the manager token", async () => {
    fetchMock.mockResolvedValueOnce(responseFor("MANAGER"));

    await expect(login(credentials)).resolves.toBe("opaque-test-token");
    expect(fetchMock).toHaveBeenCalledWith(
      `${env.apiBaseUrl}/api/v1/auth/login`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    );
  });

  it.each(["SELLER", "FINANCE", "ADMIN"])(
    "rejects a valid portal response for %s",
    async (role) => {
      fetchMock.mockResolvedValueOnce(responseFor(role));

      await expect(login(credentials)).rejects.toMatchObject({
        name: LoginError.name,
        code: "manager-required",
      });
    },
  );

  it("rejects a successful response without a complete user and token", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ token: "opaque-test-token", user: { role: "MANAGER" } }),
    );

    await expect(login(credentials)).rejects.toMatchObject({
      name: LoginError.name,
      code: "invalid-response",
    });
  });

  it("preserves the API error for an invalid password", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await expect(login(credentials)).rejects.toMatchObject({ status: 401 });
  });

  it("keeps login public even when an active session is bound", async () => {
    const invalidate = jest.fn();
    const unbind = bindHttpSession("existing-session-token", invalidate);
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    try {
      await expect(login(credentials)).rejects.toMatchObject({ status: 401 });
      expect(fetchMock.mock.calls[0][1].headers).not.toHaveProperty(
        "Authorization",
      );
      expect(invalidate).not.toHaveBeenCalled();
    } finally {
      unbind();
    }
  });
});
