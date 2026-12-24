
`docker-entrypoint.sh:`

- It checks that BASE_URL, API_BASE_URL, TEST_USER_EMAIL and TEST_USER_PASSWORD are set. If not, it exits with code 2.
- It deletes stale reports, runs bddgen, then runs Playwright with the container arguments or PW_ARGS.
- It builds the HTML and Allure reports even when tests fail, and exits with the real test exit code.

`.dockerignore:` 

- it now excludes features-gen, .env.* (except .env.example), logs, the Docker files and the extra report folders.

- Linux file permissions: I left out the user: mapping I sketched earlier, because it would stop the container writing to its own folders. On a Linux host, the report folders might need chmod or chown, since the container runs as pwuser (uid 1001). Docker Desktop on macOS and Windows isn't affected.

Not done yet: the optional WORKERS override in playwright.config.ts and the README "Run with Docker" section. Say so if you want either.

`Dockerfile:`

- It runs as the non-root pwuser, with CI=true and DOCKER=true.
- It installs a headless Java runtime, which I added because allure-commandline needs Java and the Playwright image doesn't include it.
- The report-serving and port settings are gone.

`docker-compose.yml:`

- A tests service plus smoke and api profiles, using init: true and ipc: host.
- It reads .env if the file exists, and the two URLs default to the CI values.
- Reports are written to the mounted reports, blob-report and test-results folders.

