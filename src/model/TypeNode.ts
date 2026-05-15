export type PrimitiveName =
  | "int"
  | "long long"
  | "char"
  | "bool"
  | "double"
  | "string";

export type TypeNode =
  | { kind: "primitive"; name: PrimitiveName }
  | { kind: "custom"; name: string }
  | { kind: "pair"; first: TypeNode; second: TypeNode }
  | { kind: "vector"; element: TypeNode }
  | { kind: "array"; element: TypeNode; size: string };

export function typeNodeToCpp(type: TypeNode): string {
  switch (type.kind) {
    case "primitive":
      return type.name === "string" ? "std::string" : type.name;
    case "custom":
      return type.name;
    case "pair":
      return `std::pair<${typeNodeToCpp(type.first)}, ${typeNodeToCpp(type.second)}>`;
    case "vector":
      return `std::vector<${typeNodeToCpp(type.element)}>`;
    case "array":
      return `std::array<${typeNodeToCpp(type.element)}, ${type.size}>`;
  }
}

export function typeNodeKey(type: TypeNode): string {
  return typeNodeToCpp(type).replace(/\s+/g, " ");
}

export function typesEqual(left: TypeNode, right: TypeNode): boolean {
  return typeNodeKey(left) === typeNodeKey(right);
}

export function collectCustomTypeNames(type: TypeNode, into = new Set<string>()): Set<string> {
  switch (type.kind) {
    case "custom":
      into.add(type.name);
      break;
    case "pair":
      collectCustomTypeNames(type.first, into);
      collectCustomTypeNames(type.second, into);
      break;
    case "vector":
    case "array":
      collectCustomTypeNames(type.element, into);
      break;
    case "primitive":
      break;
  }
  return into;
}
