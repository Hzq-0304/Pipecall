import { PrimitiveName, TypeNode } from "../model/TypeNode";

const primitiveAliases = new Map<string, PrimitiveName>([
  ["int", "int"],
  ["long long", "long long"],
  ["char", "char"],
  ["bool", "bool"],
  ["double", "double"],
  ["string", "string"],
  ["std::string", "string"],
]);

const unsupportedTypePatterns = [
  { pattern: /\*/, reason: "raw pointer types are not supported" },
  { pattern: /&/, reason: "reference types are not supported" },
  { pattern: /\b(?:std::)?thread\b/, reason: "std::thread is not serializable" },
  { pattern: /\b(?:std::)?mutex\b/, reason: "std::mutex is not serializable" },
  { pattern: /\b(?:std::)?(?:fstream|ifstream|ofstream)\b/, reason: "file streams are not serializable" },
  { pattern: /\b(?:std::)?function\b/, reason: "function objects are not serializable" },
];

export function splitTopLevel(input: string, separator: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (ch === "<") {
      depth += 1;
    } else if (ch === ">") {
      depth -= 1;
      if (depth < 0) {
        throw new Error(`unmatched ">" in "${input}"`);
      }
    } else if (ch === separator && depth === 0) {
      result.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }

  if (depth !== 0) {
    throw new Error(`unmatched "<" in "${input}"`);
  }

  result.push(input.slice(start).trim());
  return result.filter((part) => part.length > 0);
}

export function parseCppType(rawType: string, customTypes: Set<string>, context = "type"): TypeNode {
  const original = String(rawType ?? "").trim();
  if (!original) {
    throw new Error(`${context}: type must not be empty`);
  }

  for (const { pattern, reason } of unsupportedTypePatterns) {
    if (pattern.test(original)) {
      throw new Error(`${context}: unsupported type "${original}": ${reason}`);
    }
  }

  const normalized = original
    .replace(/\s+/g, " ")
    .replace(/\s*<\s*/g, "<")
    .replace(/\s*>\s*/g, ">")
    .replace(/\s*,\s*/g, ", ");

  const primitive = primitiveAliases.get(normalized);
  if (primitive) {
    return { kind: "primitive", name: primitive };
  }

  const templateStart = normalized.indexOf("<");
  if (templateStart !== -1) {
    if (!normalized.endsWith(">")) {
      throw new Error(`${context}: malformed template type "${original}"`);
    }

    const rawName = normalized.slice(0, templateStart);
    const name = rawName.startsWith("std::") ? rawName.slice("std::".length) : rawName;
    const inner = normalized.slice(templateStart + 1, -1);
    const parts = splitTopLevel(inner, ",");

    if (name === "vector") {
      if (parts.length !== 1) {
        throw new Error(`${context}: vector expects exactly one type argument in "${original}"`);
      }
      return {
        kind: "vector",
        element: parseCppType(parts[0], customTypes, `${context} vector element`),
      };
    }

    if (name === "pair") {
      if (parts.length !== 2) {
        throw new Error(`${context}: pair expects exactly two type arguments in "${original}"`);
      }
      return {
        kind: "pair",
        first: parseCppType(parts[0], customTypes, `${context} pair first`),
        second: parseCppType(parts[1], customTypes, `${context} pair second`),
      };
    }

    if (name === "array") {
      if (parts.length !== 2) {
        throw new Error(`${context}: array expects a type and a size in "${original}"`);
      }
      const size = parts[1].trim();
      if (!/^[0-9]+$/.test(size)) {
        throw new Error(`${context}: array size must be a non-negative integer literal in "${original}"`);
      }
      return {
        kind: "array",
        element: parseCppType(parts[0], customTypes, `${context} array element`),
        size,
      };
    }

    throw new Error(`${context}: unsupported template type "${rawName}"`);
  }

  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(normalized) && customTypes.has(normalized)) {
    return { kind: "custom", name: normalized };
  }

  throw new Error(`${context}: unsupported or unknown type "${original}"`);
}
