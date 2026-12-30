#!/bin/bash
set -e

cd /home/frappe/frappe-bench

if [ ! -f "sites/$SITE_NAME/site_config.json" ]; then
  echo "[afintrix-signin] site $SITE_NAME does not exist" >&2
  exit 1
fi

grep -qx afintrix_signin sites/apps.txt || echo afintrix_signin >> sites/apps.txt

if bench --site "$SITE_NAME" list-apps | grep -q afintrix_signin; then
  bench --site "$SITE_NAME" execute afintrix_signin.install.refresh
else
  bench --site "$SITE_NAME" install-app afintrix_signin
fi

bench --site "$SITE_NAME" clear-cache
bench --site "$SITE_NAME" clear-website-cache
echo "[afintrix-signin] sign-in page is active on $SITE_NAME"
