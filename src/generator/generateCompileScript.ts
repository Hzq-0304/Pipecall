export function generateCompileScript(): string {
  return `#!/usr/bin/env bash
set -euo pipefail

g++ -std=c++17 -O2 -pipe -Wall -Wextra -o grader grader.cpp sample_solution.cpp
`;
}

export function generateCompilePowerShellScript(): string {
  return `$ErrorActionPreference = "Stop"

if (-not (Get-Command g++ -ErrorAction SilentlyContinue)) {
    Write-Host "g++ was not found. Install MinGW-w64, MSYS2, or use WSL/Linux for the release fork/pipe runner."
    exit 1
}

g++ -std=c++17 grader.cpp sample_solution.cpp -o grader.exe
`;
}
