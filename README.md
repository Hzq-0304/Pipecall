# PipeCall

CI status: see `.github/workflows/ci.yml` in GitHub Actions.

PipeCall is a CLI tool for generating C++17 graders for OI / Luogu-style single-file communication tasks.

Instead of repeatedly hand-writing `fork`, `pipe`, `read`, `write`, and `waitpid` code, you describe roles, variables, custom serializable types, and the grader main flow in YAML. PipeCall generates a small C++ project that runs role functions in isolated child processes in release mode.

## Install

```bash
npm install
npm run build
```

## Generate The Example

```bash
node dist/index.js build examples/basic.yaml -o generated
```

This writes:

- `generated/grader.cpp`
- `generated/task.h`
- `generated/sample_solution.cpp`
- `generated/compile.sh`
- `generated/compile.ps1`
- `generated/run.sh`
- `generated/run.ps1`
- `generated/README.md`
- `generated/sample.in`

## Compile And Run On Linux/WSL

```bash
cd generated
bash compile.sh
bash run.sh
```

Phase 1 recommends Linux/WSL for release mode because the generated release runner uses `fork`, `pipe`, and `waitpid`.

## Windows Status

Native Windows does not provide `fork`, so the release fork/pipe runner is not supported on native Windows yet.

Windows support will be added later through a CreateProcess + Pipe Runner. The generated `compile.ps1` and `run.ps1` files are included only to help Windows users inspect generated file structure, try available toolchains, and prepare for future debug/Windows workflows.

If your local Windows environment does not have `g++` or WSL, use GitHub Actions to verify the Linux result. The CI workflow runs TypeScript build checks, the Vitest test suite, generated C++ compilation, sample execution for valid examples, and the invalid-type rejection check.

## YAML Shape

```yaml
task:
  name: basic_comm

types:
  - name: Answer
    kind: struct
    fields:
      - type: int
        name: pos
      - type: vector<int>
        name: path

variables:
  - type: string
    name: S

roles:
  - name: Alice
    signature: "int Alice(string S)"
    return:
      type: int
      name: X

main_flow:
  - type: read_input
    code: |
      cin >> S;
  - type: run_role
    role: Alice
    args: [S]
    result: X
  - type: final_check
    code: |
      accepted();
```

## Supported Return / Field Types

- `int`
- `long long`
- `char`
- `bool`
- `double`
- `string`
- `pair<T, U>`
- `vector<T>`
- `array<T, N>`
- YAML-defined simple `struct` types

Nested supported types such as `vector<vector<int>>`, `vector<pair<int, int>>`, `pair<string, vector<int>>`, and `vector<Answer>` are allowed.

## Current Limits

PipeCall currently rejects unsupported pointer/reference-like or process-unsafe types during generation, including raw pointers, references, function pointers, `std::thread`, `std::mutex`, and file streams. The first phase does not implement seccomp yet, but the generator already contains placeholders for stricter security modules.

## Tests

```bash
npm test
```

The test suite covers type parsing, signature parsing, successful example generation, and rejection of unsupported types.

## CI Smoke Check

```bash
npm run ci:smoke
```

This Linux/WSL-oriented smoke check generates `basic`, `custom_struct`, and `nested_types`, compiles each generated C++17 project, runs each sample, and confirms `examples/invalid_type.yaml` fails during generation.

## UI Prototype

The UI is currently a Vite + React + TypeScript prototype under `ui/`.

```bash
npm run ui:dev
```

Current UI support:

- New file page
- Task type selection
- Function-style communication editor shell
- Disabled IO interaction entry
- Theme system interfaces for light/dark mode and primary/secondary color schemes

Current UI limits:

- No direct C++ generation inside the UI
- No Windows Runner
- No OJ Adapter
