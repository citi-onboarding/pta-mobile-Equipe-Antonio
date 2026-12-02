import { env } from "@/config/env";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { act, renderHook } from "@test/render";

import { useLogout } from "../hooks/use-logout";

const fetchMock = mockFetch();

/** Stands in for the provider: runs the revocation, then waits for the test. */
async function renderLogout() {
  const finish: (() => void)[] = [];
  const signOut = jest.fn(async (revoke: () => Promise<void>) => {
    await revoke();
    await new Promise<void>((resolve) => finish.push(resolve));
  });
  fetchMock.mockResolvedValue(jsonResponse(null, { status: 204 }));
  const view = await renderHook(() => useLogout(signOut));

  async function submit(times = 1) {
    await act(async () => {
      for (let call = 0; call < times; call += 1) {
        void view.result.current.submit();
      }
    });
  }

  async function settle() {
    await act(async () => finish.shift()?.());
  }

  return { result: view.result, signOut, submit, settle };
}

describe("useLogout", () => {
  it("signs out by revoking the session at the portal API", async () => {
    const { signOut, submit } = await renderLogout();

    await submit();

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      `${env.apiBaseUrl}/api/v1/auth/logout`,
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("signs out once when asked twice in the same tick", async () => {
    const { result, signOut, submit } = await renderLogout();
    expect(result.current.signingOut).toBe(false);

    await submit(2);

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.current.signingOut).toBe(true);
  });

  it("accepts a new sign-out after the previous one settles", async () => {
    const { result, signOut, submit, settle } = await renderLogout();

    await submit();
    await settle();
    expect(result.current.signingOut).toBe(false);
    await submit();

    expect(signOut).toHaveBeenCalledTimes(2);
  });
});
