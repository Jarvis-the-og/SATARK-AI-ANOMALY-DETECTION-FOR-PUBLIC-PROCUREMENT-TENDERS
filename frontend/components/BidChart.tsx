"use client";

import { Bid } from "@/lib/api";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
}

export function BidChart({ bids }: { bids: Bid[] }) {
  const sorted = [...bids].sort((a, b) => a.amount - b.amount);
  const data = sorted.map((b, i) => ({ ...b, rank: i === 0 ? "L1" : i === 1 ? "L2" : `L${i + 1}` }));

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="#E3E5EA" vertical={false} />
          <XAxis
            dataKey="bidder"
            tick={{ fontSize: 11, fill: "#14213D99" }}
            tickLine={false}
            axisLine={{ stroke: "#E3E5EA" }}
            interval={0}
            angle={-12}
            textAnchor="end"
            height={50}
          />
          <YAxis
            tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
            tick={{ fontSize: 11, fill: "#14213D99" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(value: number) => [`₹${formatINR(value)}`, "Bid amount"]}
            contentStyle={{ fontSize: 12, fontFamily: "var(--font-plex-mono)", border: "1px solid #E3E5EA" }}
          />
          <Bar dataKey="amount" radius={[2, 2, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.bidder} fill={index === 0 ? "#1D5C63" : index === 1 ? "#5B8A8F" : "#C7CED6"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
