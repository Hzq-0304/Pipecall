#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

rm -rf generated_basic generated_custom_struct generated_nested_types generated_invalid_type

run_example() {
  local example="$1"
  local output_dir="$2"

  node dist/index.js build "$example" -o "$output_dir"
  (
    cd "$output_dir"
    bash compile.sh
    bash run.sh
  )
}

run_example examples/basic.yaml generated_basic
run_example examples/custom_struct.yaml generated_custom_struct
run_example examples/nested_types.yaml generated_nested_types

if node dist/index.js build examples/invalid_type.yaml -o generated_invalid_type; then
  echo "expected examples/invalid_type.yaml to fail, but it succeeded" >&2
  exit 1
fi

echo "CI smoke checks passed."
