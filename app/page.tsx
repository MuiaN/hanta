'use client'

import { useState, useCallback } from 'react'
import { Header } from '@/components/dashboard/header'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { OutbreakMap } from '@/components/dashboard/outbreak-map'
import { TrendCharts } from '@/components/dashboard/trend-charts'
import { AlertFeed } from '@/components/dashboard/alert-feed'
import { OutbreakTable } from '@/components/dashboard/outbreak-table'
import { useDashboardStats, useOutbreaks, useAlerts } from '@/hooks/use-dashboard-data'

export default function DashboardPage() {
  const [isRefreshing, setIsRefreshing] = useState(false)
  
  const { stats, isLoading: statsLoading, refresh: refreshStats } = useDashboardStats()
  const { outbreaks, isLoading: outbreaksLoading, refresh: refreshOutbreaks } = useOutbreaks({ limit: 50 })
  const { alerts, unreadCount, isLoading: alertsLoading, refresh: refreshAlerts } = useAlerts({ limit: 20 })

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    await Promise.all([refreshStats(), refreshOutbreaks(), refreshAlerts()])
    setIsRefreshing(false)
  }, [refreshStats, refreshOutbreaks, refreshAlerts])

  return (
    <div className="min-h-screen bg-background">
      <Header
        lastUpdated={stats ? new Date() : undefined}
        unreadAlerts={unreadCount}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Stats Overview */}
        <section aria-label="Statistics Overview">
          <StatsCards stats={stats?.summary} isLoading={statsLoading} />
        </section>

        {/* Map and Alerts Row */}
        <section className="grid gap-6 lg:grid-cols-3" aria-label="Map and Alerts">
          <div className="lg:col-span-2">
            <OutbreakMap outbreaks={outbreaks} isLoading={outbreaksLoading} />
          </div>
          <div className="lg:col-span-1">
            <AlertFeed alerts={alerts} isLoading={alertsLoading} unreadCount={unreadCount} />
          </div>
        </section>

        {/* Charts Row */}
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4" aria-label="Analytics Charts">
          <TrendCharts stats={stats} isLoading={statsLoading} />
        </section>

        {/* Outbreak Table */}
        <section aria-label="Outbreak Details">
          <OutbreakTable
            outbreaks={outbreaks}
            isLoading={outbreaksLoading}
            onRefresh={() => refreshOutbreaks()}
          />
        </section>

        {/* Footer */}
        <footer className="border-t pt-6 pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>
              Data sources: WHO Disease Outbreak News, ProMED-mail, Web Intelligence
            </p>
            <p>
              Powered by AI-driven epidemiological analysis
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}
