import { TaskConfig } from "../model/TaskConfig";
import { typeNodeToCpp } from "../model/TypeNode";

export function generateHeader(config: TaskConfig): string {
  const lines: string[] = [
    "#ifndef PIPECALL_TASK_H",
    "#define PIPECALL_TASK_H",
    "",
    "#include <bits/stdc++.h>",
    "",
    "using namespace std;",
    "",
  ];

  for (const type of config.types) {
    lines.push(`struct ${type.name} {`);
    for (const field of type.fields) {
      lines.push(`    ${typeNodeToCpp(field.type)} ${field.name};`);
    }
    lines.push("};", "");
  }

  for (const role of config.roles) {
    const params = role.parameters.map((param) => `${typeNodeToCpp(param.type)} ${param.name}`).join(", ");
    lines.push(`${typeNodeToCpp(role.returnType)} ${role.name}(${params});`);
  }

  lines.push("", "#endif");
  return `${lines.join("\n")}\n`;
}
