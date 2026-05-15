import { describe, expect, it } from "vitest";
import { typeNodeToCpp } from "../src/model/TypeNode";
import { parseCppType } from "../src/parser/parseCppType";
import { parseSignature } from "../src/parser/parseSignature";

function cpp(rawType: string): string {
  return typeNodeToCpp(parseCppType(rawType, new Set()));
}

describe("parseCppType", () => {
  it("parses supported primitive and nested types", () => {
    expect(cpp("int")).toBe("int");
    expect(cpp("long long")).toBe("long long");
    expect(cpp("string")).toBe("std::string");
    expect(cpp("vector<int>")).toBe("std::vector<int>");
    expect(cpp("vector<vector<int>>")).toBe("std::vector<std::vector<int>>");
    expect(cpp("pair<string, vector<int>>")).toBe("std::pair<std::string, std::vector<int>>");
    expect(cpp("array<int, 5>")).toBe("std::array<int, 5>");
  });

  it("rejects unsupported process-unsafe or unserializable types", () => {
    for (const rawType of ["int*", "int&", "std::thread", "std::mutex", "std::fstream"]) {
      expect(() => parseCppType(rawType, new Set())).toThrow();
    }
  });
});

describe("parseSignature", () => {
  it("parses simple signatures", () => {
    const signature = parseSignature("int Alice(string S)", new Set(), "test");
    expect(signature.name).toBe("Alice");
    expect(typeNodeToCpp(signature.returnType)).toBe("int");
    expect(signature.parameters).toHaveLength(1);
    expect(signature.parameters[0].name).toBe("S");
    expect(typeNodeToCpp(signature.parameters[0].type)).toBe("std::string");
  });

  it("parses nested parameter signatures", () => {
    const signature = parseSignature("vector<int> Bob(vector<pair<int,int>> edges, int n)", new Set(), "test");
    expect(signature.name).toBe("Bob");
    expect(typeNodeToCpp(signature.returnType)).toBe("std::vector<int>");
    expect(signature.parameters).toHaveLength(2);
    expect(signature.parameters[0].name).toBe("edges");
    expect(typeNodeToCpp(signature.parameters[0].type)).toBe("std::vector<std::pair<int, int>>");
    expect(signature.parameters[1].name).toBe("n");
    expect(typeNodeToCpp(signature.parameters[1].type)).toBe("int");
  });
});
