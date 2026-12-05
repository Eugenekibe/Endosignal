import { Level } from "../lib/types";

const styles: Record<Level, string> = {
  low: "bg-emerald-100 text-emerald-800 border-emerald-200",
  moderate: "bg-amber-100 text-amber-800 border-amber-200",
  high: "bg-rose-100 text-rose-800 border-rose-300",
  urgent: "bg-red-700 text-white border-red-800",
};

export default function LevelBadge({ level }: { level: Level }) {
  return <span className={`inline-flex rounded-full border px-3 py-1 text-sm font-bold capitalize ${styles[level]}`}>{level}</span>;
}
