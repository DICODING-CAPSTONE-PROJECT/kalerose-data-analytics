import type { TooltipProps } from "recharts";

export function Explanation({ children }: { children: React.ReactNode }) {
  return (
    <details className="mt-2 text-xs">
      <summary className="w-fit cursor-pointer font-medium">Cara membaca</summary>
      <p className="mt-2">{children}</p>
    </details>
  );
}

export const chartLegend = { iconSize: 11, wrapperStyle: { paddingTop: 8 } };

export const chartTooltip = {
  contentStyle: {
    backgroundColor: "var(--sidebar)",
    borderColor: "var(--border)",
    color: "var(--foreground)",
    borderRadius: 8,
    whiteSpace: "normal",
  },
  itemStyle: { color: "var(--foreground)" },
  labelStyle: { color: "var(--foreground)" },
  cursor: { fill: "rgba(152, 101, 115, 0.10)", stroke: "var(--chart-tick)" },
} satisfies Partial<TooltipProps<number, string>>;
