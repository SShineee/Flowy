"use client";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export interface TimePoint {
  label: string;
  value: number;
}

export interface NamedValue {
  name: string;
  value: number;
}

export function VolumeLineChart({ data }: { data: TimePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="label" fontSize={11} tickLine={false} />
        <YAxis fontSize={11} tickLine={false} allowDecimals={false} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="value"
          name="Permintaan"
          stroke="hsl(221.2 83.2% 53.3%)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function SimpleBarChart({
  data,
  name,
  unit,
}: {
  data: NamedValue[];
  name: string;
  unit?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="name" fontSize={11} tickLine={false} />
        <YAxis fontSize={11} tickLine={false} allowDecimals={false} unit={unit} />
        <Tooltip />
        <Bar
          dataKey="value"
          name={name}
          fill="hsl(221.2 83.2% 53.3%)"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

const PIE_COLORS = [
  "#f59e0b", // pending — amber
  "#10b981", // approved — emerald
  "#ef4444", // rejected — red
  "#6b7280", // others — gray
  "#3b82f6",
];

export function StatusPieChart({ data }: { data: NamedValue[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={90}
          label={(entry) => `${entry.name}: ${entry.value}`}
          labelLine={false}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
