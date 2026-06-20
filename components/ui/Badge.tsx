import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "outline" | "premium";
  className?: string;
}

const variants = {
  default: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 font-semibold",
  success: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 font-semibold",
  warning: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300 font-semibold",
  danger: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 font-semibold",
  outline: "border border-gray-300 text-muted-foreground dark:border-gray-700",
  premium: "bg-gradient-to-r from-orange-500 to-amber-600 text-white dark:from-orange-600 dark:to-amber-700",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
