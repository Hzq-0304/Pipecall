import { TypeNode } from "./TypeNode";

export interface Variable {
  type: TypeNode;
  rawType: string;
  name: string;
}
