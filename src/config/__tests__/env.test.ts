type EnvModule = typeof import("@/config/env");

type Variables = { environment?: string; apiUrl?: string };

// Both variables are always set here, so a local `.env` cannot leak into a case.
function loadEnv({ environment, apiUrl }: Variables) {
  jest.replaceProperty(process, "env", {
    ...process.env,
    EXPO_PUBLIC_ENV: environment,
    EXPO_PUBLIC_API_URL: apiUrl,
  });
  let loaded: EnvModule | undefined;
  jest.isolateModules(() => {
    loaded = jest.requireActual<EnvModule>("@/config/env");
  });
  return loaded!.env;
}

const loadProduction = (apiUrl: string | undefined) =>
  loadEnv({ environment: "production", apiUrl });

afterEach(() => {
  jest.restoreAllMocks();
});

describe("API address in production", () => {
  test.failing(
    "S3-36-A4 refuses a plain-http API address in production",
    () => {
      expect(() => loadProduction("http://api.example.test")).toThrow(
        "EXPO_PUBLIC_API_URL",
      );
    },
  );

  test.failing.each([undefined, "", "  "])(
    "S3-36-A4 refuses a missing API address in production (%j)",
    (apiUrl) => {
      expect(() => loadProduction(apiUrl)).toThrow("EXPO_PUBLIC_API_URL");
    },
  );

  test.failing.each(["HTTP://api.example.test", "api.example.test"])(
    "S3-36-A4 requires the https protocol in production (%s)",
    (apiUrl) => {
      expect(() => loadProduction(apiUrl)).toThrow("EXPO_PUBLIC_API_URL");
    },
  );

  it("accepts an uppercase HTTPS scheme", () => {
    expect(loadProduction("HTTPS://api.example.test").hasConfiguredApi).toBe(
      true,
    );
  });

  it("uses an https API address without its trailing slash", () => {
    expect(loadProduction("https://api.example.test/")).toMatchObject({
      apiBaseUrl: "https://api.example.test",
      hasConfiguredApi: true,
      isProduction: true,
    });
  });
});

describe("API address outside production", () => {
  it("accepts a local http address in development", () => {
    expect(
      loadEnv({
        environment: "development",
        apiUrl: "http://localhost:3001",
      }),
    ).toMatchObject({
      apiBaseUrl: "http://localhost:3001",
      hasConfiguredApi: true,
    });
  });

  it("starts on the demo address when nothing is configured", () => {
    expect(loadEnv({})).toMatchObject({
      apiBaseUrl: "https://jsonplaceholder.typicode.com",
      environment: "development",
      hasConfiguredApi: false,
    });
  });
});
