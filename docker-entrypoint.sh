#!/usr/bin/env bash
set -uo pipefail

missing=()
for var in BASE_URL API_BASE_URL TEST_USER_EMAIL TEST_USER_PASSWORD; do
  [ -z "${!var:-}" ] && missing+=("$var")
done
if [ ${#missing[@]} -gt 0 ]; then
  echo "Missing required environment variables: ${missing[*]}" >&2
  exit 2
fi

# Remove stale output so old blob/allure files are never merged into this run
rm -rf reports/allure-results reports/allure-report reports/playwright-html
# These two are bind mounts: empty them instead of removing the directory itself
find blob-report test-results -mindepth 1 -delete 2>/dev/null

npx bddgen || exit $?

if [ $# -eq 0 ] && [ -n "${PW_ARGS:-}" ]; then
  # shellcheck disable=SC2086
  set -- $PW_ARGS
fi

# Optional suite name as first argument; remaining arguments go to Playwright as is
case "${1:-}" in
  smoke) shift; set -- --project=chromium --grep @smoke "$@" ;;
  api)   shift; set -- --project=api "$@" ;;
  all)   shift ;;
esac

npx playwright test "$@" &
pid=$!
trap 'kill -TERM "$pid" 2>/dev/null' TERM INT
wait "$pid"
status=$?
trap - TERM INT

# Reports are generated even when tests fail; their errors never mask the test exit code
if [ -d blob-report ]; then
  PLAYWRIGHT_HTML_OUTPUT_DIR=reports/playwright-html PLAYWRIGHT_HTML_OPEN=never \
    npx playwright merge-reports --reporter html ./blob-report \
    || echo "HTML report merge failed" >&2
fi
if [ -d reports/allure-results ]; then
  npm run allure:generate || echo "Allure report generation failed" >&2
fi

exit "$status"
