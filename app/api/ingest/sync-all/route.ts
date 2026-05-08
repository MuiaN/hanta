import { NextResponse } from 'next/server'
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

    const results = {
      who: { success: false, error: null as string | null },
      promed: { success: false, error: null as string | null },
      web: { success: false, error: null as string | null },
    }

    // Process WHO
    try {
      const whoItems = await fetchWHONews()
      if (whoItems.length > 0) {
        const whoResult = await processAndStoreOutbreaks(whoItems, 'WHO', 'ds_who')
        results.who = { success: whoResult.success, error: null }
      } else {
        results.who = { success: true, error: null }
      }
    } catch (error) {
      results.who = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

    // Process ProMED
    try {
      const promedItems = await fetchProMEDAlerts()
      if (promedItems.length > 0) {
        const promedResult = await processAndStoreOutbreaks(promedItems, 'PROMED', 'ds_promed')
        results.promed = { success: promedResult.success, error: null }
      } else {
        results.promed = { success: true, error: null }
      }
    } catch (error) {
      results.promed = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

    // Process Web Search
    try {
      const webItems = await searchWebForOutbreaks()
      if (webItems.length > 0) {
        const webResult = await processAndStoreOutbreaks(webItems, 'WEB_SEARCH', 'ds_web')
        results.web = { success: webResult.success, error: null }
      } else {
        results.web = { success: true, error: null }
      }
    } catch (error) {
      results.web = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

    const allSuccess = results.who.success && results.promed.success && results.web.success

    return NextResponse.json({
      success: allSuccess,
      message: allSuccess ? 'All data sources synced successfully' : 'Some data sources failed to sync',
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
