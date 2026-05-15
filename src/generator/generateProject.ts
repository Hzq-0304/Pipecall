import fs from "node:fs/promises";
import path from "node:path";
import { parseYamlConfig } from "../parser/parseYaml";
import { generateCompilePowerShellScript, generateCompileScript } from "./generateCompileScript";
import { generateGrader } from "./generateGrader";
import { generateHeader } from "./generateHeader";
import { generateReadme } from "./generateReadme";
import { generateRunPowerShellScript, generateRunScript } from "./generateRunScript";
import { generateSampleSolution } from "./generateSampleSolution";

export async function generateProject(configPath: string, outputDir: string): Promise<void> {
  const config = await parseYamlConfig(configPath);
  await fs.mkdir(outputDir, { recursive: true });

  const files = new Map<string, string>([
    ["grader.cpp", generateGrader(config)],
    ["task.h", generateHeader(config)],
    ["sample_solution.cpp", generateSampleSolution(config)],
    ["compile.sh", generateCompileScript()],
    ["compile.ps1", generateCompilePowerShellScript()],
    ["run.sh", generateRunScript()],
    ["run.ps1", generateRunPowerShellScript()],
    ["README.md", generateReadme(config)],
    ["sample.in", "hello world\n"],
  ]);

  for (const [fileName, content] of files.entries()) {
    await fs.writeFile(path.join(outputDir, fileName), content, "utf8");
  }
  await fs.chmod(path.join(outputDir, "compile.sh"), 0o755);
  await fs.chmod(path.join(outputDir, "run.sh"), 0o755);
}
