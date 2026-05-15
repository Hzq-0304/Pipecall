import path from "node:path";
import { generateProject } from "./generator/generateProject";

function printUsage(): void {
  console.log(`PipeCall

Usage:
  pipecall build <config.yaml> -o <output-dir>

Examples:
  node dist/index.js build examples/basic.yaml -o generated
`);
}

export async function runCli(argv: string[]): Promise<void> {
  try {
    if (argv.length === 0 || argv[0] === "--help" || argv[0] === "-h") {
      printUsage();
      return;
    }

    const command = argv[0];
    if (command !== "build") {
      throw new Error(`unknown command "${command}"`);
    }

    const configPath = argv[1];
    if (!configPath) {
      throw new Error("missing config path");
    }

    let outputDir = "generated";
    for (let i = 2; i < argv.length; i += 1) {
      const arg = argv[i];
      if (arg === "-o" || arg === "--output") {
        const next = argv[i + 1];
        if (!next) {
          throw new Error(`${arg} requires an output directory`);
        }
        outputDir = next;
        i += 1;
      } else {
        throw new Error(`unknown argument "${arg}"`);
      }
    }

    const resolvedConfigPath = path.resolve(process.cwd(), configPath);
    const resolvedOutputDir = path.resolve(process.cwd(), outputDir);
    await generateProject(resolvedConfigPath, resolvedOutputDir);
    console.log(`Generated PipeCall project at ${resolvedOutputDir}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`PipeCall error: ${message}`);
    process.exitCode = 1;
  }
}
