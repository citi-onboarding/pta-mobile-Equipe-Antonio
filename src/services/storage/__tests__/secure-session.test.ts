import * as SecureStore from "expo-secure-store";

import { secureSession } from "../secure-session";

const storageKey = "distrilux.manager.session";
const token = "opaque-test-token";

describe("secure session storage", () => {
  it("writes only the opaque token, restricted to this device while unlocked", async () => {
    await secureSession.write(token);

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(storageKey, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  });

  it("reads the saved token and clears the same entry", async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(token);

    await expect(secureSession.read()).resolves.toBe(token);
    await secureSession.clear();

    expect(SecureStore.getItemAsync).toHaveBeenCalledWith(storageKey);
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(storageKey);
  });

  it("propagates a failed native write so the caller can keep access closed", async () => {
    const failure = new Error("Device storage is unavailable");
    jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(failure);

    await expect(secureSession.write(token)).rejects.toBe(failure);
  });
});
