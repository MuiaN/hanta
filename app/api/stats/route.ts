import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Get current date ranges
    const now = new Date()
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Fetch all stats in parallel
    const [
      totalOutbreaks,
      activeOutbreaks,
      criticalOutbreaks,
      highSeverityOutbreaks,
      outbreaksLast24h,
      outbreaksLast7d,
      totalCases,
      totalDeaths,
      totalRecovered,
      unreadAlerts,
      recentAlerts,
      outbreaksByDisease,
      outbreaksBySeverity,
      outbreaksByCountry,
      recentSyncLogs,
      dataSources,
    ] = await Promise.all([
      prisma.outbreak.count(),
      prisma.outbreak.count({ where: { status: 'ACTIVE' } }),
      prisma.outbreak.count({ where: { severity: 'CRITICAL' } }),
      prisma.outbreak.count({ where: { severity: 'HIGH' } }),
      prisma.outbreak.count({ where: { createdAt: { gte: last24Hours } } }),
      prisma.outbreak.count({ where: { createdAt: { gte: last7Days } } }),
      prisma.outbreak.aggregate({ _sum: { caseCount: true } }),
      prisma.outbreak.aggregate({ _sum: { deathCount: true } }),
      prisma.outbreak.aggregate({ _sum: { recoveredCount: true } }),
      prisma.alert.count({ where: { isRead: false } }),
      prisma.alert.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { outbreak: { include: { location: true } } },
      }),
      prisma.outbreak.groupBy({
        by: ['disease'],
        _count: { disease: true },
        _sum: { caseCount: true, deathCount: true },
        orderBy: { _count: { disease: 'desc' } },
        take: 10,
      }),
      prisma.outbreak.groupBy({
        by: ['severity'],
        _count: { severity: true },
      }),
      prisma.$queryRaw`
        SELECT l.country, l."countryCode", COUNT(o.id) as outbreak_count, SUM(o."caseCount") as total_cases
        FROM "Outbreak" o
        JOIN "Location" l ON o."locationId" = l.id
        GROUP BY l.country, l."countryCode"
        ORDER BY outbreak_count DESC
        LIMIT 10
      ` as Promise<Array<{ country: string; countryCode: string; outbreak_count: bigint; total_cases: bigint }>>,
      prisma.syncLog.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { dataSource: true },
      }),
      prisma.dataSource.findMany({
        include: {
          _count: { select: { syncLogs: true } },
        },
      }),
    ])

    // Calculate trend data (last 30 days by day)
    const trendData = await prisma.$queryRaw`
      SELECT 
        DATE("createdAt") as date,
        COUNT(*) as new_outbreaks,
        SUM("caseCount") as new_cases,
        SUM("deathCount") as new_deaths
      FROM "Outbreak"
      WHERE "createdAt" >= ${last30Days}
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    ` as Array<{ date: Date; new_outbreaks: bigint; new_cases: bigint; new_deaths: bigint }>

    return NextResponse.json({
      summary: {
        totalOutbreaks,
        activeOutbreaks,
        criticalOutbreaks,
        highSeverityOutbreaks,
        outbreaksLast24h,
        outbreaksLast7d,
        totalCases: totalCases._sum.caseCount || 0,
        totalDeaths: totalDeaths._sum.deathCount || 0,
        totalRecovered: totalRecovered._sum.recoveredCount || 0,
        unreadAlerts,
        fatalityRate: totalCases._sum.caseCount 
          ? ((totalDeaths._sum.deathCount || 0) / totalCases._sum.caseCount * 100).toFixed(2)
          : '0.00',
      },
      recentAlerts,
      outbreaksByDisease: outbreaksByDisease.map(d => ({
        disease: d.disease,
        count: d._count.disease,
        cases: d._sum.caseCount || 0,
        deaths: d._sum.deathCount || 0,
      })),
      outbreaksBySeverity: outbreaksBySeverity.map(s => ({
        severity: s.severity,
        count: s._count.severity,
      })),
      outbreaksByCountry: outbreaksByCountry.map(c => ({
        country: c.country,
        countryCode: c.countryCode,
        outbreakCount: Number(c.outbreak_count),
        totalCases: Number(c.total_cases),
      })),
      trendData: trendData.map(t => ({
        date: t.date,
        newOutbreaks: Number(t.new_outbreaks),
        newCases: Number(t.new_cases),
        newDeaths: Number(t.new_deaths),
      })),
      syncStatus: {
        recentSyncLogs: recentSyncLogs.map(log => ({
          id: log.id,
          dataSource: log.dataSource.name,
          status: log.status,
          itemsFetched: log.itemsFetched,
          itemsCreated: log.itemsCreated,
          createdAt: log.createdAt,
        })),
        dataSources: dataSources.map(ds => ({
          id: ds.id,
          name: ds.name,
          type: ds.type,
          isActive: ds.isActive,
          lastFetched: ds.lastFetched,
          fetchCount: ds.fetchCount,
          errorCount: ds.errorCount,
        })),
      },
    })
  } catch (error) {
    console.error('[v0] Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}
