import { Platform } from "react-native";

import { renderHook } from "@test/render";
import { setConnection } from "@test/mocks/connection";

import { useIsOnline } from "../index";

afterEach(() => {
  jest.restoreAllMocks();
});

describe("useIsOnline", () => {
  it.each([
    ["true when the device is connected", true],
    ["false when the device has no connection", false],
    ["null while the state is not known yet", null],
  ])("returns %s", async (_case, isConnected) => {
    setConnection(isConnected);

    const { result } = await renderHook(() => useIsOnline());

    expect(result.current).toBe(isConnected);
  });

  describe("on Android", () => {
    beforeEach(() => {
      jest.replaceProperty(Platform, "OS", "android");
    });

    it("returns false on a network without internet", async () => {
      setConnection(true, false);

      const { result } = await renderHook(() => useIsOnline());

      expect(result.current).toBe(false);
    });

    it("returns true while the system is still checking the internet", async () => {
      setConnection(true, null);

      const { result } = await renderHook(() => useIsOnline());

      expect(result.current).toBe(true);
    });
  });

  it.each(["ios", "web"] as const)(
    "keeps a connected %s device online even if the internet check fails",
    async (os) => {
      jest.replaceProperty(Platform, "OS", os);
      setConnection(true, false);

      const { result } = await renderHook(() => useIsOnline());

      expect(result.current).toBe(true);
    },
  );
});
