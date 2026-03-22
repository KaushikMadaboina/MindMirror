import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import type { EmotionDistributionPoint } from "../../types";

const COLORS = ["#38bdf8", "#818cf8", "#22c55e", "#f59e0b", "#f43f5e", "#94a3b8"];

export function EmotionPieChart({ data }: { data: EmotionDistributionPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="detected_emotion" outerRadius={100} label>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
