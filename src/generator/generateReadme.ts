import { TaskConfig } from "../model/TaskConfig";
import { typeNodeToCpp } from "../model/TypeNode";

export function generateReadme(config: TaskConfig): string {
  const roles = config.roles
    .map((role) => {
      const params = role.parameters.map((param) => `${typeNodeToCpp(param.type)} ${param.name}`).join(", ");
      return `- \`${typeNodeToCpp(role.returnType)} ${role.name}(${params})\``;
    })
    .join("\n");

  return `# Generated PipeCall Grader: ${config.task.name}

## Files

- \`grader.cpp\`: generated grader with fork/pipe release mode and direct-call debug mode
- \`task.h\`: declarations and custom task structs
- \`sample_solution.cpp\`: minimal solution stubs
- \`compile.sh\`: Linux/WSL compile helper
- \`compile.ps1\`: Windows PowerShell compile helper for generated file checks and future debug workflows
- \`run.sh\`: Linux/WSL sample runner
- \`run.ps1\`: Windows PowerShell sample runner
- \`sample.in\`: tiny sample input

## Compile On Linux/WSL

\`\`\`bash
bash compile.sh
\`\`\`

## Run On Linux/WSL

\`\`\`bash
bash run.sh
\`\`\`

## Windows Note

The phase 1 release runner uses \`fork\`, \`pipe\`, and \`waitpid\`, so it is intended for Linux/WSL. Native Windows does not provide \`fork\`; a future version will add a CreateProcess + Pipe runner.

\`compile.ps1\` and \`run.ps1\` are included to make generated file checks easier for Windows users and to prepare for future debug/Windows support.

\`\`\`powershell
.\\compile.ps1
.\\run.ps1
\`\`\`

## Debug Mode

\`\`\`bash
g++ -std=c++17 -DPIPECALL_DEBUG -O0 -g -Wall -Wextra -o grader_debug grader.cpp sample_solution.cpp
./grader_debug < sample.in
\`\`\`

## Roles

${roles || "- none"}
`;
}
