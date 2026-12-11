const jestExpo = require("jest-expo/jest-preset");
const { expo } = require("./app.json");

// Metro tells Babel to run the React Compiler when app.json asks for it; Jest
// does not. Without this, a test renders code that memoizes differently from
// the app, and a screen that goes stale in the app still passes.
const SCRIPTS = "\\.[jt]sx?$";
const [babelJest, babelOptions] = jestExpo.transform[SCRIPTS];

/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",

  transform: {
    [SCRIPTS]: [
      babelJest,
      {
        ...babelOptions,
        caller: {
          ...babelOptions.caller,
          supportsReactCompiler: expo.experiments.reactCompiler,
        },
      },
    ],
  },

  // gesture-handler installs native bindings on mount; without this setup any
  // test that renders GestureHandlerRootView breaks.
  setupFiles: [
    "<rootDir>/node_modules/react-native-gesture-handler/jestSetup.js",
  ],

  // Jest 30 also collects .mjs files; the tooling tests under tests/tooling run
  // with node --test instead (D20).
  testPathIgnorePatterns: [
    "/node_modules/",
    "[/\\\\]tests[/\\\\]tooling[/\\\\]",
  ],

  // Reanimated 4.7 ships a Jest resolver that picks the web-only modules its
  // test mode needs; without it every suite fails while loading the library.
  resolver: require.resolve("react-native-reanimated/jest/resolver"),

  setupFilesAfterEnv: ["<rootDir>/test/setup.ts"],

  // These aliases must agree with tsconfig.json. Order matters:
  // "@/assets/*" is more specific and has to be evaluated before "@/*".
  moduleNameMapper: {
    "^@/assets/(.*)$": "<rootDir>/assets/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@test/(.*)$": "<rootDir>/test/$1",
  },

  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    "!src/app/**",
    "!src/styles/**",
    "!**/__tests__/**",
    "!**/index.ts",
    // Type-only files emit no code: 0% on them is noise, not risk.
    "!src/**/types.ts",
  ],

  // A floor, not a target. The policy for raising it lives in
  // docs/conventions/testing.md.
  coverageThreshold: {
    global: {
      statements: 70,
      branches: 60,
      functions: 70,
      lines: 70,
    },
  },
};
