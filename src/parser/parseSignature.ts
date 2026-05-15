import { Parameter } from "../model/Role";
import { TypeNode } from "../model/TypeNode";
import { parseCppType, splitTopLevel } from "./parseCppType";

export interface ParsedSignature {
  name: string;
  returnType: TypeNode;
  returnRawType: string;
  parameters: Parameter[];
}

export function parseSignature(signature: string, customTypes: Set<string>, context: string): ParsedSignature {
  const text = String(signature ?? "").trim().replace(/;$/, "");
  const match = text.match(/^(.+)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)\)$/);
  if (!match) {
    throw new Error(`${context}: invalid signature "${signature}"`);
  }

  const returnRawType = match[1].trim();
  const name = match[2];
  const paramsText = match[3].trim();
  const returnType = parseCppType(returnRawType, customTypes, `${context} return type`);

  const parameters: Parameter[] = [];
  if (paramsText.length > 0 && paramsText !== "void") {
    const parts = splitTopLevel(paramsText, ",");
    for (const [index, part] of parts.entries()) {
      const paramMatch = part.trim().match(/^(.+)\s+([A-Za-z_][A-Za-z0-9_]*)$/);
      if (!paramMatch) {
        throw new Error(`${context}: invalid parameter #${index + 1} "${part}"`);
      }
      const rawType = paramMatch[1].trim();
      parameters.push({
        rawType,
        type: parseCppType(rawType, customTypes, `${context} parameter ${paramMatch[2]}`),
        name: paramMatch[2],
      });
    }
  }

  return {
    name,
    returnType,
    returnRawType,
    parameters,
  };
}
