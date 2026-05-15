import { Role } from "../model/Role";
import { TaskConfig } from "../model/TaskConfig";
import { typeNodeToCpp } from "../model/TypeNode";

function emitRoleStub(role: Role): string {
  const params = role.parameters.map((param) => `${typeNodeToCpp(param.type)} ${param.name}`).join(", ");
  const lines = [`${typeNodeToCpp(role.returnType)} ${role.name}(${params}) {`];
  for (const param of role.parameters) {
    lines.push(`    (void)${param.name};`);
  }
  lines.push("    return {};");
  lines.push("}");
  return lines.join("\n");
}

export function generateSampleSolution(config: TaskConfig): string {
  return `#include "task.h"

${config.roles.map(emitRoleStub).join("\n\n")}
`;
}
