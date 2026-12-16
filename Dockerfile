# The image tag must match the @playwright/test version in package.json
FROM mcr.microsoft.com/playwright:v1.64.0-noble

WORKDIR /app

COPY --chown=pwuser:pwuser package.json package-lock.json ./
RUN chown pwuser:pwuser /app
USER pwuser
RUN npm ci

COPY --chown=pwuser:pwuser . .
COPY --chown=pwuser:pwuser --chmod=755 docker-entrypoint.sh /app/docker-entrypoint.sh

# CI=true gives headless mode and the blob + allure reporters (see playwright.config.ts)
ENV CI=true \
    DOCKER=true

RUN mkdir -p reports blob-report test-results features-gen \
    && chmod -R a+rwX /app

# The container may run under any uid (see docker-compose.yml), which has no home directory
ENV HOME=/tmp

ENTRYPOINT ["/app/docker-entrypoint.sh"]
