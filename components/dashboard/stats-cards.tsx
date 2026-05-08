'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardStats } from '@/lib/types/dashboard'
import { Activity, AlertTriangle, Globe, Skull, TrendingUp, Users } from 'lucide-react'

interface StatsCardsProps {
  stats: DashboardStats['summary'] | undefined
  isLoading: boolean
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const cards = [
    {
      title: 'Active Outbreaks',
      value: stats?.activeOutbreaks ?? 0,
      icon: Activity,
      description: `${stats?.outbreaksLast24h ?? 0} new in 24h`,
      variant: 'default' as const,
    },
    {
      title: 'Critical Alerts',
      value: stats?.criticalOutbreaks ?? 0,
      icon: AlertTriangle,
      description: `${stats?.highSeverityOutbreaks ?? 0} high severity`,
      variant: 'destructive' as const,
    },
    {
      title: 'Total Cases',
      value: stats?.totalCases ?? 0,
      icon: Users,
      description: `${stats?.totalRecovered ?? 0} recovered`,
      variant: 'default' as const,
    },
    {
      title: 'Deaths',
      value: stats?.totalDeaths ?? 0,
      icon: Skull,
      description: `${stats?.fatalityRate ?? '0.00'}% fatality rate`,
      variant: 'destructive' as const,
    },
    {
      title: 'Countries Affected',
      value: stats?.totalOutbreaks ?? 0,
      icon: Globe,
      description: 'Outbreaks tracked',
      variant: 'default' as const,
    },
    {
      title: 'Unread Alerts',
      value: stats?.unreadAlerts ?? 0,
      icon: TrendingUp,
      description: `${stats?.outbreaksLast7d ?? 0} outbreaks this week`,
      variant: 'default' as const,
    },
  ]

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="h-4 w-4 rounded bg-muted" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-16 rounded bg-muted mb-1" />
              <div className="h-3 w-32 rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon
              className={`h-4 w-4 ${
                card.variant === 'destructive' ? 'text-destructive' : 'text-muted-foreground'
              }`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                card.variant === 'destructive' ? 'text-destructive' : ''
              }`}
            >
              {card.value.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
