"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TopFactor } from "../lib/types";

export default function FactorChart({ factors }: { factors: TopFactor[] }) {
  if (!factors.length) return null;
  const data = factors.map((factor) => ({ name: factor.label, impact: Math.round(factor.impact * 100) }));
  return (
    <div className="h-64 w-full" aria-label="Factors influencing the result">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" width={155} tick={{ fontSize: 12, fill: "#4a2b3b" }} />
          <Tooltip formatter={(value) => [`${value}%`, "Influence"]} />
          <Bar dataKey="impact" fill="#9d4f69" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
