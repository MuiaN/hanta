'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardStats } from '@/lib/types/dashboard'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { format } from 'date-fns'

interface TrendChartsProps {
  stats: DashboardStats | undefined
  isLoading: boolean
}

const SEVERITY_CHART_COLORS = {
  CRITICAL: 'var(--color-chart-1)',
  HIGH: 'var(--color-chart-2)',
  MEDIUM: 'var(--color-chart-3)',
  LOW: 'var(--color-chart-4)',
}

export function TrendCharts({ stats, isLoading }: TrendChartsProps) {
  if (isLoading) {
    return (
      <>
        <Card>
          <CardHeader>
            <div className="h-4 w-32 rounded bg-muted animate-pulse" />
            <div className="h-3 w-48 rounded bg-muted animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full rounded bg-muted animate-pulse" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="h-4 w-32 rounded bg-muted animate-pulse" />
            <div className="h-3 w-48 rounded bg-muted animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full rounded bg-muted animate-pulse" />
          </CardContent>
        </Card>
      </>
    )
  }

  const trendData = stats?.trendData?.map((d) => ({
    ...d,
    date: format(new Date(d.date), 'MMM d'),
  })) || []

  const severityData = stats?.outbreaksBySeverity?.map((s) => ({
    name: s.severity,
    value: s.count,
  })) || []

  const diseaseData = stats?.outbreaksByDisease?.slice(0, 6) || []

  return (
    <>
      {/* Case Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Outbreak Trend</CardTitle>
          <CardDescription>New outbreaks and cases over the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorDeaths" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-destructive)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-destructive)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  className="text-xs fill-muted-foreground"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  className="text-xs fill-muted-foreground"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => value.toLocaleString()}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius)',
                  }}
                  labelStyle={{ color: 'var(--color-foreground)' }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="newCases"
                  name="New Cases"
                  stroke="var(--color-primary)"
                  fillOpacity={1}
                  fill="url(#colorCases)"
                />
                <Area
                  type="monotone"
                  dataKey="newDeaths"
                  name="Deaths"
                  stroke="var(--color-destructive)"
                  fillOpacity={1}
                  fill="url(#colorDeaths)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Severity Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Severity Distribution</CardTitle>
          <CardDescription>Outbreaks categorized by severity level</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {severityData.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={SEVERITY_CHART_COLORS[entry.name as keyof typeof SEVERITY_CHART_COLORS]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Top Diseases Chart */}
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>Top Diseases</CardTitle>
          <CardDescription>Most reported diseases by case count</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={diseaseData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
                <XAxis
                  type="number"
                  className="text-xs fill-muted-foreground"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => value.toLocaleString()}
                />
                <YAxis
                  type="category"
                  dataKey="disease"
                  className="text-xs fill-muted-foreground"
                  tickLine={false}
                  axisLine={false}
                  width={75}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius)',
                  }}
                  formatter={(value: number) => [value.toLocaleString(), 'Cases']}
                />
                <Bar
                  dataKey="cases"
                  fill="var(--color-primary)"
                  radius={[0, 4, 4, 0]}
                  name="Cases"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
