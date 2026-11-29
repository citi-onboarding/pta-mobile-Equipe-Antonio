import { secureSession } from "../secure-session.web";

describe("web session storage", () => {
  it("keeps the token in memory until it is cleared or the page reloads", async () => {
    await expect(secureSession.read()).resolves.toBeNull();
    await secureSession.write("opaque-test-token");
    await expect(secureSession.read()).resolves.toBe("opaque-test-token");

    await jest.isolateModulesAsync(async () => {
      const { secureSession: reloadedSession } = jest.requireActual<
        typeof import("../secure-session.web")
      >("../secure-session.web");

      await expect(reloadedSession.read()).resolves.toBeNull();
    });

    await secureSession.clear();
    await expect(secureSession.read()).resolves.toBeNull();
  });
});
