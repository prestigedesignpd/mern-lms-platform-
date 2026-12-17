import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { EnrollmentPoint } from "@/types/educator.types";

interface EnrollmentChartProps {
  data: EnrollmentPoint[];
}

export function EnrollmentChart({ data }: EnrollmentChartProps) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E2E8F0"
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E2E8F0",
              borderRadius: 0,
              fontSize: "12px",
              color: "#0F172A",
            }}
            formatter={(value) => [`${String(value)} Students`, "Enrollments"]}
          />
          <Bar
            dataKey="students"
            fill="#4F46E5"
            fillOpacity={0.22}
            barSize={26}
          />
          <Line
            type="monotone"
            dataKey="students"
            stroke="#4F46E5"
            strokeWidth={2}
            dot={{ r: 3, fill: "#4F46E5", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#4F46E5", stroke: "#FFFFFF", strokeWidth: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
