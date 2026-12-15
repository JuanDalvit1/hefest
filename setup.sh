#!/usr/bin/env bash
# Hefest — one-command setup (macOS / Linux):  ./setup.sh
set -euo pipefail
command -v node >/dev/null || { echo "Node.js 20+ is required: https://nodejs.org" >&2; exit 1; }
cd "$(dirname "$0")/engine"
npm run setup
printf '\nReady. Preview:  cd engine && npm run studio\nForge the demo: cd engine && npm run forge\n'
