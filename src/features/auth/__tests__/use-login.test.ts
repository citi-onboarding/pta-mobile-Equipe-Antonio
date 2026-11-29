import { useLogin } from "../hooks/use-login";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { act, renderHook, waitFor } from "@test/render";

const fetchMock = mockFetch();
const credentials = {
  email: "manager@example.test",
  password: "  test-only password  ",
};
const token = "test-manager-token";

function managerResponse(role = "MANAGER") {
  return jsonResponse({
    token,
    user: {
      id: "219c9d13-31a3-49f5-8d28-30b0c933428d",
      email: credentials.email,
      role,
    },
  });
}

async function renderLogin() {
  const establishSession = jest
    .fn<Promise<void>, [string]>()
    .mockResolvedValue(undefined);
  const view = await renderHook(() => useLogin(establishSession));

  async function submit(fields = credentials) {
    await act(async () => {
      await view.result.current.submit(fields);
    });
  }

  return { result: view.result, establishSession, submit };
}

describe("useLogin", () => {
  it.each([
    { email: "", password: credentials.password },
    { email: "not-an-email", password: credentials.password },
    { email: credentials.email, password: "" },
  ])(
    "rejects invalid or missing fields before contacting the API",
    async (fields) => {
      const { result, establishSession, submit } = await renderLogin();
      expect(result.current.status).toBe("idle");

      await submit(fields);

      expect(result.current.status).toBe("error");
      expect(result.current.error).toEqual(expect.any(String));
      expect(fetchMock).not.toHaveBeenCalled();
      expect(establishSession).not.toHaveBeenCalled();
    },
  );

  it("submits exactly once and waits for session persistence before reporting success", async () => {
    let resolveLogin!: (response: ReturnType<typeof jsonResponse>) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<ReturnType<typeof jsonResponse>>((resolve) => {
          resolveLogin = resolve;
        }),
    );
    const { result, establishSession } = await renderLogin();
    let resolveSave!: () => void;
    establishSession.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveSave = resolve;
        }),
    );

    let firstSubmission!: ReturnType<typeof result.current.submit>;
    let repeatedSubmission!: ReturnType<typeof result.current.submit>;
    await act(async () => {
      firstSubmission = result.current.submit(credentials);
      repeatedSubmission = result.current.submit(credentials);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("submitting");
    expect(establishSession).not.toHaveBeenCalled();

    await act(async () => resolveLogin(managerResponse()));
    await waitFor(() => expect(establishSession).toHaveBeenCalledWith(token));
    expect(result.current.status).toBe("submitting");

    await act(async () => {
      resolveSave();
      await Promise.all([firstSubmission, repeatedSubmission]);
    });

    expect(result.current.status).toBe("success");
    expect(result.current.error).toBeNull();
    expect(establishSession).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("shows the management-only message and discards a non-manager token", async () => {
    fetchMock.mockResolvedValueOnce(managerResponse("FINANCE"));
    const { result, establishSession, submit } = await renderLogin();

    await submit();

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("O app é exclusivo da gerência");
    expect(establishSession).not.toHaveBeenCalled();
  });

  it("shows the shared credentials error and clears it after a successful retry", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    fetchMock.mockResolvedValueOnce(managerResponse());
    const { result, establishSession, submit } = await renderLogin();

    await submit();

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("E-mail ou senha incorretos");
    expect(establishSession).not.toHaveBeenCalled();

    await submit();

    expect(result.current.status).toBe("success");
    expect(result.current.error).toBeNull();
    expect(establishSession).toHaveBeenCalledWith(token);
  });

  it("reports a throttled request without automatically submitting again", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 429 }));
    const { result, establishSession, submit } = await renderLogin();

    await submit();

    expect(result.current.status).toBe("error");
    expect(result.current.error).toEqual(expect.any(String));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(establishSession).not.toHaveBeenCalled();
  });

  it("permits retry after storage failure without reporting success early", async () => {
    fetchMock.mockResolvedValueOnce(managerResponse());
    fetchMock.mockResolvedValueOnce(managerResponse());
    const { result, establishSession, submit } = await renderLogin();
    establishSession.mockRejectedValueOnce(new Error("Device storage failed"));

    await submit();

    expect(result.current.status).toBe("error");
    expect(result.current.error).toEqual(expect.any(String));

    await submit();

    expect(result.current.status).toBe("success");
    expect(establishSession).toHaveBeenCalledTimes(2);
  });
});
