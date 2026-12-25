import sharp from "sharp";

const WIDTH = 640;
const HEIGHT = 220;
const PAD = { top: 16, right: 16, bottom: 28, left: 40 };
const LINE_COLOR = "#315E9C";

function formatDay(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

// Server-side equivalent of src/components/admin/ViewsTrendChart.tsx (same
// single brand-blue line, same data) — rasterized to PNG via sharp so the
// Word export doesn't need a browser/canvas or a client round-trip to embed
// the chart as an ImageRun.
export async function buildDailyViewsChartPng(data: { date: string; views: number }[]): Promise<Buffer | null> {
  if (data.length < 2) return null;

  const innerWidth = WIDTH - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const maxViews = Math.max(...data.map((d) => d.views), 1);

  const points = data.map((d, i) => {
    const x = PAD.left + (i / (data.length - 1)) * innerWidth;
    const y = PAD.top + innerHeight - (d.views / maxViews) * innerHeight;
    return { x, y };
  });
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  const gridLines = [0, 0.5, 1]
    .map((f) => {
      const y = PAD.top + innerHeight * f;
      return `<line x1="${PAD.left}" y1="${y.toFixed(1)}" x2="${WIDTH - PAD.right}" y2="${y.toFixed(1)}" stroke="#E2E8F0" stroke-width="1" />`;
    })
    .join("");

  const firstLabel = formatDay(data[0].date);
  const lastLabel = formatDay(data[data.length - 1].date);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
    <rect width="${WIDTH}" height="${HEIGHT}" fill="#FFFFFF" />
    ${gridLines}
    <path d="${linePath}" fill="none" stroke="${LINE_COLOR}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
    <text x="${PAD.left}" y="${HEIGHT - 8}" font-family="Arial, sans-serif" font-size="11" fill="#64748B">${firstLabel}</text>
    <text x="${WIDTH - PAD.right}" y="${HEIGHT - 8}" font-family="Arial, sans-serif" font-size="11" fill="#64748B" text-anchor="end">${lastLabel}</text>
    <text x="${PAD.left - 6}" y="${PAD.top + 4}" font-family="Arial, sans-serif" font-size="11" fill="#64748B" text-anchor="end">${maxViews.toLocaleString("pt-BR")}</text>
  </svg>`;

  return sharp(Buffer.from(svg)).png().toBuffer();
}
