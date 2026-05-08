import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { Severity, OutbreakStatus, SourceType } from '@/prisma/generated/client'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Parse query parameters
    const severity = searchParams.get('severity') as Severity | null
    const status = searchParams.get('status') as OutbreakStatus | null
    const disease = searchParams.get('disease')
    const country = searchParams.get('country')
    const sourceType = searchParams.get('sourceType') as SourceType | null
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Build where clause
    const where: Record<string, unknown> = {}
    
    if (severity) where.severity = severity
    if (status) where.status = status
    if (disease) where.disease = { contains: disease, mode: 'insensitive' }
    if (sourceType) where.sourceType = sourceType
    if (country) {
      where.location = {
        country: { contains: country, mode: 'insensitive' },
      }
    }

    // Fetch outbreaks with location data
    const [outbreaks, total] = await Promise.all([
      prisma.outbreak.findMany({
        where,
        include: {
          location: true,
          _count: {
            select: { alerts: true },
          },
        },
        orderBy: { lastUpdated: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.outbreak.count({ where }),
    ])

    return NextResponse.json({
      outbreaks,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + outbreaks.length < total,
      },
    })
  } catch (error) {
    console.error('[v0] Error fetching outbreaks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch outbreaks' },
      { status: 500 }
    )
  }
}
