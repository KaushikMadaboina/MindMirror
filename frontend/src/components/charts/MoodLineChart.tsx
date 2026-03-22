import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import type { MoodTrendPoint } from "../../types";

export function MoodLineChart({ data }: { data: MoodTrendPoint[] }) {
  return (
    <div className="h-full w-full min-h-[400px]">
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.3)" />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} />
          <YAxis domain={[1, 5]} tickCount={5} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line type="monotone" dataKey="avg_score" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
