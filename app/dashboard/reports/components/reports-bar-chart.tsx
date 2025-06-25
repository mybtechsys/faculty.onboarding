"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ReportsBarChartProps {
  data: Array<{
    name: string;
    [key: string]: any;
  }>;
  dataKeys: Array<{
    key: string;
    color: string;
  }>;
  title?: string;
}

export function ReportsBarChart({ data, dataKeys, title }: ReportsBarChartProps) {
  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      {title && (
        <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={350}>
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="name"
            className="text-xs"
            tick={{ fill: "hsl(var(--foreground))" }}
          />
          <YAxis
            className="text-xs"
            tick={{ fill: "hsl(var(--foreground))" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
            }}
            labelStyle={{ color: "hsl(var(--foreground))" }}
          />
          <Legend
            wrapperStyle={{
              paddingTop: "20px",
            }}
          />
          {dataKeys.map((dataKey) => (
            <Bar
              key={dataKey.key}
              dataKey={dataKey.key}
              fill={dataKey.color}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}