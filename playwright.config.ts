import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";
import { env } from "./utils/env";

const parseBoolean = (value: string | undefined, defaultValue: boolean): boolean => {
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === "true";
};

const maximizedWindow = env.MAXIMIZED_WINDOW === "true";
const baseUrl = env.BASE_URL;
// const isDocker = process.env.DOCKER === "true";

const bddTestDir = defineBddConfig({
  features: "tests/features/**/*.feature",
  steps: ["tests/steps/**/*.ts", "tests/hooks/**/*.ts", "fixtures/ui.fixtures.ts"],
});

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 3,

  reporter: process.env.CI
    ? [
        ["github"],
        ["blob", { outputDir: "blob-report" }],
        ["line"],
        [
          "allure-playwright",
          {
            detail: true,
            resultsDir: "reports/allure-results",
            suiteTitle: true,
          },
        ],
     
      ]
    : [
        ["line"],
        ["html", { outputFolder: "reports/playwright-html", open: "never" }],
        ["json", { outputFile: "reports/playwright-results.json" }],
        [
          "allure-playwright",
          {
            detail: true,
            resultsDir: "reports/allure-results",
            suiteTitle: false,
          },
        ],
      ],

  use: {
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    headless: process.env.CI ? true : false,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    ...(baseUrl ? { baseURL: baseUrl } : {}),
    ...(maximizedWindow
      ? {
          viewport: null,
          launchOptions: { args: ["--start-maximized"] },
        }
      : {}),
  },

  projects: [
    // ── API project (test discovery only) ─────────────────────
    {
      name: "api",
      testDir: "tests/api",
    },

    // ── UI projects (BDD) — select via --project ───────────────
    { name: "chromium", use: { browserName: "chromium" }, testDir: bddTestDir },
    { name: "firefox", use: { browserName: "firefox" }, testDir: bddTestDir, default: false },
    { name: "webkit", use: { browserName: "webkit" }, testDir: bddTestDir, default: false },
    // { name: "mobile-chrome", use: { ...devices["Pixel 5"] }, testDir: bddTestDir, default: false },
    // { name: "mobile-safari", use: { ...devices["iPhone 12"] }, testDir: bddTestDir, default: false },
  ],
});
