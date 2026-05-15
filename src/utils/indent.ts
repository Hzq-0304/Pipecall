export function indent(text: string, spaces: number): string {
  const prefix = " ".repeat(spaces);
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => (line.length === 0 ? "" : `${prefix}${line}`))
    .join("\n");
}

export function indentLines(lines: string[], spaces: number): string {
  const prefix = " ".repeat(spaces);
  return lines.map((line) => (line.length === 0 ? "" : `${prefix}${line}`)).join("\n");
}
