import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { fetchWHONews, fetchProMEDAlerts, searchWebForOutbreaks } from '@/lib/data-sources/fetchers'
import { processAndStoreOutbreaks } from '@/lib/services/ingestion-service'

export const dynamic = 'force-dynamic'
export const maxDuration = 300 // 5 minutes for full sync

export async function POST(request: Request) {
  try {
    // Verify authorization
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    // Allow calls without auth in development
    if (process.env.NODE_ENV === 'production' && cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch all active data sources from database
    const dataSources = await prisma.dataSource.findMany({
      where: { isActive: true },
    })

    const getDataSourceId = (type: string) => {
      const source = dataSources.find(ds => ds.type === type)
      return source?.id || null
    }

    const results = {
      who: { success: false, error: null as string | null, itemsProcessed: 0 },
      promed: { success: false, error: null as string | null, itemsProcessed: 0 },
      web: { success: false, error: null as string | null, itemsProcessed: 0 },
    }

    // Process WHO
    const whoSourceId = getDataSourceId('WHO')
    if (whoSourceId) {
      try {
        const whoItems = await fetchWHONews()
        if (whoItems.length > 0) {
          const whoResult = await processAndStoreOutbreaks(whoItems, 'WHO', whoSourceId)
          results.who = { success: whoResult.success, error: null, itemsProcessed: whoResult.itemsCreated + whoResult.itemsUpdated }
        } else {
          results.who = { success: true, error: null, itemsProcessed: 0 }
        }
      } catch (error) {
        results.who = { success: false, error: error instanceof Error ? error.message : 'Unknown error', itemsProcessed: 0 }
      }
    }

    // Process ProMED
    const promedSourceId = getDataSourceId('PROMED')
    if (promedSourceId) {
      try {
        const promedItems = await fetchProMEDAlerts()
        if (promedItems.length > 0) {
          const promedResult = await processAndStoreOutbreaks(promedItems, 'PROMED', promedSourceId)
          results.promed = { success: promedResult.success, error: null, itemsProcessed: promedResult.itemsCreated + promedResult.itemsUpdated }
        } else {
          results.promed = { success: true, error: null, itemsProcessed: 0 }
        }
      } catch (error) {
        results.promed = { success: false, error: error instanceof Error ? error.message : 'Unknown error', itemsProcessed: 0 }
      }
    }

    // Process Web Search
    const webSourceId = getDataSourceId('WEB_SEARCH')
    if (webSourceId) {
      try {
        const webItems = await searchWebForOutbreaks('hantavirus outbreak')
        if (webItems.length > 0) {
          const webResult = await processAndStoreOutbreaks(webItems, 'WEB_SEARCH', webSourceId)
          results.web = { success: webResult.success, error: null, itemsProcessed: webResult.itemsCreated + webResult.itemsUpdated }
        } else {
          results.web = { success: true, error: null, itemsProcessed: 0 }
        }
      } catch (error) {
        results.web = { success: false, error: error instanceof Error ? error.message : 'Unknown error', itemsProcessed: 0 }
      }
    }

    const allSuccess = results.who.success && results.promed.success && results.web.success
    const totalProcessed = results.who.itemsProcessed + results.promed.itemsProcessed + results.web.itemsProcessed

    return NextResponse.json({
      success: allSuccess,
      message: allSuccess ? 'All data sources synced successfully' : 'Some data sources failed to sync',
      totalProcessed,
      results,
    })
  } catch (error) {
    console.error('[v0] Full sync error:', error)
    return NextResponse.json(
      { error: 'Failed to sync all data sources', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// GET endpoint for manual testing
export async function GET() {
  return POST(new Request('http://localhost', { method: 'POST' }))
}
