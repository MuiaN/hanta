import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { AlertType } from '@/prisma/generated/client'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Parse query parameters
    const type = searchParams.get('type') as AlertType | null
    const isRead = searchParams.get('isRead')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Build where clause
    const where: Record<string, unknown> = {}
    
    if (type) where.type = type
    if (isRead !== null) where.isRead = isRead === 'true'

    // Fetch alerts with outbreak data
    const [alerts, total, unreadCount] = await Promise.all([
      prisma.alert.findMany({
        where,
        include: {
          outbreak: {
            include: {
              location: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.alert.count({ where }),
      prisma.alert.count({ where: { isRead: false } }),
    ])

    return NextResponse.json({
      alerts,
      unreadCount,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + alerts.length < total,
      },
    })
  } catch (error) {
    console.error('[v0] Error fetching alerts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    )
  }
}
