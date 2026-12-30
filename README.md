# Afintrix Document Management and File Collaboration

A shared workspace for business records and working documents: uploads, folders, sharing, previews,
written documents with comments and versions, and activity logs.

This is the Afintrix version of the open source project [Frappe Drive](https://github.com/frappe/drive).
It is a fork, so updates of the original can be merged into it. The original is under the GNU Affero
General Public License v3.0. This version is under the same license, see [LICENSE](./LICENSE).

## Branches

- `master` is the Afintrix version. It is built on release 0.4.6 of the original (its `main` branch).
- `develop` is an untouched copy of the original's `develop` branch. Do not deploy it: the original archived it,
  it no longer contains the document editor, and it stores files in another database structure.

## Start

```bash
cp .env.example .env          # then fill in the values
docker compose up -d --build
```

- `Dockerfile` builds the application from this folder, together with version 16.68.0 of the Frappe framework.
  The build needs about 4 GB of memory and 15 GB of disk.
- `docker-compose.yml` expects the external Docker network `dokploy-network`.
- `.env` holds passwords. Git ignores it, and it must never be committed.

A new installation also needs a site. Until it exists, the `signin` service keeps restarting. Run once:

```bash
docker compose exec backend bench new-site drive.afintrix.com \
  --mariadb-user-host-login-scope=% --install-app drive
docker compose restart signin backend
docker compose exec backend bench --site drive.afintrix.com enable-scheduler
```

The command asks for the database password from `.env` and for a password for the Administrator.
Then sign in as `Administrator`, open `/desk` to finish the first-time setup, and add one outgoing Email Account, sender name `Afintrix`.

## Moving an existing installation to this repository

1. Back up the database and the `sites` volume first.
2. Keep the database password and the Compose project name `afintrix-drive` as they are.
   Another project name starts an empty installation.
3. Build and start, then update the site:

```bash
docker compose up -d --build
docker compose exec backend bench --site drive.afintrix.com migrate
```

An existing site keeps its stored time zone. A new site is set to America/New_York.

## Accounts

People cannot register by themselves. Only the Administrator account opens the administration area.

## Merging updates of the original

```bash
git remote add upstream https://github.com/frappe/drive.git
git fetch upstream main
git merge upstream/main
```

Look for the original name after a merge, and test the build before it goes live.
The places that carry most of the Afintrix design:

| What | Where |
| --- | --- |
| Sign-in pages, error pages, emails, colors, fonts, wording | `afintrix/afintrix_signin/` |
| Sign-in page texts | `afintrix/afintrix_signin/afintrix_signin/signin.json` |
| Changes to the Frappe framework: dates, print, downloads, administration | `afintrix/framework/` |
| File pages | `frontend/src/`, `frontend/tailwind.config.js` |
| Dates on the file pages (MM/DD/YY, 6:30pm, Eastern time) | `frontend/src/utils/format.js` |
| Icons | `frontend/public/`, `drive/public/images/icons/` |

The framework changes are applied while the image is built. To use a newer framework, change `FRAPPE_VERSION`
in `Dockerfile`. The build stops and names the place when a change no longer fits.
