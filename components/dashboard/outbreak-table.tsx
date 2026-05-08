'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Outbreak, SEVERITY_COLORS, STATUS_COLORS } from '@/lib/types/dashboard'
import { formatDistanceToNow } from 'date-fns'
import { ExternalLink, RefreshCw } from 'lucide-react'

interface OutbreakTableProps {
  outbreaks: Outbreak[]
  isLoading: boolean
  onRefresh?: () => void
}

export function OutbreakTable({ outbreaks, isLoading, onRefresh }: OutbreakTableProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Active Outbreaks</CardTitle>
              <CardDescription>Detailed view of all tracked outbreaks</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Disease</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Cases</TableHead>
                  <TableHead className="text-right">Deaths</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="h-4 w-24 rounded bg-muted animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="h-4 w-32 rounded bg-muted animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="h-5 w-16 rounded bg-muted animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="h-5 w-20 rounded bg-muted animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="h-4 w-16 rounded bg-muted animate-pulse ml-auto" />
                    </TableCell>
                    <TableCell>
                      <div className="h-4 w-12 rounded bg-muted animate-pulse ml-auto" />
                    </TableCell>
                    <TableCell>
                      <div className="h-4 w-20 rounded bg-muted animate-pulse" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Active Outbreaks</CardTitle>
            <CardDescription>
              Showing {outbreaks.length} tracked outbreaks worldwide
            </CardDescription>
          </div>
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Disease</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Cases</TableHead>
                <TableHead className="text-right">Deaths</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {outbreaks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    <p className="text-muted-foreground">No outbreaks found</p>
                    <p className="text-xs text-muted-foreground">
                      Data will appear here once the ingestion system processes new reports
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                outbreaks.map((outbreak) => (
                  <TableRow key={outbreak.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{outbreak.disease}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {outbreak.title}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{outbreak.location?.country || 'Unknown'}</p>
                        {outbreak.location?.region && (
                          <p className="text-xs text-muted-foreground">
                            {outbreak.location.region}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={SEVERITY_COLORS[outbreak.severity]}>
                        {outbreak.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={STATUS_COLORS[outbreak.status]}>
                        {outbreak.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {outbreak.caseCount.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-destructive">
                      {outbreak.deathCount.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDistanceToNow(new Date(outbreak.lastUpdated), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      {outbreak.sourceUrl && (
                        <Button variant="ghost" size="icon" asChild>
                          <a
                            href={outbreak.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="View source"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
