"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LabelList } from "recharts";

// Série única (pontuação por dimensão, 0-4) — um hue de marca só, sem
// paleta categórica (mesmo raciocínio de ViewsTrendChart.tsx, aplicando a
// regra do skill de dataviz pra gráfico de série única por magnitude).
const BAR_COLOR = "#315E9C";

export function DiagnosticoChart({ data }: { data: { label: string; score: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 32)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--site-border)" horizontal={false} />
        <XAxis type="number" domain={[0, 4]} stroke="var(--site-faint)" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="label" width={150} stroke="var(--site-faint)" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip
          formatter={(value) => [`${Number(value).toFixed(1)} / 4.0`, "Pontuação"]}
          contentStyle={{ backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "0.5rem", fontSize: "0.8125rem" }}
        />
        <Bar dataKey="score" fill={BAR_COLOR} radius={[0, 4, 4, 0]} barSize={14}>
          <LabelList dataKey="score" position="right" formatter={(value) => Number(value).toFixed(1)} fontSize={11} fill="var(--site-text-secondary)" />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
