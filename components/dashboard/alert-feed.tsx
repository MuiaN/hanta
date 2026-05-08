'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, ALERT_TYPE_COLORS, AlertType } from '@/lib/types/dashboard'
import { formatDistanceToNow } from 'date-fns'
import { AlertCircle, Bell, ChevronRight, TrendingUp, CheckCircle } from 'lucide-react'

interface AlertFeedProps {
  alerts: Alert[]
  isLoading: boolean
  unreadCount: number
}

const alertIcons: Record<AlertType, typeof AlertCircle> = {
  NEW_OUTBREAK: AlertCircle,
  ESCALATION: TrendingUp,
  UPDATE: Bell,
  RESOLUTION: CheckCircle,
}

export function AlertFeed({ alerts, isLoading, unreadCount }: AlertFeedProps) {
  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Live Alert Feed</CardTitle>
            <div className="h-6 w-16 rounded bg-muted animate-pulse" />
          </div>
          <CardDescription>Real-time disease outbreak alerts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="h-8 w-8 rounded-full bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-muted" />
                  <div className="h-3 w-1/2 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Live Alert Feed</CardTitle>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="text-xs">
              {unreadCount} new
            </Badge>
          )}
        </div>
        <CardDescription>Real-time disease outbreak alerts</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Bell className="h-12 w-12 text-muted-foreground/50 mb-2" />
                <p className="text-muted-foreground">No alerts yet</p>
                <p className="text-xs text-muted-foreground">
                  Alerts will appear here as new outbreaks are detected
                </p>
              </div>
            ) : (
              alerts.map((alert) => {
                const Icon = alertIcons[alert.type]
                return (
                  <div
                    key={alert.id}
                    className={`group flex gap-3 p-3 rounded-lg border transition-colors hover:bg-muted/50 ${
                      !alert.isRead ? 'bg-muted/30 border-primary/20' : ''
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${ALERT_TYPE_COLORS[alert.type]}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-sm leading-tight truncate">
                          {alert.title}
                        </p>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                        {alert.message}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {alert.outbreak.location?.country || 'Unknown'}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
