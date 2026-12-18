#!/usr/bin/env bash
# Starts OpenCode with this checkout as its only TUI plugin, in a throwaway config directory that is
# deleted on exit, so testing never touches your own cli.json.
# Arguments are passed on to opencode.
set -euo pipefail

repository=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
scratch=$(mktemp -d "${TMPDIR:-/tmp}/opencode-background-tasks-dev.XXXXXX")
trap 'rm -rf "${scratch}"' EXIT

# OpenCode 2.5 loads a local plugin from the package root, as installed, so the build has to run first
"${repository}/scripts/build.ts"
mkdir -p "${scratch}/opencode"
cat > "${scratch}/opencode/cli.json" <<JSON
{
  "\$schema": "https://opencode.ai/v2/cli.json",
  "plugins": ["${repository}"]
}
JSON
echo "Scratch cli.json: ${scratch}/opencode/cli.json" >&2

XDG_CONFIG_HOME="${scratch}" opencode "$@"
