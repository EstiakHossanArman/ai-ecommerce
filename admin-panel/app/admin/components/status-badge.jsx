import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const tone = (v) => {
  const s = String(v).toLowerCase();
  if (/(delivered|paid|active|in stock|completed)/.test(s)) return "border-green-200 bg-green-50 text-green-700";
  if (/(pending|processing|shipped|low stock)/.test(s)) return "border-amber-200 bg-amber-50 text-amber-700";
  if (/(cancel|fail|out of stock|inactive|refund|return)/.test(s)) return "border-red-200 bg-red-50 text-red-700";
  return "";
};

export default function StatusBadge({ value }) {
  return <Badge variant="outline" className={cn("capitalize", tone(value))}>{String(value ?? "").replaceAll("_", " ")}</Badge>;
}
