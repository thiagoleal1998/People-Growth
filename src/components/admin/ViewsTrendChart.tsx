"use client";

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

// Single series (page views/day) — one brand hue is enough, no categorical
// palette/CVD check needed per the dataviz skill's own rule for a
// single-series magnitude chart. #315E9C matches every other primary-metric
// use on this page (StatCard, the hand-rolled <Bar> fill).
const LINE_COLOR = "#315E9C";

function formatDay(iso: unknown) {
  if (typeof iso !== "string") return "";
  return new Date(`${iso}T00:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

export function ViewsTrendChart({ data }: { data: { date: string; views: number; visitors: number }[] }) {
  if (data.length < 2) {
    return <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Ainda sem dados suficientes neste período para um gráfico de evolução.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--admin-border)" vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatDay} stroke="var(--admin-faint)" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="var(--admin-faint)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          labelFormatter={formatDay}
          formatter={(value) => [Number(value).toLocaleString("pt-BR"), "Visualizações"]}
          contentStyle={{ backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "0.5rem", fontSize: "0.8125rem" }}
        />
        <Line type="monotone" dataKey="views" stroke={LINE_COLOR} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
