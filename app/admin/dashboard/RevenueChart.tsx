"use client";

interface RevenueChartProps {
  data: { date: string; amount: number }[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  const maxAmount = Math.max(...data.map((d) => d.amount), 1);

  return (
    <div className="flex items-end gap-1 h-40">
      {data.map((d) => {
        const height = (d.amount / maxAmount) * 100;
        return (
          <div
            key={d.date}
            className="flex-1 group relative"
          >
            <div
              className="w-full bg-primary/60 rounded-t transition-all hover:bg-primary"
              style={{ height: `${Math.max(height, 2)}%` }}
            />
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-popover text-popover-foreground text-xs rounded px-2 py-1 whitespace-nowrap shadow-lg border">
              ${d.amount.toFixed(2)} on{" "}
              {new Date(d.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
