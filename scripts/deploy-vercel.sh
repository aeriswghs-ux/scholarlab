#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")/.."
{
  echo "=== tests ==="
  npx vitest run
  echo "=== build ==="
  npx astro build
  echo "=== deploy ==="
  npx vercel deploy --prod --yes
} > deploy.log 2>&1
echo "deploy_exit=$?"
tail -40 deploy.log
