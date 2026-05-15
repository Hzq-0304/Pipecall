import fs from "node:fs/promises";
import YAML from "yaml";
import { Action } from "../model/Action";
import { Role } from "../model/Role";
import { StructDef, TaskConfig } from "../model/TaskConfig";
import { typeNodeToCpp, typesEqual } from "../model/TypeNode";
import { Variable } from "../model/Variable";
import { parseCppType } from "./parseCppType";
import { parseSignature } from "./parseSignature";

function asRecord(value: unknown, context: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${context}: expected object`);
  }
  return value as Record<string, unknown>;
}

function asString(value: unknown, context: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${context}: expected non-empty string`);
  }
  return value;
}

function asArray(value: unknown, context: string): unknown[] {
  if (value === undefined || value === null) {
    return [];
  }
  if (!Array.isArray(value)) {
    throw new Error(`${context}: expected array`);
  }
  return value;
}

function parseVariable(value: unknown, customTypes: Set<string>, context: string): Variable {
  const record = asRecord(value, context);
  const rawType = asString(record.type, `${context}.type`);
  const name = asString(record.name, `${context}.name`);
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
    throw new Error(`${context}.name: invalid identifier "${name}"`);
  }
  return {
    rawType,
    type: parseCppType(rawType, customTypes, `${context}.type`),
    name,
  };
}

function assertUnique(names: string[], context: string): void {
  const seen = new Set<string>();
  for (const name of names) {
    if (seen.has(name)) {
      throw new Error(`${context}: duplicate name "${name}"`);
    }
    seen.add(name);
  }
}

function parseTypes(rawTypes: unknown): StructDef[] {
  const entries = asArray(rawTypes, "types");
  const names = entries.map((entry, index) => asString(asRecord(entry, `types[${index}]`).name, `types[${index}].name`));
  assertUnique(names, "types");
  const customTypes = new Set(names);

  return entries.map((entry, index) => {
    const record = asRecord(entry, `types[${index}]`);
    const name = asString(record.name, `types[${index}].name`);
    const kind = asString(record.kind, `types[${index}].kind`);
    if (kind !== "struct") {
      throw new Error(`types[${index}].kind: only "struct" is currently supported`);
    }
    const fields = asArray(record.fields, `types[${index}].fields`).map((field, fieldIndex) =>
      parseVariable(field, customTypes, `types[${index}].fields[${fieldIndex}]`),
    );
    assertUnique(fields.map((field) => field.name), `types[${index}].fields`);
    return {
      name,
      kind: "struct" as const,
      fields,
    };
  });
}

function parseRoles(rawRoles: unknown, customTypes: Set<string>): Role[] {
  const roles = asArray(rawRoles, "roles").map((entry, index) => {
    const record = asRecord(entry, `roles[${index}]`);
    const name = asString(record.name, `roles[${index}].name`);
    const signature = asString(record.signature, `roles[${index}].signature`);
    const parsedSignature = parseSignature(signature, customTypes, `roles[${index}].signature`);
    if (parsedSignature.name !== name) {
      throw new Error(`roles[${index}]: role name "${name}" does not match signature function "${parsedSignature.name}"`);
    }

    const returnRecord = asRecord(record.return, `roles[${index}].return`);
    const returnRawType = asString(returnRecord.type, `roles[${index}].return.type`);
    const returnName = asString(returnRecord.name, `roles[${index}].return.name`);
    const returnType = parseCppType(returnRawType, customTypes, `roles[${index}].return.type`);
    if (!typesEqual(returnType, parsedSignature.returnType)) {
      throw new Error(
        `roles[${index}]: return.type ${typeNodeToCpp(returnType)} does not match signature return ${typeNodeToCpp(parsedSignature.returnType)}`,
      );
    }

    return {
      name,
      signature,
      returnType,
      returnRawType,
      parameters: parsedSignature.parameters,
      return: {
        type: returnType,
        rawType: returnRawType,
        name: returnName,
      },
    };
  });
  assertUnique(roles.map((role) => role.name), "roles");
  return roles;
}

function parseActions(rawMainFlow: unknown): Action[] {
  return asArray(rawMainFlow, "main_flow").map((entry, index) => {
    const record = asRecord(entry, `main_flow[${index}]`);
    const type = asString(record.type, `main_flow[${index}].type`);
    if (type === "read_input" || type === "final_check" || type === "raw_code") {
      return {
        type,
        code: asString(record.code, `main_flow[${index}].code`),
      } as Action;
    }
    if (type === "run_role") {
      const args = asArray(record.args, `main_flow[${index}].args`).map((arg, argIndex) =>
        asString(arg, `main_flow[${index}].args[${argIndex}]`),
      );
      return {
        type,
        role: asString(record.role, `main_flow[${index}].role`),
        args,
        result: asString(record.result, `main_flow[${index}].result`),
      };
    }
    throw new Error(`main_flow[${index}].type: unsupported action "${type}"`);
  });
}

function validateConfig(config: TaskConfig): void {
  assertUnique(config.variables.map((variable) => variable.name), "variables");

  const variableByName = new Map(config.variables.map((variable) => [variable.name, variable]));
  const roleByName = new Map(config.roles.map((role) => [role.name, role]));

  for (const role of config.roles) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(role.return.name)) {
      throw new Error(`role ${role.name}: invalid return name "${role.return.name}"`);
    }
  }

  for (const [index, action] of config.mainFlow.entries()) {
    if (action.type !== "run_role") {
      continue;
    }
    const role = roleByName.get(action.role);
    if (!role) {
      throw new Error(`main_flow[${index}]: unknown role "${action.role}"`);
    }
    if (action.args.length !== role.parameters.length) {
      throw new Error(
        `main_flow[${index}]: role "${action.role}" expects ${role.parameters.length} args, got ${action.args.length}`,
      );
    }
    const resultVariable = variableByName.get(action.result);
    if (!resultVariable) {
      throw new Error(`main_flow[${index}]: result variable "${action.result}" is not declared`);
    }
    if (!typesEqual(resultVariable.type, role.returnType)) {
      throw new Error(
        `main_flow[${index}]: result variable "${action.result}" has type ${typeNodeToCpp(resultVariable.type)}, ` +
          `but role "${role.name}" returns ${typeNodeToCpp(role.returnType)}`,
      );
    }
  }
}

export async function parseYamlConfig(filePath: string): Promise<TaskConfig> {
  const text = await fs.readFile(filePath, "utf8");
  const root = asRecord(YAML.parse(text), "root");
  const task = asRecord(root.task, "task");
  const taskName = asString(task.name, "task.name");

  const types = parseTypes(root.types);
  const customTypes = new Set(types.map((type) => type.name));
  const variables = asArray(root.variables, "variables").map((entry, index) =>
    parseVariable(entry, customTypes, `variables[${index}]`),
  );
  const roles = parseRoles(root.roles, customTypes);
  const mainFlow = parseActions(root.main_flow);
  const securityRecord = root.security === undefined ? {} : asRecord(root.security, "security");

  const config: TaskConfig = {
    task: {
      name: taskName,
    },
    types,
    variables,
    roles,
    mainFlow,
    security: {
      strict: securityRecord.strict === true,
    },
  };
  validateConfig(config);
  return config;
}
