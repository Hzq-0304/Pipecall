import { TypeNode } from "./TypeNode";

export interface Parameter {
  type: TypeNode;
  rawType: string;
  name: string;
}

export interface RoleReturn {
  type: TypeNode;
  rawType: string;
  name: string;
}

export interface Role {
  name: string;
  signature: string;
  returnType: TypeNode;
  returnRawType: string;
  parameters: Parameter[];
  return: RoleReturn;
}
