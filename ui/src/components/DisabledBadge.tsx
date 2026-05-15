export function DisabledBadge({ label = "暂未开放" }: { label?: string }) {
  return <span className="disabled-badge">{label}</span>;
}
