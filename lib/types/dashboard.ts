export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type OutbreakStatus = 'ACTIVE' | 'MONITORING' | 'CONTAINED' | 'RESOLVED'
export type AlertType = 'NEW_OUTBREAK' | 'ESCALATION' | 'UPDATE' | 'RESOLUTION'
export type SourceType = 'WHO' | 'PROMED' | 'WEB_SEARCH' | 'MANUAL'

export interface Location {
  id: string
  country: string
  countryCode: string | null
  region: string | null
  city: string | null
  latitude: number | null
  longitude: number | null
}

export interface Outbreak {
  id: string
  title: string
  disease: string
  description: string
  severity: Severity
  status: OutbreakStatus
  caseCount: number
  deathCount: number
  recoveredCount: number
  startDate: string | null
  lastUpdated: string
  createdAt: string
  location: Location | null
  sourceUrl: string | null
  sourceType: SourceType
  _count?: {
    alerts: number
  }
}

export interface Alert {
  id: string
  type: AlertType
  title: string
  message: string
  isRead: boolean
  createdAt: string
  outbreak: Outbreak
}

export interface DashboardStats {
  summary: {
    totalOutbreaks: number
    activeOutbreaks: number
    criticalOutbreaks: number
    highSeverityOutbreaks: number
    outbreaksLast24h: number
    outbreaksLast7d: number
    totalCases: number
    totalDeaths: number
    totalRecovered: number
    unreadAlerts: number
    fatalityRate: string
  }
  recentAlerts: Alert[]
  outbreaksByDisease: {
    disease: string
    count: number
    cases: number
    deaths: number
  }[]
  outbreaksBySeverity: {
    severity: Severity
    count: number
  }[]
  outbreaksByCountry: {
    country: string
    countryCode: string
    outbreakCount: number
    totalCases: number
  }[]
  trendData: {
    date: string
    newOutbreaks: number
    newCases: number
    newDeaths: number
  }[]
  syncStatus: {
    recentSyncLogs: {
      id: string
      dataSource: string
      status: string
      itemsFetched: number
      itemsCreated: number
      createdAt: string
    }[]
    dataSources: {
      id: string
      name: string
      type: SourceType
      isActive: boolean
      lastFetched: string | null
      fetchCount: number
      errorCount: number
    }[]
  }
}

export const SEVERITY_COLORS: Record<Severity, string> = {
  CRITICAL: 'bg-severity-critical text-white',
  HIGH: 'bg-severity-high text-white',
  MEDIUM: 'bg-severity-medium text-foreground',
  LOW: 'bg-severity-low text-white',
}

export const SEVERITY_DOT_COLORS: Record<Severity, string> = {
  CRITICAL: 'bg-severity-critical',
  HIGH: 'bg-severity-high',
  MEDIUM: 'bg-severity-medium',
  LOW: 'bg-severity-low',
}

export const STATUS_COLORS: Record<OutbreakStatus, string> = {
  ACTIVE: 'bg-destructive text-destructive-foreground',
  MONITORING: 'bg-severity-high text-white',
  CONTAINED: 'bg-severity-medium text-foreground',
  RESOLVED: 'bg-accent text-accent-foreground',
}

export const ALERT_TYPE_COLORS: Record<AlertType, string> = {
  NEW_OUTBREAK: 'bg-destructive text-destructive-foreground',
  ESCALATION: 'bg-severity-high text-white',
  UPDATE: 'bg-primary text-primary-foreground',
  RESOLUTION: 'bg-accent text-accent-foreground',
}
