import { TaskConfig } from "../model/TaskConfig";
import { typeNodeToCpp } from "../model/TypeNode";
import { indent, indentLines } from "../utils/indent";

function trimTrailingNewline(code: string): string {
  return code.replace(/\s+$/g, "");
}

export function emitMainFlow(config: TaskConfig): string {
  const lines: string[] = ["int main() {", "    using namespace std;", ""];

  for (const variable of config.variables) {
    lines.push(`    ${typeNodeToCpp(variable.type)} ${variable.name}{};`);
  }
  if (config.variables.length > 0) {
    lines.push("");
  }

  const roleByName = new Map(config.roles.map((role) => [role.name, role]));

  for (const action of config.mainFlow) {
    if (action.type === "read_input" || action.type === "final_check" || action.type === "raw_code") {
      lines.push(indent(trimTrailingNewline(action.code), 4));
      lines.push("");
      continue;
    }

    const role = roleByName.get(action.role);
    if (!role) {
      throw new Error(`unknown role "${action.role}"`);
    }
    const args = action.args.join(", ");
    const returnType = typeNodeToCpp(role.returnType);
    lines.push("#ifdef PIPECALL_DEBUG");
    lines.push(`    ${action.result} = ${role.name}(${args});`);
    lines.push("#else");
    lines.push(`    ${action.result} = pipecall_internal::run_in_child<${returnType}>([&]() {`);
    lines.push(`        return ${role.name}(${args});`);
    lines.push("    });");
    lines.push("#endif");
    lines.push("");
  }

  lines.push("    return 0;");
  lines.push("}");
  return indentLines(lines, 0);
}
