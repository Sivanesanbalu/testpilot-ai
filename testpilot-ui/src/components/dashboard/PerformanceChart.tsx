'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

const data = [
  { day: 'Mon', score: 78 },
  { day: 'Tue', score: 82 },
  { day: 'Wed', score: 90 },
  { day: 'Thu', score: 88 },
  { day: 'Fri', score: 95 }
]

export default function PerformanceChart() {
  return (
    <div className="border rounded-2xl p-6 bg-card">

      <h2 className="text-xl font-semibold mb-6">
        QA Performance
      </h2>

      <div className="h-80">

        <ResponsiveContainer width="100%" height="100%">

          <LineChart data={data}>

            <XAxis dataKey="day" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="score"
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>
  )
}