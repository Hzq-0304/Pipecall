import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { generateProject } from "../src/generator/generateProject";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "pipecall-test-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(tempDirs.map((dir) => fs.rm(dir, { force: true, recursive: true })));
  tempDirs = [];
});

describe("generateProject", () => {
  it("builds examples/basic.yaml and writes all expected files", async () => {
    const outputDir = await makeTempDir();
    await generateProject(path.join(repoRoot, "examples", "basic.yaml"), outputDir);

    const expectedFiles = [
      "grader.cpp",
      "task.h",
      "sample_solution.cpp",
      "compile.sh",
      "compile.ps1",
      "run.sh",
      "run.ps1",
      "README.md",
      "sample.in",
    ];

    for (const fileName of expectedFiles) {
      await expect(fs.access(path.join(outputDir, fileName))).resolves.toBeUndefined();
    }
  });

  it("builds examples/custom_struct.yaml", async () => {
    const outputDir = await makeTempDir();
    await expect(generateProject(path.join(repoRoot, "examples", "custom_struct.yaml"), outputDir)).resolves.toBeUndefined();
  });

  it("rejects examples/invalid_type.yaml", async () => {
    const outputDir = await makeTempDir();
    await expect(generateProject(path.join(repoRoot, "examples", "invalid_type.yaml"), outputDir)).rejects.toThrow();
  });
});
