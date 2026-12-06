import { env } from "@/config/env";
import { bindHttpSession } from "@/services/http";
import { jsonResponse, mockFetch } from "@test/mocks/http";

import { logout } from "../services/logout";

const fetchMock = mockFetch();

/** Follows a promise without awaiting it, so fake time can be advanced. */
function track(promise: Promise<unknown>) {
  const outcome = { status: "pending" };
  promise.then(
    () => {
      outcome.status = "resolved";
    },
    () => {
      outcome.status = "rejected";
    },
  );
  return outcome;
}

describe("logout API", () => {
  let unbind: () => void;

  beforeEach(() => {
    jest.useFakeTimers();
    unbind = bindHttpSession("opaque-test-token", jest.fn());
  });

  afterEach(() => {
    unbind();
    jest.useRealTimers();
  });

  it("revokes the bound session once, without a body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, { status: 204 }));

    await logout();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      `${env.apiBaseUrl}/api/v1/auth/logout`,
      expect.objectContaining({
        method: "POST",
        body: undefined,
        headers: expect.objectContaining({
          Authorization: "Bearer opaque-test-token",
        }),
      }),
    );
  });

  it("resolves on a 204 and leaves no pending timer", async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, { status: 204 }));

    await expect(logout()).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(jest.getTimerCount()).toBe(0);
  });

  it("gives up after three seconds when the response body stalls", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      text: () => new Promise<string>(() => {}),
    });

    const outcome = track(logout());

    await jest.advanceTimersByTimeAsync(2_999);
    expect(outcome.status).toBe("pending");
    await jest.advanceTimersByTimeAsync(1);
    expect(outcome.status).toBe("rejected");
  });

  it("gives up after three seconds when the API does not answer", async () => {
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => {
            const error = new Error("Aborted");
            error.name = "AbortError";
            reject(error);
          });
        }),
    );

    const outcome = track(logout());

    await jest.advanceTimersByTimeAsync(2_999);
    expect(outcome.status).toBe("pending");
    await jest.advanceTimersByTimeAsync(1);
    expect(outcome.status).toBe("rejected");
  });
});
