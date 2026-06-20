import { formatPrice } from "@/lib/utils";

interface PriceTagProps {
  price: number;
  className?: string;
}

export function PriceTag({ price, className = "" }: PriceTagProps) {
  if (price === 0) {
    return (
      <span className={`text-lg font-bold text-green-600 ${className}`}>
        Free
      </span>
    );
  }

  return (
    <span className={`text-lg font-bold ${className}`}>
      {formatPrice(price)}
    </span>
  );
}
