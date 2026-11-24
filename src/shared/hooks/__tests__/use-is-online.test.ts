import { renderHook } from "@test/render";
import { setConnection } from "@test/mocks/connection";

import { useIsOnline } from "../index";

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
});
