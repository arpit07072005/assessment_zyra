import type { UrgencyLevel } from "../types";

interface Props {
  level: UrgencyLevel;
}

const config: Record<UrgencyLevel, { label: string }> = {
  urgent: { label: "Urgent" },
  high:   { label: "High Priority" },
  normal: { label: "On Track" },
};

export function UrgencyBadge({ level }: Props) {
  const { label } = config[level];
  return (
    <span
      className={`urgency-badge urgency-badge--${level}`}
      aria-label={`Urgency: ${label}`}
    >
      <span className="urgency-badge__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
