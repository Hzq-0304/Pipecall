import { Action } from "./Action";
import { Role } from "./Role";
import { Variable } from "./Variable";

export interface StructField extends Variable {}

export interface StructDef {
  name: string;
  kind: "struct";
  fields: StructField[];
}

export interface SecurityConfig {
  strict?: boolean;
}

export interface TaskConfig {
  task: {
    name: string;
  };
  types: StructDef[];
  variables: Variable[];
  roles: Role[];
  mainFlow: Action[];
  security: SecurityConfig;
}
