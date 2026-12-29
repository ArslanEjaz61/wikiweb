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
# The disk is small: skip optional platform binaries (gnu + musl + wasm ~ 300 MB), then add only
# the linux-x64 glibc ones (versions read from package-lock.json) one at a time.
A=/srv/pearson/app
sudo -u pearson -H bash -c "cd $A && npm ci --omit=dev --omit=optional --no-audit --no-fund --loglevel=error && npm cache clean --force 2>/dev/null"
for pkg in sharp @img/colour detect-libc @img/sharp-libvips-linux-x64 @img/sharp-linux-x64 \
           @next/safe-image-optimization-linux-x64-gnu @next/swc-linux-x64-gnu sharp/node_modules/semver; do
  [ -d "$A/node_modules/$pkg" ] && continue
  ver=$(sudo -u pearson node -p "(require('$A/package-lock.json').packages['node_modules/$pkg']||{}).version||''")
  [ -n "$ver" ] || continue
  name=${pkg##*node_modules/}
  sudo -u pearson -H bash -c "cd /tmp && f=\$(npm pack $name@$ver --silent | tail -1) && mkdir -p $A/node_modules/$pkg && tar -xzf \$f -C $A/node_modules/$pkg --strip-components=1 && rm -f \$f && npm cache clean --force 2>/dev/null"
done
sudo -u pearson -H bash -c "cd $A && npm run -s db:migrate"
sudo systemctl restart pearson
sleep 4
curl -fsS -o /dev/null -w "health %{http_code}\n" http://127.0.0.1:3000/
EOF
