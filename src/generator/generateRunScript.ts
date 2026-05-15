export function generateRunScript(): string {
  return `#!/usr/bin/env bash
set -euo pipefail

./grader < sample.in
`;
}

export function generateRunPowerShellScript(): string {
  return `$ErrorActionPreference = "Stop"

if (-not (Test-Path ".\\grader.exe")) {
    Write-Host "grader.exe was not found. Run .\\compile.ps1 first."
    exit 1
}

cmd /c ".\\grader.exe < sample.in"
`;
}
