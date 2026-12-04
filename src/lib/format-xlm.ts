import { type Prisma } from "@prisma/client";

// Formats an XLM amount for display: at least 2 and at most 5 fraction digits,
// with no significant-digit cap, so 99.99 stays "99.99" and 1234.5 "1,234.50".
// Accepts Prisma Decimal values as well as plain numbers and strings.
export function formatXlm(amount: string | number | Prisma.Decimal): string {
  return Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 5,
  });
}
