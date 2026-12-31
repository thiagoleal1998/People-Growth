"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LabelList } from "recharts";

// Série única (valores mensais em R$) — um hue de marca só, mesma regra
// do skill de dataviz aplicada em DiagnosticoChart.tsx.
const BAR_COLOR = "#315E9C";

function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

export function CalculadoraRoiChart({ data }: { data: { label: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 48, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--site-border)" horizontal={false} />
        <XAxis type="number" stroke="var(--site-faint)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatBRL} />
        <YAxis type="category" dataKey="label" width={130} stroke="var(--site-faint)" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip formatter={(value) => [formatBRL(Number(value)), "Valor"]} contentStyle={{ backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "0.5rem", fontSize: "0.8125rem" }} />
        <Bar dataKey="value" fill={BAR_COLOR} radius={[0, 4, 4, 0]} barSize={18}>
          <LabelList dataKey="value" position="right" formatter={(value) => formatBRL(Number(value))} fontSize={11} fill="var(--site-text-secondary)" />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
