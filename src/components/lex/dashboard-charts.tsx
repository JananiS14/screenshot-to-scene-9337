import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { Risk } from "@/domain/types";

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--popover-foreground)",
  fontSize: 12,
};

const RISK_COLOR: Record<Risk, string> = {
  High: "var(--risk-high)",
  Medium: "var(--risk-medium)",
  Low: "var(--risk-low)",
};

export function RiskDonut({
  data,
  onSelect,
}: {
  data: { risk: Risk; value: number }[];
  onSelect: (risk: Risk) => void;
}) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="risk"
          innerRadius={58}
          outerRadius={88}
          paddingAngle={3}
          stroke="none"
          cursor="pointer"
          onClick={(entry: { risk?: Risk }) => {
            if (entry.risk) onSelect(entry.risk);
          }}
        >
          {data.map((d) => (
            <Cell key={d.risk} fill={RISK_COLOR[d.risk]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: "var(--popover-foreground)" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function TypeBars({ data }: { data: { type: string; open: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
        <XAxis type="number" allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12} />
        <YAxis
          type="category"
          dataKey="type"
          width={170}
          stroke="var(--muted-foreground)"
          fontSize={11}
          tickLine={false}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          itemStyle={{ color: "var(--popover-foreground)" }}
          cursor={{ fill: "var(--accent)", opacity: 0.4 }}
        />
        <Bar dataKey="open" name="Open conflicts" fill="var(--chart-1)" radius={[0, 8, 8, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
