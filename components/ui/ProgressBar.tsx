interface ProgressBarProps {
  value: number;
  className?: string;
  size?: "sm" | "md";
  showLabel?: boolean;
}

export function ProgressBar({
  value,
  className = "",
  size = "md",
  showLabel = true,
}: ProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-full bg-muted ${
          size === "sm" ? "h-2" : "h-3"
        }`}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${clampedValue}%` }}
        />
      </div>
      {showLabel && (
        <span className="shrink-0 text-xs font-medium text-muted-foreground">
          {clampedValue}%
        </span>
      )}
    </div>
  );
}
