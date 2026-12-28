#!/bin/sh
set -eu
cd "$(dirname "$0")"
port=${1:-8000}
printf 'Open http://127.0.0.1:%s/ in your browser. Press Ctrl+C to stop.\n' "$port"
exec python3 -m http.server "$port" --bind 127.0.0.1
