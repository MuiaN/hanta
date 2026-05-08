import { NextResponse } from 'next/server'
import { searchWebForOutbreaks } from '@/lib/data-sources/fetchers'
import { processAndStoreOutbreaks } from '@/lib/services/ingestion-service'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: Request) {
  try {
    // Verify cron secret for automated calls
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    // Allow calls without auth in development, require in production
    if (process.env.NODE_ENV === 'production' && cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse optional search query from request body
    let query = 'disease outbreak epidemic'
    try {
      const body = await request.json()
      if (body.query) {
        query = body.query
      }
    } catch {
      // Use default query if no body
    }

    // Search web for outbreak news
    const items = await searchWebForOutbreaks(query)

    if (items.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No items to process',
        itemsFetched: 0,
      })
    }

    // Process and store outbreaks
    const result = await processAndStoreOutbreaks(items, 'WEB_SEARCH', 'ds_web')

    return NextResponse.json({
      success: result.success,
      message: `Processed ${result.itemsFetched} items from web search`,
      ...result,
    })
  } catch (error) {
    console.error('[v0] Web search ingestion error:', error)
    return NextResponse.json(
      { error: 'Failed to ingest web search data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// GET endpoint for manual testing
export async function GET() {
  return POST(new Request('http://localhost', { method: 'POST' }))
}
