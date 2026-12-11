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
  test("refuses a plain-http API address in production", () => {
    expect(() => loadProduction("http://api.example.test")).toThrow(
      "EXPO_PUBLIC_API_URL",
    );
  });

  test.each([undefined, "", "  "])(
    "refuses a missing API address in production (%j)",
    (apiUrl) => {
      expect(() => loadProduction(apiUrl)).toThrow("EXPO_PUBLIC_API_URL");
    },
  );

  test.each(["HTTP://api.example.test", "api.example.test"])(
    "requires the https protocol in production (%s)",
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

describe("environment name", () => {
  test.each(["prod", "Production", "homolog"])(
    "refuses an unknown environment name (%s)",
    (environment) => {
      expect(() => loadEnv({ environment, apiUrl: "http://x" })).toThrow(
        "EXPO_PUBLIC_ENV",
      );
    },
  );
});

describe("API address in staging", () => {
  test.each(["http://x", "http://api.example.test", undefined])(
    "refuses an API address that is not https in staging (%j)",
    (apiUrl) => {
      expect(() => loadEnv({ environment: "staging", apiUrl })).toThrow(
        "EXPO_PUBLIC_API_URL",
      );
    },
  );

  it("accepts an https API address in staging", () => {
    expect(
      loadEnv({ environment: "staging", apiUrl: "https://api.example.test" }),
    ).toMatchObject({
      apiBaseUrl: "https://api.example.test",
      environment: "staging",
      isProduction: false,
    });
  });
});

describe("API address in development", () => {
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
