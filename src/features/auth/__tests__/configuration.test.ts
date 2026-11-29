import { jsonResponse, mockFetch } from "@test/mocks/http";

const fetchMock = mockFetch();

afterEach(() => {
  jest.restoreAllMocks();
});

describe("authentication API configuration", () => {
  it.each(["", "https://jsonplaceholder.typicode.com"])(
    "never sends credentials or a token when the configured API is %s",
    async (apiUrl) => {
      jest.replaceProperty(process, "env", {
        ...process.env,
        EXPO_PUBLIC_API_URL: apiUrl,
      });
      const user = {
        id: "test-user",
        email: "manager@example.test",
        role: "MANAGER",
      };
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ token: "saved-token", user }),
      );
      fetchMock.mockResolvedValueOnce(jsonResponse(user));

      await jest.isolateModulesAsync(async () => {
        const { login } =
          jest.requireActual<typeof import("../services/login")>(
            "../services/login",
          );
        const { getCurrentRole } = jest.requireActual<
          typeof import("@/services/session/current-user")
        >("@/services/session/current-user");

        await expect(
          login({ email: user.email, password: "test-only password" }),
        ).rejects.toMatchObject({ code: "api-not-configured" });
        await expect(getCurrentRole("saved-token")).rejects.toMatchObject({
          message: "Configure EXPO_PUBLIC_API_URL to use the DistriLux API.",
        });
      });

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});
