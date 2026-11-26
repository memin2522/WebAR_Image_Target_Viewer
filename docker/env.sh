#!/bin/sh
# Writes assets/env.js from environment variables when the container starts.
set -eu
escape() { printf '%s' "$1" | sed 's/\\/\\\\/g; s/'"'"'/\\'"'"'/g'; }
cat > "${APP_ENV_FILE:-/usr/share/nginx/html/assets/env.js}" <<JS
window.APP_ENV = {
  BACK_BUTTON_URL: '$(escape "${BACK_BUTTON_URL:-}")',
  REGISTER_API_URL: '$(escape "${REGISTER_API_URL:-}")',
  REGISTER_INTERACTIVE_ID: '$(escape "${REGISTER_INTERACTIVE_ID:-image-target-viewer}")',
  REGISTER_TARGET_ID: '$(escape "${REGISTER_TARGET_ID:-main-target}")',
};
JS
