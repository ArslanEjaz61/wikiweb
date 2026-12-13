#!/usr/bin/env bash
# Redeploy from a dev machine: builds locally (the server has only 1 GB RAM), uploads, restarts.
# Usage: SSH_KEY=path/to/key.pem SSH_HOST=ubuntu@1.2.3.4 ./deploy/deploy.sh
set -euo pipefail
: "${SSH_KEY:?set SSH_KEY}" "${SSH_HOST:?set SSH_HOST}"
cd "$(dirname "$0")/.."

[ "${SKIP_BUILD:-}" = 1 ] || npm run build
tar --exclude=.next/cache --exclude=.next/dev --exclude=.next/trace --exclude=.next/trace-build \
    --exclude=.next/types --exclude=.next/diagnostics \
    -czf /tmp/pearson.tgz .next public db scripts package.json package-lock.json next.config.ts
scp -i "$SSH_KEY" /tmp/pearson.tgz "$SSH_HOST":/tmp/pearson.tgz

ssh -i "$SSH_KEY" "$SSH_HOST" 'bash -s' <<'EOF'
set -euo pipefail
sudo rm -rf /srv/pearson/app/.next
sudo tar -xzf /tmp/pearson.tgz -C /srv/pearson/app && rm -f /tmp/pearson.tgz
sudo chown -R pearson:pearson /srv/pearson/app
sudo -u pearson -H bash -c 'cd /srv/pearson/app && npm ci --omit=dev --no-audit --no-fund --loglevel=error && npm run -s db:migrate'
# The server is glibc x64: drop the musl/wasm binaries npm installs alongside (~130 MB).
sudo rm -rf /srv/pearson/app/node_modules/@next/swc-linux-x64-musl \
  /srv/pearson/app/node_modules/@next/safe-image-optimization-linux-x64-musl \
  /srv/pearson/app/node_modules/@img/sharp-libvips-linuxmusl-x64 \
  /srv/pearson/app/node_modules/@img/sharp-linuxmusl-x64 \
  /srv/pearson/app/node_modules/@img/sharp-wasm32
sudo systemctl restart pearson
sleep 4
curl -fsS -o /dev/null -w "health %{http_code}\n" http://127.0.0.1:3000/
EOF
