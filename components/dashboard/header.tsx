'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Activity, Bell, RefreshCw, Download } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface HeaderProps {
  lastUpdated?: Date
  unreadAlerts: number
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function Header({ lastUpdated, unreadAlerts, onRefresh, isRefreshing }: HeaderProps) {
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState<{ success: boolean; message: string } | null>(null)

  const handleSyncData = async () => {
    setIsSyncing(true)
    setSyncResult(null)
    
    try {
      const response = await fetch('/api/ingest/sync-all', { method: 'POST' })
      const data = await response.json()
      
      setSyncResult({
        success: data.success,
        message: data.success 
          ? `Synced ${data.totalProcessed || 0} items successfully`
          : data.message || 'Sync completed with some errors'
      })
      
      // Refresh dashboard data after sync
      if (onRefresh) {
        setTimeout(() => onRefresh(), 1000)
      }
    } catch (error) {
      setSyncResult({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to sync data'
      })
    } finally {
      setIsSyncing(false)
      // Clear result after 5 seconds
      setTimeout(() => setSyncResult(null), 5000)
    }
  }

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Hantavirus Surveillance
              </h1>
              <p className="text-sm text-muted-foreground">
                Real-time Hantavirus outbreak monitoring
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {syncResult && (
              <Badge variant={syncResult.success ? 'default' : 'destructive'} className="hidden md:flex">
                {syncResult.message}
              </Badge>
            )}
            
            {lastUpdated && (
              <p className="text-xs text-muted-foreground hidden md:block">
                Last updated: {formatDistanceToNow(lastUpdated, { addSuffix: true })}
              </p>
            )}

            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                {unreadAlerts > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
                  >
                    {unreadAlerts > 9 ? '9+' : unreadAlerts}
                  </Badge>
                )}
              </Button>

              <Button
                variant="default"
                size="sm"
                onClick={handleSyncData}
                disabled={isSyncing}
                title="Fetch latest outbreak data from all sources using AI"
              >
                <Download
                  className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-pulse' : ''}`}
                />
                {isSyncing ? 'Syncing...' : 'Sync Data'}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`}
                />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
