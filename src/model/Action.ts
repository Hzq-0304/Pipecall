export interface ReadInputAction {
  type: "read_input";
  code: string;
}

export interface RunRoleAction {
  type: "run_role";
  role: string;
  args: string[];
  result: string;
}

export interface FinalCheckAction {
  type: "final_check";
  code: string;
}

export interface RawCodeAction {
  type: "raw_code";
  code: string;
}

export type Action = ReadInputAction | RunRoleAction | FinalCheckAction | RawCodeAction;
