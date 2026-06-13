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

const AXIS = { fill: "hsl(215 20% 62%)", fontSize: 11 };
const GRID = "hsl(217 33% 17%)";
const PRIMARY = "hsl(213 94% 60%)";

const tooltipStyle = {
  backgroundColor: "hsl(222 47% 9%)",
  border: "1px solid hsl(217 33% 20%)",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(210 40% 96%)",
  boxShadow: "0 12px 30px -10px rgba(0,0,0,0.6)",
};

export function VolumeLineChart({ data }: { data: TimePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="lineGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PRIMARY} stopOpacity={0.4} />
            <stop offset="100%" stopColor={PRIMARY} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: GRID }} />
        <Line
          type="monotone"
          dataKey="value"
          name="Permintaan"
          stroke={PRIMARY}
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4, fill: PRIMARY }}
          fill="url(#lineGlow)"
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
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(213 94% 66%)" />
            <stop offset="100%" stopColor="hsl(213 94% 48%)" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="name" tick={AXIS} tickLine={false} axisLine={false} />
        <YAxis
          tick={AXIS}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          unit={unit}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ fill: "hsl(217 33% 17% / 0.4)" }}
        />
        <Bar dataKey="value" name={name} fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const PIE_COLORS = [
  "hsl(38 92% 55%)", // pending — amber
  "hsl(152 62% 46%)", // approved — emerald
  "hsl(0 72% 55%)", // rejected — red
  "hsl(213 94% 60%)", // blue
  "hsl(255 90% 70%)", // violet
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
          innerRadius={55}
          outerRadius={92}
          paddingAngle={3}
          stroke="hsl(222 47% 9%)"
          strokeWidth={2}
          label={(entry) => `${entry.name}: ${entry.value}`}
          labelLine={false}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend
          wrapperStyle={{ fontSize: 12, color: "hsl(215 20% 62%)" }}
          iconType="circle"
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
