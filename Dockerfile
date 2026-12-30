# Afintrix Document Management and File Collaboration.
# Builds Drive from this folder, on a fixed version of the Frappe framework.
# The build needs about 4 GB of memory and 15 GB of disk.
ARG FRAPPE_VERSION=v16.68.0

FROM frappe/build:${FRAPPE_VERSION} AS builder

ARG FRAPPE_VERSION
ARG PNPM_VERSION=10.34.10

USER frappe

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
  CYPRESS_INSTALL_BINARY=0 \
  NODE_OPTIONS=--max-old-space-size=3072 \
  npm_config_strict_dep_builds=false \
  PNPM_CONFIG_STRICT_DEP_BUILDS=false \
  npm_config_dangerously_allow_all_builds=true

RUN corepack prepare pnpm@${PNPM_VERSION} --activate && \
  bench init --frappe-branch=${FRAPPE_VERSION} --frappe-path=https://github.com/frappe/frappe \
    --no-procfile --no-backups --skip-redis-config-generation --skip-assets --verbose /home/frappe/frappe-bench

# bench installs an app from a git repository, so each app becomes one inside the build.
COPY --chown=frappe:root LICENSE MANIFEST.in README.md components.d.ts package.json pyproject.toml yarn.lock /home/frappe/src/drive/
COPY --chown=frappe:root scripts/ /home/frappe/src/drive/scripts/
COPY --chown=frappe:root frontend/ /home/frappe/src/drive/frontend/
COPY --chown=frappe:root drive/ /home/frappe/src/drive/drive/
COPY --chown=frappe:root afintrix/afintrix_signin/ /home/frappe/src/afintrix_signin/

RUN set -e; \
  for app in drive afintrix_signin; do \
    cd "/home/frappe/src/$app"; \
    git init -q -b afintrix; \
    git add -A; \
    git -c user.name=afintrix -c user.email=build@localhost commit -q -m "$app"; \
    cd /home/frappe/frappe-bench; \
    bench get-app --branch afintrix --skip-assets "/home/frappe/src/$app"; \
  done

COPY --chown=frappe:root afintrix/framework/ /home/frappe/framework/

RUN set -e; \
  cd /home/frappe/frappe-bench; \
  node /home/frappe/framework/apply.mjs apps; \
  bench build --production; \
  page=apps/drive/drive/www/drive.html; \
  test "$(grep -c '</head>' "$page")" = 1; \
  sed -i 's#</head>#<link rel="stylesheet" href="/assets/afintrix_signin/css/afx_drive.css" /></head>#' "$page"; \
  grep -q afintrix_signin.bundle sites/assets/assets.json; \
  echo "{}" > sites/common_site_config.json; \
  rm -rf apps/drive/node_modules apps/drive/frontend/node_modules; \
  find apps -mindepth 1 -maxdepth 2 -name .git -exec rm -rf {} +


FROM frappe/base:${FRAPPE_VERSION}

USER frappe

COPY --from=builder --chown=frappe:root /home/frappe/frappe-bench /home/frappe/frappe-bench

WORKDIR /home/frappe/frappe-bench

# The assets stay in the image; the entrypoint links them into the sites volume at every start.
RUN mv sites/assets assets

VOLUME ["/home/frappe/frappe-bench/sites", "/home/frappe/frappe-bench/logs"]

COPY --chmod=755 afintrix/docker/entrypoint.sh afintrix/docker/start.sh /usr/local/bin/

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["start.sh"]
