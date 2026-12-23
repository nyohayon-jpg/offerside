import { usd } from "@/lib/format";

// "Offside" = the four-year price is over the family's budget line.
export function Verdict({ missing }: { missing: number }) {
  const isOver = missing > 0;
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-sm font-bold ${
        isOver ? "bg-red-700 text-white" : "bg-pitch-600 text-white"
      }`}
    >
      {isOver ? `Offside: ${usd(missing)} over your budget` : "Onside: fits your budget"}
    </span>
  );
}
