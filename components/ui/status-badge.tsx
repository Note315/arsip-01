import type { ProductStatus } from "@/types/product";

type StatusBadgeProps = {
  status: ProductStatus;
};

const statusClasses: Record<ProductStatus, string> = {
  AVAILABLE: "bg-status-available-bg text-status-available-text",
  BOOKED: "bg-status-booked-bg text-status-booked-text",
  SOLD: "bg-status-sold-bg text-status-sold-text",
  UNAVAILABLE: "bg-light-zinc text-muted",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex min-h-6 items-center rounded-xs px-2 font-mono text-[12px] font-medium leading-4 ${statusClasses[status]}`}
    >
      {status}
    </span>
  );
}
