
# 🎭 AI-Augmented Playwright BDD Test Suite


![Playwright](https://img.shields.io/badge/Playwright-1.64.0-45ba4b?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![playwright-bdd](https://img.shields.io/badge/playwright--bdd-9.2.0-brightgreen?logo=cucumber&logoColor=white)
![Allure Reports](https://img.shields.io/badge/Allure_Reports-3.9.0-E85A2B?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyTDIgMjJoMjBMMTIgMnoiLz48L3N2Zz4=&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-4.6.5-3E67B1?logo=zod&logoColor=white)
![dotenv](https://img.shields.io/badge/dotenv-17.3.1-ECD53F?logo=dotenv&logoColor=black)   
[![Regression](https://github.com/SenolDemir/ae-playwright-bdd-suite/actions/workflows/ci-main.yml/badge.svg?branch=main)](https://github.com/SenolDemir/ae-playwright-bdd-suite/actions/workflows/ci-main.yml)

> A production-grade test automation portfolio project targeting [automationexercise.com](https://www.automationexercise.com/) — combining Playwright, TypeScript, BDD, AI Agents and other AI-assisted tooling into a modern, resilient testing framework.

---
## Table of Contents

- [Table of Contents](#table-of-contents)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Project Overview](#project-overview)
  - [Hybrid Test Style: BDD for UI, Native Spec for API](#hybrid-test-style-bdd-for-ui-native-spec-for-api)
  - [UI Tests with Playwright BDD](#ui-tests-with-playwright-bdd)
  - [API Testing](#api-testing)
  - [Page Object Model (POM)](#page-object-model-pom)
  - [Resilient Locator Strategy](#resilient-locator-strategy)
  - [Visual Regression (with Playwright)](#visual-regression-with-playwright)
  - [Environment Management](#environment-management)
  - [Test Data Strategy](#test-data-strategy)
  - [AI Augmentation](#ai-augmentation)
  - [Self-Healing Strategy](#self-healing-strategy)
- [CI/CD](#cicd)
- [Limitations](#limitations)
  - [Login and logout behavior in API tests](#login-and-logout-behavior-in-api-tests)
  - [Cloudflare blocking in CI](#cloudflare-blocking-in-ci)
  - [Weak input validation in the signup flow](#weak-input-validation-in-the-signup-flow)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Recommended VS Code Extensions](#recommended-vs-code-extensions)
  - [Installation](#installation)
- [Running Tests](#running-tests)
- [Running with Docker](#running-with-docker)
- [Parallel Execution](#parallel-execution)
- [Retries](#retries)
- [Reporting](#reporting)
  - [Playwright HTML Report](#playwright-html-report)
  - [Allure Report](#allure-report)
  - [Reporting in CI](#reporting-in-ci)
- [References](#references)
- [Contributing](#contributing)
- [License](#license)

---

## Tech Stack

| Layer           | Technology                                                   |
| --------------- | ------------------------------------------------------------ |
| Test Runner     | [Playwright](https://playwright.dev/)                        |
| Language        | [TypeScript](https://www.typescriptlang.org/) (strict mode)  |
| BDD Layer       | [playwright-bdd](https://vitalets.github.io/playwright-bdd/) |
| UI Pattern      | Page Object Model (POM)                                      |
| API Testing     | Playwright built-in `APIRequestContext` + API Object Model   |
| API Validation  | [Zod](https://zod.dev/) request and response schemas          |
| Test Data       | [@faker-js/faker](https://fakerjs.dev/)                      |
| Env Management  | [dotenv](https://github.com/motdotla/dotenv)                 |
| AI Augmentation | GitHub Copilot + Playwright Agents + Playwright MCP          |
| Reporting       | Playwright HTML Report + Allure Report                       |

---

## Project Structure

```
root/
├── .github/
│   ├── agents/                # Custom Copilot agent definitions
│   ├── prompts/               # Reusable Copilot prompt files
│   ├── skills/
│   │   ├── auth-login/        # On-demand Copilot skill: authenticated login
│   │   └── consent-overlay/   # On-demand Copilot skill: consent overlay handling
│   ├── workflows/             # GitHub Actions CI workflows (API, E2E, sharded E2E, Docker, Copilot setup)
│   └── copilot-instructions.md
│
├── .vscode/                   # Workspace settings and MCP server config
│
├── tests/
│   ├── features/
│   │   ├── auth/              # Gherkin feature files: login, signup
│   │   └── product/           # Gherkin feature files: product catalog
│   ├── steps/
│   │   ├── auth/              # Step definitions: login, signup
│   │   └── product/           # Step definitions: product catalog
│   ├── api/
│   │   ├── auth/              # Playwright native API specs: login, signup
│   │   └── product/           # Playwright native API specs: product
│   ├── setup/                 # Setup projects (e.g. authentication state)
│   └── hooks/                 # Global and test-specific hooks
│
├── ui/
│   ├── pages/                 # Page Object Model classes
│   └── components/            # Component Object classes
│
├── fixtures/                  # Playwright fixture definitions (UI and API)
│
├── testdata/                  # Faker-based test data generators
│
├── types/                     # Shared domain TypeScript type definitions
│
├── api/                       # API Object Model
│   ├── endpoints.ts           # Central registry of endpoint path constants
│   ├── base.client.ts         # Thin shared client base (JSON parsing, WAF detection)
│   ├── mappers/               # Domain data → wire payload transforms
│   ├── schemas/               # Zod request/response schemas and inferred types
│   ├── services/              # One service per domain, each extends base.client.ts
│   └── utils/                 # Schema validator and live-API CI guard
│
├── docs/
│   ├── notes.md               # Project notes and known limitations
│   └── signup/                # Sample signup request/response payloads
│
├── reports/                   # Generated test reports (git-ignored)
│   ├── playwright-html/
│   ├── allure-results/        # Raw Allure JSON data
│   └── allure-report/         # Generated Allure HTML report
│
├── .env                       # Local environment variables (git-ignored)
├── .mcp.json                  # MCP server configuration
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## Project Overview

This project is a **portfolio-grade test automation framework** built to demonstrate modern QA engineering practices. It targets the publicly available e-commerce demo site [automationexercise.com](https://www.automationexercise.com/) as the system under test, covering both **UI** and **API** test scenarios.

The framework is built on following ckey design decisions:

### Hybrid Test Style: BDD for UI, Native Spec for API

UI tests use Gherkin feature files via `playwright-bdd`. They document user-facing journeys in a language accessible to all stakeholders. API tests use Playwright's native `test()` spec structure, which is more concise and better suited to HTTP-level assertions without the overhead of mapping Gherkin steps to request/response logic.

### UI Tests with Playwright BDD

The project uses **Playwright BDD** to create reusable, business-readable UI tests. Gherkin scenarios describe application behavior from a product perspective, making the tests easier to understand and maintain. It provides:


### API Testing

API tests use Playwright's native `test()` spec structure, as described in [Hybrid Test Style](#hybrid-test-style-bdd-for-ui-native-spec-for-api).  The target is a demo app that publishes no OpenAPI/Swagger specification, so the [Zod](https://zod.dev/) schemas in `api/schemas/` are derived from observed endpoint responses and act as the de facto contract. Zod provides both runtime validation and inferred TypeScript types for requests and responses.

Test data flows through the layers below. The domain type and generator are shared by UI and API tests; only the API path adds the schema and mapper layers.

```text
types/*.types.ts                       Shared domain type
    ↓
testdata/*.generator.ts                Faker → (single source of truth)
    │
    └── API path
          api/schemas/                  Zod: wire format + response schemas
              ↓
          api/mappers/                  validated by the schema
              ↓
          fixtures/api.fixtures.ts      composes generator + mapper, builds services
              ↓
          api/services/                 send payloads to paths defined in api/endpoints.ts
              ↓
          tests/api/                    Playwright native specs
```

> [!Note]
> Some limitations were encountered during API test development. These are described in the [Limitations](#limitations) section.

### Page Object Model (POM)

The framework applies the **Page Object Model (POM)** for UI automation and follows a similar service-object approach for API automation. 

**Page Objects**
Page Objects encapsulate locators and expose high-level action methods, keeping these implementation details outside the test layer. This improves reusability, maintainability, and readability while keeping test assertions clean.

**Component Objects**
Reusable UI fragments that appear across multiple pages are extracted into Component Object classes. This avoids duplicating locator definitions and interaction logic across multiple Page Objects.

**API Service Objects**
The API layer mirrors the POM philosophy for API interactions. Each domain, such as Users, Products, and Cart, has a dedicated service class that extends the shared `api/base.client.ts`.


### Resilient Locator Strategy

Locators are selected in this priority order to maximize resilience against UI changes:

1. **Semantic / ARIA role locators** — `getByRole('button', { name: 'Login' })`
2. **Label-based locators** — `getByLabel('Email Address')`
3. **Placeholder locators** — `getByPlaceholder('Enter email')`
4. **Text locators** — `getByText('Proceed to Checkout')`
5. **Test IDs** — `getByTestId('submit-btn')` *(where available)*
6. **CSS selectors** — used only as a last resort

This approach aligns with how assistive technologies interact with the DOM, making tests inherently more accessible and less brittle than XPath or class-based selectors.

### Visual Regression (with Playwright)

A visual regression testing suite built for the target application. It covers pixel-diff snapshot comparisons, responsive-layout screenshots breakpoints, cross-browser rendering comparisons, and automated horizontal-overflow detection. It is kept separate from this repo to isolate OS/browser-specific baseline snapshots from the BDD/API suite. To check it
**[ae-visual-regression-suite](https://github.com/SenolDemir/ae-visual-regression-suite)**


### Environment Management

Environmental configurations and data is managed via `dotenv`. By this way:
- Keep secrets out of source code like API keys, passwords, and URLs live in .env. 
- Environment specific config: easily swap values between local, staging, and production without changing code
- Separates configuration from code, a widely accepted best practice and it is simple to use.

### Test Data Strategy

Dynamic test data is generated at runtime using `@faker-js/faker`. By help of this tool:

- No hardcoded test data that can become stale
- Each test run uses unique data, avoiding state conflicts between runs
- Realistic data shapes (valid email formats, real-looking names and addresses)

It is designed with a **centralized data strategy** to ensure consistency across the testing lifecycle. This approach ensures that test data is generated once and shared across all layers—from UI form entries to API payloads.

```text
types/         			  				shared domain type
    ↓
testdata/*.generator.ts   				faker → data generator (single source of truth)
    ↓
    ├── UI path
    │     fixtures/ui.fixtures.ts       exposes generated data to the UI tests
    │         ↓
    │     tests/steps/                  step definitions fill forms via page objects
    │
    └── API path
          api/schemas/                  Zod: payload (wire format) + response schemas
              ↓
          api/mappers/                  validated by the schema
              ↓
          fixtures/api.fixtures.ts      composes generator + mapper, builds services
              ↓
          api/services/                 send payloads to paths defined
              ↓
          tests/api/                    Playwright native specs
```


### AI Augmentation

The project follows an **AI-augmented testing approach**: AI tools accelerate test design, implementation, and maintenance, while human review ensures correctness, quality, and alignment with the intended test strategy.

The key principle is combining **human expertise with AI capability**. Unlike fully autonomous AI testing, this approach keeps the tester in control while reducing manual effort and improving coverage and maintainability. AI augmentation is implemented through the following tools and actors:

**GitHub Copilot**  
GitHub Copilot provides AI assistance throughout the authoring workflow, including:

**Playwright MCP**  
Playwright MCP enables GitHub Copilot and Playwright Agents to interact with the application under test. It provides the live browser context needed to inspect the DOM, validate locators, and support context-aware test generation.

**Playwright Agents**  
 Playwright provides a built-in planner agent, but it is not designed to generate BDD/Gherkin feature files containing scenarios and scenario steps. Therefore, two custom agents were created based on Playwright’s agent structure:

- `playwright-bdd-planner`
- `playwright-bdd-generator`

**`playwright-bdd-planner`**  
- Receives a focused test basis, called a **feature charter**, through a chat prompt
- Produces a draft `.feature` file containing scenarios and scenario steps
- Applies standard test-design techniques, including equivalence partitioning, boundary value analysis, happy-path, edge-case, and negative scenarios

**`playwright-bdd-generator`**  
This agent takes a reviewed `.feature` file from the `_review/` folder and handles the implementation phase. It inspects the live DOM through Playwright MCP, then decides whether to create a new Page Object class or extend an existing one.


### Self-Healing Strategy

Test resilience is maintained through two layers:

**Resilient Locator Strategy (preventive)** — semantic and role-based locators are preferred at authoring time to minimize the chance of locator breakage across UI changes (see Resilient Locator Strategy above)
  
**Playwright Healer Agent** — implemented via playwright-test-healer. By this agent a semi-automated healing loop on failure is provided. It replays the failing steps to reproduce the failure, inspect the current UI to locate equivalent elements or flows,  suggest a pacth to heal root cause, finally re-run the tests until passes.


---

## CI/CD

Continuous integration is implemented with **GitHub Actions**, mirroring the same npm scripts used locally (`bddgen`, `playwright test`)

| Workflow                      | File                 | Purpose                                                                                         |
| ----------------------------- | -------------------- | ----------------------------------------------------------------------------------------------- |
| Regression                    | `ci-main.yml`        | Runs the suite across 5 shards (excluding `@quarantine`-tagged tests), plus a non-blocking job that runs quarantined tests separately; publishes merged Playwright and Allure reports |
| Daily Smoke Tests             | `ci-smoke.yml`       | Runs `@smoke` tests daily at 03:00 UTC and uploads a Playwright HTML report                     |
| API Tests                     | `ci-api-test.yml`    | Manually checks live API tests, with a choice of runner and an option to skip live requests       |
| Docker Tests                  | `ci-docker.yml`      | Manually builds the Docker image and runs a chosen suite (`smoke`, `api`, `all`) in the container |

Workflows can be run manually with `workflow_dispatch`. Regression also runs on pushes to `main`. The smoke workflow runs UI tests in Chromium; API smoke tests follow the existing CI skip policy described in [Cloudflare blocking in CI](#cloudflare-blocking-in-ci).

**Quarantining flaky tests (Manual)**
Flaky tests are tagged `@quarantine` and excluded from the sharded runs via `--grep-invert @quarantine`. A separate `quarantine-tests` job in `ci-main.yml` runs only `@quarantine`-tagged tests on Chromium, with `continue-on-error: true` so a failure there marks that job red without failing the overall workflow or blocking the main shards (job with no needs). Its results are isolated in their own Playwright HTML report artifact and are not merged into the main Playwright/Allure reports. See [docs/notes.md](docs/notes.md) for the full rationale.

**Local Parity**
Every CI job calls the same npm scripts documented in [Running Tests](#running-tests) (`tests`, `test:sharded`), so a workflow failure can always be reproduced locally with the identical command.

> [!Note]
> Some limitations were encountered during API test development. These are described in the [Limitations](#limitations) section.


## Limitations

Because the target is a public demo site, a few constraints shaped the test design. Each is documented below along with how the project handles it.

### Login and logout behavior in API tests

The `verifyLogin` endpoint only validates an email and password pair; it does not create a session. The `sessionid` cookie is issued only by the site's own login form at `/login`. Logging out invalidates the session on the server but does not remove the cookie from the client, so the cookie remains present while the server no longer accepts it.

To demonstrate this, `web-session.api.spec.ts` performs login and logout over plain HTTP without a browser. These tests are **not part of the main API suite**. They exist purely as a showcase of how the application behaves.

### Cloudflare blocking in CI

API tests fail on GitHub-hosted runners because requests are blocked, most likely because Cloudflare flags the runners' shared IP ranges as suspicious traffic. The tests and the application are not at fault: the same tests pass on a local machine or any trusted network.

To keep the pipeline meaningful, API tests are **automatically skipped when `CI` is set**, with a message explaining why. They run normally locally, on a self-hosted runner, or when the skip is explicitly overridden (see `<your override variable>`).

### Weak input validation in the signup flow

The signup form accepts clearly invalid input, for example a name made up only of digits or special characters. These scenarios are tagged `@fail` in the feature files so they stay visible as known defects, rather than being removed or having their assertions weakened to match the app's behavior. 

> [!NOTE]
> These constraints reflect situations real projects run into, like bot protection and known defects, and each one is handled with an explicit, documented decision.

---

## Getting Started

### Prerequisites

- Node.js `>= 20.x` (the project currently uses Node.js `22.22.3`)
- npm `>= 9.x`

### Recommended VS Code Extensions

| Extension                       | Purpose                                                                 |
| ------------------------------- | ----------------------------------------------------------------------- |
| Playwright Test for VSCode      | Test runner integration, debugging, and one-click test execution        |
| Cucumber (Gherkin) Full Support | Syntax highlighting and step definition navigation for `.feature` files |
| Prettier                        | Consistent code formatting                                              |
| dotenv                          | secure and modular management of environments                           |
| npm Intellisense                | Autocomplete for npm module imports                                     |
| GitHub Copilot                  | AI-powered code suggestions and test generation                         |

---

### Installation

**Clone the repository**
```bash
git clone https://github.com/your-username/ae-playwright-bdd-suite.git
cd ae-playwright-bdd-suite
```

**Install dependencies**
```bash
npm install
```

**Install Playwright browsers**
```bash
npx playwright install
```

**Setup Environment**

The project includes a `.env.example` file listing every environment variable it uses. Create your local `.env` by copying it, then fill in your own values:

```bash
cp .env.example .env
```

```bash
# Playwright execution
MAXIMIZED_WINDOW=false
BASE_URL=https://www.automationexercise.com/

# API
API_BASE_URL=https://automationexercise.com/api/

# Test user credentials
TEST_USER_EMAIL=your_test_user@example.com
TEST_USER_PASSWORD=your_test_user_password
```


## Running Tests

**Running tests (project level)**

```bash
npm run tests      # Run all tests (UI + API)
npm run test:ui    # Run UI tests only
npm run test:api   # Run API tests only
```

**Running with tags**
```bash
npm run test:smoke             # to run all regerssion tagged tests (UI + API)
npm run test:regression        # to run all regerssion tagged tests (UI + API)
npm run test:tag -- "@smoke"             # Both UI and API, single tag 
npm run test:tag -- "@smoke|@regression" # with multiple tags
```
tags can be set via package.json scripts to make more specific

**Running Tests based on browsers:**
```bash
npm run test:ui -- --project=firefox
npm run test:ui -- --project=chromium --project=webkit
npm run test:ui -- --project=firefox --grep @smoke
```

**Running a specific feature file**
```bash
npx bddgen && npx playwright test login.feature --project=chromium
```
equivalent to: npm run test:feature

**Running a specific API spec:**
```bash
npx playwright test tests/api/auth/login.api.spec.ts
```
equivalent to: npm run test:api-specific

to simulate a CI run locally (retries=2, workers=1, forbidOnly, CI reporters, API tests skipped)
```bash
CI=true npx bddgen && CI=true npx playwright test --project=chromium
```

**Open the Playwright HTML report:**
```bash
npm run report
#or
npx playwright show-report reports/playwright-html
```

---

## Running with Docker

The image is built from the [Dockerfile](Dockerfile) and run through [docker-compose.yml](docker-compose.yml). The container runs headless with `CI=true` (1 worker, blob and Allure reporters), runs the tests, builds the reports and exits with the test exit code. It does not serve the reports.

**Prerequisites:** Docker with Compose v2. If you don't already have a `.env` file, create one from the template:

```bash
cp .env.example .env
```

Set `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` in `.env`. `BASE_URL` and `API_BASE_URL` default to the automationexercise.com URLs when left empty.

```bash
# Build the image (first time, and after changing code, Dockerfile or dependencies)
docker compose build

# Run
docker compose run --rm tests                 # all projects
docker compose run --rm tests smoke           # chromium, @smoke
docker compose run --rm tests api             # api project
docker compose run --rm tests smoke --project=firefox   # extra Playwright flags
docker compose run --rm tests --project=webkit --grep @regression   # raw Playwright args
```

Suite names (`smoke`, `api`, `all`) are defined in [docker-entrypoint.sh](docker-entrypoint.sh) and must be the first argument. `PW_ARGS` is used when no arguments are passed.

**Reports** are written to the mounted project folders and replaced on every run:

| Output | Location |
|---|---|
| Playwright HTML report | `reports/playwright-html` |
| Allure results / report | `reports/allure-results`, `reports/allure-report` |
| Blob report | `blob-report` |
| Traces and screenshots | `test-results` |

```bash
npx playwright show-report reports/playwright-html
npm run allure:open
```

On Linux hosts and CI runners the container runs as your host user, so the reports in the mounted folders belong to you. Create the folders first (otherwise Docker creates them as root) and pass your uid and gid:

```bash
mkdir -p reports blob-report test-results
HOST_UID=$(id -u) HOST_GID=$(id -g) docker compose run --rm tests smoke
```

Without `HOST_UID`/`HOST_GID` the container runs as uid 1001, which matches GitHub-hosted runners. On other Linux machines pass them as shown above. On macOS and Windows (Docker Desktop) none of this is needed.

Only [ci-docker.yml](.github/workflows/ci-docker.yml) uses this image in CI (manual run, pick the suite); the other workflows run natively.

---

## Parallel Execution

**Current Setup**

| Setting         | Local  | CI     |
| --------------- | ------ | ------ |
| `fullyParallel` | `true` | `true` |
| `workers`       | `3`    | `1`    |

`workers` is derived directly from `process.env.CI` in [playwright.config.ts](playwright.config.ts)

**To run in a custom configuration:**  

**1. Via CLI flag (recommended)**
```bash
npx playwright test --workers=8
```

**2. Via config change**
```ts
// playwright.config.ts
workers: process.env.CI ? 1 : 3,
```
Edit the local branch (`3`) directly if you want a different default worker count.

**API Tests**  

The `api` project has no worker override, so it inherits the global `workers` value and runs in parallel already.

---

## Retries

**Current Setup**  

```ts
// playwright.config.ts
retries: process.env.CI ? 2 : 0,
```

Locally: retries: 0 — no retries. A flaky test will fail immediately on first attempt.   
In CI: retries: 2 — a failed test is retried up to 2 more times before being marked as failed.


**Enabling Retries Locally**  
To enable retries locally for debugging flaky tests, you can change configuration to 1 or 2, or give run the test with `--retries` flag.
```bash
npx playwright test --retries=2
```

Or scope it to a specific context

```bash
npx bddgen && npx playwright test --retries=2 login.feature --project=chromium
npx playwright test --retries=2 tests/api/auth/login.api.spec.ts --project=api
```

---


## Reporting

This project supports two complementary reporting mechanisms: quick local feedback and rich analytical reporting.

### Playwright HTML Report

Built into Playwright. Generated automatically after each test run.

```bash
# Open the report after running tests
npx playwright show-report reports/playwright-html
# or: npm run report
```

### Allure Report

Provides advanced analytics including historical trends, test categorization, environment info, and custom widgets.

```bash
# Generate the Allure report from collected results
npx allure generate reports/allure-results --clean -o reports/allure-report

# Open the report in a browser
npx allure open reports/allure-report
```

### Reporting in CI

The E2E, regression, and smoke workflows generate a GitHub Actions job summary and a downloadable Playwright HTML report. `ci-e2e-test.yml` and `ci-main.yml` also publish Allure reports to GitHub Pages.

| Workflow             | GitHub job summary | Playwright HTML report                       | Allure report    |
| -------------------- | ------------------ | -------------------------------------------- | ---------------- |
❌                |
| `ci-main.yml`        | ✅                  | ✅ (artifact, merged from shard blob reports) | ✅ (artifact and GitHub Pages) |
| `ci-smoke.yml`       | ✅                  | ✅ (artifact)                                 | ❌                |
| `ci-docker.yml`      | ❌                  | ✅ (artifact)                                 | ✅ (artifact only) |

Both publishing workflows share the same GitHub Pages site, so the latest deployment replaces the previous report:
👉 [Latest Allure Report](https://senoldemir.github.io/ae-playwright-bdd-suite/)


---

## References

- **[Test Design Techniques — ISTQB Foundation Syllabus](https://istqb-main-web-prod.s3.amazonaws.com/media/documents/ISTQB-CTFL_Syllabus_2023_v4.0.1.pdf)** — The Authoritative reference for equivalence partitioning, boundary value analysis, and decision table testing techniques that applied by the `playwright-bdd-planner` agent during scenario generation.

- **[Playwright Test Agents in 2026: what works, what breaks, and what's next](https://bug0.com/blog/playwright-test-agents)** — A realistic evaluation of Playwright's agent capabilities including generation, healing, and the boundaries of current AI assistance. Referenced in the [Playwright Agents](#playwright-agents) section.

- **[Playwright × BDD: Cucumber.js vs Playwright-bdd](https://www.arrangility.com/blog/playwright-cucumber-vs-playwright-bdd)** — A practical comparison of the two BDD integration approaches for Playwright, covering fixture compatibility, runner behaviour, and boilerplate trade-offs.

- **[Gojko Adzic — Specification by Example (Manning, 2011)](https://gojko.net/books/specification-by-example/)** — The book that defined "living documentation" as the primary value of BDD.

- **[How to Handle Playwright Page Objects - Nawaz Dhandalag](https://oneuptime.com/blog/post/2026-02-02-playwright-page-objects/view)** — Covers how to decompose Page Objects into smaller component abstractions to the Component Object Model applied in this project's `/components` layer.
  

---

## Contributing

This is primarily a personal portfolio project, but suggestions and PRs demonstrating alternative testing approaches are welcome.

- Follow the coding standards in [.github/copilot-instructions.md](.github/copilot-instructions.md)
- Use the [locator strategy](.github/prompts/locator.prompt.md) for any new selectors
- Make sure to update or add tests as appropriate

## License

[MIT License](LICENSE)

<div align="center">

----

Crafted with ☕ and precision by a QA engineer who believes good test requires continuous evolution.

</div>