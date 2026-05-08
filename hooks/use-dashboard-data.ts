import useSWR from 'swr'
import { DashboardStats, Outbreak, Alert } from '@/lib/types/dashboard'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function useDashboardStats() {
  const { data, error, isLoading, mutate } = useSWR<DashboardStats>(
    '/api/stats',
    fetcher,
    {
      refreshInterval: 60000, // Refresh every minute
      revalidateOnFocus: true,
    }
  )

  return {
    stats: data,
    isLoading,
    isError: error,
    refresh: mutate,
  }
}

export function useOutbreaks(filters?: {
  severity?: string
  status?: string
  disease?: string
  country?: string
  limit?: number
}) {
  const params = new URLSearchParams()
  if (filters?.severity) params.set('severity', filters.severity)
  if (filters?.status) params.set('status', filters.status)
  if (filters?.disease) params.set('disease', filters.disease)
  if (filters?.country) params.set('country', filters.country)
  if (filters?.limit) params.set('limit', filters.limit.toString())

  const queryString = params.toString()
  const url = `/api/outbreaks${queryString ? `?${queryString}` : ''}`

  const { data, error, isLoading, mutate } = useSWR<{
    outbreaks: Outbreak[]
    pagination: { total: number; limit: number; offset: number; hasMore: boolean }
  }>(url, fetcher, {
    refreshInterval: 30000,
    revalidateOnFocus: true,
  })

  return {
    outbreaks: data?.outbreaks || [],
    pagination: data?.pagination,
    isLoading,
    isError: error,
    refresh: mutate,
  }
}

export function useAlerts(filters?: { type?: string; isRead?: boolean; limit?: number }) {
  const params = new URLSearchParams()
  if (filters?.type) params.set('type', filters.type)
  if (filters?.isRead !== undefined) params.set('isRead', String(filters.isRead))
  if (filters?.limit) params.set('limit', filters.limit.toString())

  const queryString = params.toString()
  const url = `/api/alerts${queryString ? `?${queryString}` : ''}`

  const { data, error, isLoading, mutate } = useSWR<{
    alerts: Alert[]
    unreadCount: number
    pagination: { total: number; limit: number; offset: number; hasMore: boolean }
  }>(url, fetcher, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
  })

  return {
    alerts: data?.alerts || [],
    unreadCount: data?.unreadCount || 0,
    pagination: data?.pagination,
    isLoading,
    isError: error,
    refresh: mutate,
  }
}
